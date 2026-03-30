# Recurring Tasks — Full System

---

## Why this design

The core problem is simple: **you can't store infinite rows**. A task that repeats every day forever would need millions of rows. So instead we:

1. Store **one rule** (the template)
2. **Generate real rows** from it (instances) — but only ~90 days ahead
3. **Refill** as time passes via a cron job

This is called a **rolling window** approach.

---

## The Three Row Types

Every row in the `task` table is one of three types, identified by `taskType`:

### `standalone`

A normal task the user created manually. Has nothing to do with recurring:

```typescript
{
  taskType: "standalone",
  recurringTaskId: undefined,
  recurrence: undefined,
  name: "Buy groceries",
  date: march23,
}
```

### `template`

The rule holder. Never shown to the user. Think of it as the **cookie cutter**, not the cookie:

```typescript
{
  taskType: "template",
  recurringTaskId: undefined,   // it IS the source, points to nothing
  recurrence: {                 // holds the rule
    frequency: "weekly",
    daysOfWeek: ["monday", "wednesday", "friday"]
  },
  name: "Gym",
  date: march19,  // start date only
}
```

### `instance`

A real visible task generated from a template. This is what the user sees on their calendar:

```typescript
{
  taskType: "instance",
  recurringTaskId: "t1",   // points back to template
  recurrence: undefined,   // doesn't need the rule, already generated
  name: "Gym",
  date: march23,           // a real concrete date
}
```

---

## Why `taskType` instead of `isTemplate: boolean`

We chose a union string over a boolean because:

```typescript
// boolean — ambiguous
isTemplate: false  // is this a standalone or an instance? no way to tell

// union — explicit
taskType: "standalone"  // definitely not recurring
taskType: "instance"    // definitely generated from a template
```

It also makes queries self-documenting:

```typescript
// unclear
.filter(q => q.eq(q.field("isTemplate"), false))

// clear
.filter(q => q.eq(q.field("taskType"), "template"))
```

---

## Why `recurringTaskId` is flat and not nested

We tried putting it inside a `recurring` object for type safety:

```typescript
recurring: {
  taskType: "instance",
  recurringTaskId: "t1",  // ← buried inside nested object
}
```

But **Convex cannot index nested fields**. And we need this index constantly — for deleting, editing, and the cron job. So it must be flat:

```typescript
recurringTaskId: v.optional(v.id("task"))  // ← flat, indexable
.index("by_recurringTaskId", ["recurringTaskId"]) // ✅ works
```

---

## The Full Flow

### Step 1 — User fills the form

```
Name: "Gym"
Date: March 19
Repeats: Weekly on Mon, Wed, Fri
Ends: June 19
```

### Step 2 — UI calls the mutation

```typescript
await createRecurringTask({
  name: "Gym",
  date: march19,
  taskTime: { isAllDay: true },
  priority: "medium",
  status: "pending",
  recurrence: {
    frequency: "weekly",
    daysOfWeek: ["monday", "wednesday", "friday"],
    endDate: june19,
  }
})
```

### Step 3 — Mutation inserts the template

```typescript
export const createRecurringTask = mutation({
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx)

    // Insert template — the rule holder
    const templateId = await ctx.db.insert("task", {
      ...args,
      userId,
      taskType: "template",       // this is the rule holder
      recurringTaskId: undefined, // it is the source
      updatedAt: Date.now(),
    })

    // Schedule instance generation immediately
    await ctx.scheduler.runAfter(0, internal.tasks.generateInstances, {
      templateId,
      fromDate: args.date,
    })

    return templateId
  }
})
```

DB state after this: **1 row** (the template). No visible tasks yet.

### Step 4 — `generateInstances` runs

