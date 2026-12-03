# Khutwa | خطوة

[Open the workspace](https://mohammad-shaikh-ibrahim.github.io/KhutwaBoard/)

Khutwa (خطوة) means “step.” This local-first task manager organizes work in three stages: Backlog, In progress and Completed. Open any task to edit its title, status, priority, due date or label. Deleting a task offers Undo. Search titles and labels, filter by priority, sort by deadline, priority or title, and switch between the board and list.

The overview counts completed tasks, overdue open tasks and open tasks due from today through seven days ahead. Completion rate is the percentage of all tasks marked completed. Search and filters affect the task view while the overview always describes the whole workspace.

## Local data

A new workspace starts with fictional tasks. Changes are stored in this browser under the application-specific key in localStorage. Other tabs on this origin receive storage updates. Existing compatible data from the earlier app on the same origin is read on first use. Different domains and browser profiles have separate storage. There are no accounts or backend services.

## Development

Use Node.js 24 and npm. The lockfile pins React and React DOM 19.3.1, TypeScript 7.0.2 and Vite 8.4.1.

    npm ci
    npm run dev
    npm test
    npm run build
    npm run preview

The domain model, sample data, date rules and migration are in [src/tasks.ts](src/tasks.ts). [src/main.tsx](src/main.tsx) renders the board, dashboard and filters. [src/Editor.tsx](src/Editor.tsx) uses a native modal dialog for keyboard focus and Escape. [tests/tasks.test.ts](tests/tasks.test.ts) covers deadlines, completion rate and legacy data.

## GitHub Pages

The Vite base matches the repository name, /KhutwaBoard/. Build with npm run build and publish the contents of dist to the root of the gh-pages branch. Keep source on main.

## Board controls

In manual order, drag the Move handle onto a card to insert before it, or onto a column background to append. Click Move (or press Enter) to choose the destination and position with a keyboard or on touch screens. Clear filters before reordering. Today and Overdue show unfinished dated tasks.

Open a card to add or check off checklist items. Progress appears on the board. The theme follows your system until you use the sun/moon button in the header. Theme choice and tasks persist across reloads. The previous workspace storage key is retained so tasks on the same GitHub Pages origin survive the repository rename.

## Canvas and sprints

Canvas uses the same task records as Board and List. Open a card to edit it. Drag its Position handle to place it on the scrollable surface, use arrow keys on the handle for 16-pixel steps, or open Position to enter coordinates. Task filters hide cards without changing their saved positions.

Create a sprint with a name, start and end dates, and an optional goal. Select it to see its tasks and completed/total progress. New tasks inherit the selected active sprint. Use the task editor to assign, transfer or remove a task. No sprint shows unassigned work. Archive a sprint from Edit sprint to preserve its tasks and history while closing it to new assignments. Uncheck Archived to reopen it. Sprint dates are inclusive calendar dates; closing a sprint is an explicit action.

Sprint records are stored locally under khutwa.sprints.v1. Existing tasks keep their original storage key and start unassigned. The overview continues to report totals for the entire workspace.

## Dependencies, Calendar and templates

Choose a prerequisite in the task editor. Unfinished cards identify their unfinished prerequisite by name. Completing or removing it clears the warning. Dependencies are advisory. Self-links and cycles are excluded. Deleting a task removes links to it; Undo restores eligible links.

Calendar shows a Monday–Sunday week using local dates. Navigate by week or return to Today. Select a task to edit it, or use a day's plus button to create a task due that day. The weekly agenda on small screens uses the same search, priority, deadline and sprint filters. Undated tasks remain available in the other views.

Open Templates to save a snapshot of an existing task, remove a template or start a new task from one. Each draft copies the title, priority, label and checklist text. Checklist items get fresh IDs and start unchecked. Save the draft to create a new backlog task. Dependencies, sprint membership and deadlines start empty. Templates persist locally under khutwa.templates.v1.

## Boards and tables

Use **New board** for a separate workspace with one empty Tasks table. Add named tables with **New table**, and switch between them above the workspace. Manage lets you rename boards and tables or archive and restore an entire board without deleting its contents. Selection persists on this browser.

Each table owns its task rows. Board (Kanban), Table, List, Canvas and Calendar all show those same rows. Table provides editable status and priority columns and scrolls horizontally on small screens. Search, dashboard metrics, dependencies, positions and Kanban ordering operate on the selected table. Sprint definitions, sprint progress and templates belong to the board; filtering by sprint shows only matching rows from the current table. The theme applies across boards.

To move a task within its board, open its editor, choose another table and save. Its ID, checklist and sprint assignment travel with it. Remove prerequisite links in both directions before moving. There is no cross-board transfer.

The first board uses the original task, sprint and template keys in place. Earlier rows without table IDs belong to its default Tasks table. Additional boards use separate keys and start empty. Board names, table names and the current selection live under khutwa.boards.v1.

## Batch edits, saved views and board backups

In Table or List, select individual tasks or all visible rows and apply a status or priority. The toolbar shows the selected count and table name. Changing a filter or view clears selection. Undo reverses the last batch in that table while preserving fields subsequently changed to another value.

Saved views remember the current table's search, priority, deadline, sprint, sort and presentation. Save a named configuration, then apply, rename or delete it from Saved views. Reset filters returns to the default board view.

Board backup downloads a versioned JSON file for the selected board, including every table, task, checklist, dependency, position, sprint, template and saved view. Keep downloads in a safe place: they contain readable task data. To recover a board, select a local JSON file (up to 10 MB), review the counts, and confirm. Recovery creates an independent board copy with the original internal IDs; existing boards are untouched. Files stay in the browser. Theme and current workspace selection are device preferences outside the backup.

### Calendar planning and spreadsheet export

Jump to a date to see its Monday–Sunday week. Below the calendar, select an existing undated task and a date to schedule it. The picker follows the current table, sprint, search and priority filters. Select All dates to include undated work. Open a scheduled task to change its due date. Saving a task outside active filters shows a confirmation explaining why it is hidden.

Table and List offer **Export filtered CSV** for every matching row, in the displayed sort order. It includes title, status, priority, due date, label and sprint. Spreadsheet formula prefixes are neutralized. Files download locally; use Board backup for complete recovery. See the [feature comparison](docs/FEATURE_COMPARISON.md).

### Find tasks and repeat work

Find task (Ctrl/Command+K outside editors) searches active boards by task title, label, board or table. Choose a result to open its editor in the correct table with filters reset. Archived boards are excluded.

Set Repeat on completion to Daily or Weekly. Completing an existing task creates one fresh backlog task in the same table, one or seven calendar days after its due date (or after today if undated). Overdue series advance one occurrence at a time. The new task keeps title, label, priority and checklist text; its checklist is unchecked, and sprint and prerequisite start empty. The completed occurrence stays in history. Undoing or reopening it keeps the new occurrence; completing the original again does not generate a duplicate.

مساحة محلية لتنظيم المهام في لوحات وجداول. اختر العربية من الشريط العلوي. يُحفظ اختيار اللغة في المتصفح.

### Daily planning

Use the workspace sidebar to switch boards and tables. On small screens, open Workspace above the table. In a task's editor, star it or choose a My Day date. My Day gathers open tasks planned or due today across active boards. Task actions can duplicate the saved version into a draft or archive an unlinked task. Restore archived tasks at the end of their table. Press **?** for keyboard shortcuts.

[Release checklist of the 15 workspace tools](docs/RELEASE_CHECKPOINT.md)

## Code organization

Board navigation, task movement and table rendering live in `src/features/board`. Ticket editing, comments and templates live in `features/tasks`. The activity feed and its bounded history model share `features/activity`. Sprint planning uses `features/sprints`; board and sprint reporting share the scope calculation and rendering in `features/insights`. The workspace entry point owns persistence and passes scoped data and actions into the features.

The English catalog defines message keys; TypeScript checks Arabic coverage. Dynamic status and error values use the same catalogs. Shared buttons default to a non-submitting native button. Cards leave interactions to their native controls.

Comments are plain text, appended immediately to an existing ticket with the browser-local profile name and timestamp. They are included in that board’s JSON backup. There are no accounts, remote delivery or notifications. A sprint printout contains only its name, dates and current active task totals. It does not print ticket text or comments. Archived tasks are excluded and Backlog represents work that has not started.

The interaction references were [Trello card comments](https://support.atlassian.com/trello/docs/commenting-on-cards/) and [Jira sprint reports](https://support.atlassian.com/jira-software-cloud/docs/view-and-understand-the-sprint-report/). Run `npm run lint`, `npm test` and `npm run build` for source validation.

With Chrome installed and the preview running, run `node tests/browser/comments-and-reports.cjs`, `node tests/browser/sprints.cjs` and `node tests/browser/kanban.cjs`. Each accepts a base URL as its first argument and uses isolated browser data. The print check exercises print-media styling and the print invocation.
