# Second Brain

Your personal productivity hub for managing tasks, notes, goals, and daily progress.

## Features

### Tasks

Organize work across a Kanban board or table view. Drag cards between columns to update status, or flip to table view for bulk editing.

**Create a task**: Add a title, set priority (low, medium, high), pick a due date, and assign it to a space. Tasks show on your dashboard based on due date and priority.

**Recurring tasks**: Schedule tasks to repeat daily, weekly, monthly, or yearly. Set which days of the week, an end date, or a max number of occurrences.

**Filters**: Search by title, filter by priority, or view all tasks in a specific space.

### Notes

Jot down quick thoughts or detailed notes. Notes are organized by date and linked to tasks or goals for context.

**Quick capture**: Create a note from the dashboard or full notes page. Add a title or jump straight into writing.

**Link to context**: Attach a note to a task or goal to keep related context together. The note appears on both the note's page and the linked item.

**Search**: Find notes by searching through titles and content.

### History

Every action you take gets logged — creating tasks, completing goals, editing notes. Use the history feed to review what you've been working on.

**Filter by type**: View all activity, or narrow to task updates, note changes, or goal progress.

**Date range**: Pick a date range to see activity from a specific period.

### Goals

Set objectives with target dates and track progress. Goals aggregate linked tasks to show completion percentage.

**Create a goal**: Give it a name, description, priority, and target date. Add tasks as steps toward the goal.

**Track progress**: As you complete linked tasks, the goal's progress updates automatically. The progress bar shows how close you are to done.

### Spaces

Group related tasks, notes, and goals into spaces. Use spaces to separate projects, areas of responsibility, or any way you like to organize.

**Quick access**: Spaces appear in the sidebar for one-click filtering across the app.

### Passkey Auth

Sign in with passkeys for passwordless, secure authentication. Add multiple passkeys across your devices.

## Tech Stack

- Next.js 16
- Convex (backend database)
- better-auth + passkeys
- TanStack Query
- Jotai
- shadcn/ui
- Tailwind CSS

## Getting Started

```bash
npm install
npm run dev
```

Open http://localhost:3000 to use the app.

## Adding Components

```bash
npx shadcn@latest add button
```

UI components live in `components/ui/`. Feature components are in `components/` organized by feature.