```typescript
export const generateInstances = internalMutation({
  args: {
    templateId: v.id("task"),
    fromDate: v.number(),
  },
  handler: async (ctx, { templateId, fromDate }) => {
    const template = await ctx.db.get(templateId)
    if (!template?.recurrence) return

    // Expand the rule into concrete dates
    const dates = expandRecurrence(template.recurrence, new Date(fromDate))
    // → [Mar23(Mon), Mar25(Wed), Mar27(Fri), Mar30(Mon), ...]

    // Insert one instance per date
    for (const date of dates) {
      await ctx.db.insert("task", {
        userId: template.userId,
        goalId: template.goalId,
        spaceId: template.spaceId,
        name: template.name,
        description: template.description,
        date: date.getTime(),
        taskTime: template.taskTime,
        priority: template.priority,
        status: "pending",        // always starts fresh
        order: 0,
        updatedAt: Date.now(),
        taskType: "instance",     // this is a real visible task
        recurringTaskId: templateId, // link back to template
        recurrence: undefined,    // instances don't hold the rule
      })
    }
  }
})
```

DB state after this: **1 template + ~38 instance rows** (Mon/Wed/Fri × ~13 weeks).

### Step 5 — `expandRecurrence` does the date math

Pure logic, no DB involved. Walks day by day and collects matching dates:

```typescript
function expandRecurrence(recurrence: Recurrence, from: Date, days = 90): Date[] {
  const dates: Date[] = []
  const cursor = new Date(from)
  const end = new Date(from)
  end.setDate(end.getDate() + days)

  if (recurrence.frequency === "daily") {
    while (cursor < end) {
      dates.push(new Date(cursor))
      cursor.setDate(cursor.getDate() + recurrence.interval)
      if (recurrence.endDate && cursor.getTime() > recurrence.endDate) break
      if (recurrence.maxOccurrences && dates.length >= recurrence.maxOccurrences) break
    }
  }

  if (recurrence.frequency === "weekly") {
    const targetDays = recurrence.daysOfWeek.map(d => DAY_MAP[d])
    // DAY_MAP = { sunday:0, monday:1, tuesday:2, ... }

    while (cursor < end) {
      if (targetDays.includes(cursor.getDay())) {
        dates.push(new Date(cursor))
      }
      cursor.setDate(cursor.getDate() + 1) // advance one day at a time
      if (recurrence.endDate && cursor.getTime() > recurrence.endDate) break
      if (recurrence.maxOccurrences && dates.length >= recurrence.maxOccurrences) break
    }
  }

  if (recurrence.frequency === "monthly") {
    while (cursor < end) {
      dates.push(new Date(cursor))
      cursor.setMonth(cursor.getMonth() + 1)
      if (recurrence.endDate && cursor.getTime() > recurrence.endDate) break
      if (recurrence.maxOccurrences && dates.length >= recurrence.maxOccurrences) break
    }
  }

  if (recurrence.frequency === "yearly") {
    while (cursor < end) {
      dates.push(new Date(cursor))
      cursor.setFullYear(cursor.getFullYear() + 1)
      if (recurrence.endDate && cursor.getTime() > recurrence.endDate) break
      if (recurrence.maxOccurrences && dates.length >= recurrence.maxOccurrences) break
    }
  }

  return dates
}
```

For weekly Mon/Wed/Fri starting March 19:

```
Mar 19 (Wed) → 3 ✅ push
Mar 20 (Thu) → 4 skip
Mar 21 (Fri) → 5 ✅ push
Mar 22 (Sat) → 6 skip
Mar 23 (Sun) → 0 skip
Mar 24 (Mon) → 1 ✅ push
Mar 25 (Tue) → 2 skip
Mar 26 (Wed) → 3 ✅ push
...and so on for 90 days
```

### Step 6 — UI reads only instances

```typescript
export const getTasksByDate = query({
  args: { date: v.number() },
  handler: async (ctx, { date }) => {
    const userId = await getAuthUserId(ctx)

    return ctx.db
      .query("task")
      .withIndex("by_userId_date", q =>
        q.eq("userId", userId).eq("date", date)
      )
      .filter(q => q.neq(q.field("taskType"), "template")) // never show templates
      .collect()
  }
})
```

