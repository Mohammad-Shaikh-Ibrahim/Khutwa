# Task Manager

[Open the workspace](https://mohammad-shaikh-ibrahim.github.io/TaskManger/)

Plan work in three stages: Backlog, In progress and Completed. Open any task to edit its title, status, priority, due date or label. Deleting a task offers Undo. Search titles and labels, filter by priority, sort by deadline, priority or title, and switch between the board and list.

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

The Vite base matches the original repository spelling, /TaskManger/. Build with npm run build and publish the contents of dist to the root of the gh-pages branch. Keep source on main.
