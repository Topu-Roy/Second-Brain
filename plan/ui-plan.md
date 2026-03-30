## Home Page Sections

---

### 1. Header / Greeting Bar

- Greeting changes based on time of day — "Good morning", "Good afternoon", "Good evening"
- Show the full date written out ("Monday, March 30") not just numbers — feels more human
- The **+** quick add button should open a minimal bottom sheet, not a full page — user picks task, note, or goal right there without leaving home
- Search should search across everything — tasks, goals, notes, spaces — and show results grouped by type
- Show a subtle motivational line based on completion — "3 tasks left for today" or "All done for today 🎉"

---

### 2. Today's Overview Strip

- A single horizontal card at the top — not too tall, doesn't eat screen space
- Show: tasks done / total tasks today (e.g. "4 of 7 done")
- A circular progress ring next to it — fills as tasks are completed, feels satisfying and rewarding
- If there are overdue tasks from previous days, show a red warning badge — "2 overdue" tapping it filters to show only those
- If the user has nothing scheduled today, show an encouraging empty state — "Nothing planned, enjoy your day or add something"
- If a high priority task is pending, surface it here — "⚠️ 1 high priority task needs attention"

---

### 3. Time-based Task View

- Split into two clear sections: **All Day** at top, **Scheduled** below
- All day tasks have a simple checkbox — fast to complete without opening the task
- Scheduled tasks are ordered by `startTime` — earliest first
- A subtle "now" indicator line sits between past and upcoming tasks — like a calendar time marker so the user instantly knows where they are in the day
- Tasks that are past their `endTime` and still pending should visually dim or show a small "late" badge
- Tapping a task expands it inline — shows description, priority badge, tags — without navigating away from home
- Completing a task plays a subtle animation — checkbox fills, task gently fades or moves down — reinforces the feeling of progress
- If a task is recurring, show a small repeat icon so the user knows completing it won't remove it tomorrow

---

### 4. Spaces Bar

- Horizontal scroll, each space is a pill or card with its icon/color and name
- Show a small number badge with how many tasks are due today in that space — not total tasks, just today's
- An "All" pill at the start is selected by default — shows everything unfiltered
- When a space is selected, everything on the home page filters to that space — today's tasks, goals, upcoming, notes all narrow down
- Active space pill is visually distinct — filled color vs outlined
- Long pressing a space opens quick options — "View all", "Add task here", "Edit space"

---

### 5. Goals Progress Section

- Only show **active** goals — pending or in progress, never done or archived
- Each goal card shows: name, priority badge, progress bar (tasks done / total tasks), and days remaining until `endDate`
- Progress bar fills based on completed tasks under that goal — gives a real sense of momentum
- If deadline is within 7 days, the days remaining label turns orange — within 3 days turns red
- Goals with no tasks yet show a "No tasks yet — add one" prompt directly on the card
- Tapping a goal expands it to show its tasks right below — no navigation needed
- Show max 3 goals on home — a "View all goals" link at the bottom opens the full goals page

---

### 6. Upcoming 7 Days Strip

- A horizontal row of 7 day pills — Mon through Sun
- Today is highlighted differently — bolder, accent color
- Each day pill shows a dot or small number indicating how many tasks are scheduled
- Days with high priority tasks show an orange or red dot instead of the default
- Tapping a day slides in that day's tasks below the strip — feels like a mini calendar
- Past days are grayed out but still tappable — useful for reviewing what was missed
- If a day is completely empty, the pill still shows but with no dot — tells the user they have breathing room that day

---

### 7. Recurring Tasks Strip

- A dedicated small section labeled "Recurring Today" — only appears if recurring tasks are due today
- Each item shows the repeat icon + frequency label ("Daily", "Every Mon/Wed/Fri") so the user understands the pattern
- Completing a recurring task marks only today's instance done — tomorrow's instance still appears automatically — make this behavior clear with a small tooltip the first time
- If a recurring task has been missed for multiple days, show a "missed 3 times" badge — prompts the user to either complete it or rethink the habit

---

### 8. Notes Quick Access

- Show the 3 most recently updated notes as small cards
- Each card shows: title (or first line of content if no title), which space/goal it's linked to, and how long ago it was updated ("2 hours ago")
- Notes linked to a task or goal show a small link badge — tapping it jumps to that task or goal
- A "New note" button sits prominently here — opens a fast bottom sheet with just a text field, no friction
- Notes that are linked to today's tasks surface first — they're most contextually relevant right now

---

### 9. Priority Inbox

- Tasks with no date, no space, no goal assigned live here — the "unsorted" pile
- Labeled clearly: "Needs attention" or "Unscheduled" — not buried, not overwhelming
- Each item has quick action buttons visible on swipe — "Schedule", "Assign to space", "Delete"
- Shows a count badge — if it grows large ("12 unscheduled tasks") it creates a gentle pressure to organize
- Empty inbox state is rewarding — "Everything is organized ✓" — encourages the behavior

---

## Overall UX Principles to Follow

- **Nothing should require more than 2 taps from home** — complete a task, add a note, check a goal, all reachable immediately
- **Home should feel calm when things are organized and urgent when they aren't** — the visual weight of overdue, high priority, and unscheduled items should naturally draw attention without being anxiety-inducing
- **Completion should feel rewarding** — animations, progress fills, and positive empty states reinforce the habit of using the app
- **Filtering should be instant** — tapping a space, a day, or a goal filters the whole page without any loading or navigation
- **The app should do the thinking** — surface what matters most right now, don't make the user hunt for it