---

## The Cron Job — Keeping the Window Full

You only generate 90 days ahead. After 90 days there are no more instances. The cron runs **every night at midnight** and refills:

```typescript
// convex/crons.ts
crons.daily(
  "extend recurring task instances",
  { hourUTC: 0, minuteUTC: 0 },
  internal.tasks.extendInstances,
)

// convex/tasks.ts
export const extendInstances = internalMutation({
  handler: async (ctx) => {
    // Find all templates
    const templates = await ctx.db
      .query("task")
      .filter(q => q.eq(q.field("taskType"), "template"))
      .collect()

    for (const template of templates) {
      // Find the last generated instance
      const lastInstance = await ctx.db
        .query("task")
        .withIndex("by_recurringTaskId", q =>
          q.eq("recurringTaskId", template._id)
        )
        .order("desc")
        .first()

      if (!lastInstance) continue

      const thirtyDaysFromNow = Date.now() + 30 * 24 * 60 * 60 * 1000

      // If last instance is within 30 days, generate more
      if (lastInstance.date < thirtyDaysFromNow) {
        await ctx.scheduler.runAfter(0, internal.tasks.generateInstances, {
          templateId: template._id,
          fromDate: lastInstance.date, // continue from where we left off
        })
      }
    }
  }
})
```

Why 30 days buffer? If you waited until 0 days remaining, users would see gaps. 30 days gives plenty of runway.

---

## Editing a Recurring Task

When a user taps edit on an instance you show three options:

### "Just this task"

Detach this instance from the template and update only it:

```typescript
await ctx.db.patch(instanceId, {
  name: "Gym (modified)",
  taskType: "standalone",    // no longer an instance
  recurringTaskId: undefined // detached from template
})
```

### "All tasks"

Update template + every instance:

```typescript
// Update template
await ctx.db.patch(templateId, { name: "Workout" })

// Update all instances
const instances = await ctx.db
  .query("task")
  .withIndex("by_recurringTaskId", q => q.eq("recurringTaskId", templateId))
  .collect()

for (const i of instances) {
  await ctx.db.patch(i._id, { name: "Workout" })
}
```

### "This and future tasks"

Update the template rule, delete forward instances, regenerate:

```typescript
// Update template with new rule
await ctx.db.patch(templateId, { recurrence: newRecurrence })

// Delete all instances from this date forward
const futureInstances = instances.filter(i => i.date >= thisInstance.date)
for (const i of futureInstances) await ctx.db.delete(i._id)

// Regenerate from this date with new rule
await ctx.scheduler.runAfter(0, internal.tasks.generateInstances, {
  templateId,
  fromDate: thisInstance.date,
})
```

---

## Deleting a Recurring Task

```typescript
// Delete template + all instances in one mutation
const instances = await ctx.db
  .query("task")
  .withIndex("by_recurringTaskId", q => q.eq("recurringTaskId", templateId))
  .collect()

for (const i of instances) await ctx.db.delete(i._id)
await ctx.db.delete(templateId)
```

This is exactly why `by_recurringTaskId` index exists — without it you'd have to scan the entire task table to find instances.

---

## Full Picture

```
User fills form
      ↓
createRecurringTask mutation
      ↓
DB: 1 template row (taskType: "template", holds recurrence rule)
      ↓
ctx.scheduler → generateInstances (runs immediately)
      ↓
expandRecurrence() → [Mar19, Mar21, Mar24, Mar26...]
      ↓
DB: ~90 instance rows (taskType: "instance", recurringTaskId → template)
      ↓
useQuery getTasksByDate → user sees instances, template never shown
      ↓
...time passes...
      ↓
Cron runs nightly → checks if any template is running low on instances
      ↓
generateInstances → tops up another 90 days ahead
```
