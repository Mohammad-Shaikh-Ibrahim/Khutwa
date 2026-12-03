# Workspace patterns and release decisions

| Product reference | Pattern | Khutwa Board |
| --- | --- | --- |
| [Asana scheduling](https://help.asana.com/s/article/scheduling-tasks-using-start-dates-due-dates-and-times) and [monday.com My Work](https://support.monday.com/hc/en-us/articles/360019300579-My-Work) | Date-centered planning | This release adds a direct date jump and schedules existing undated tasks from the weekly calendar. Khutwa uses local dates, without times or start-date ranges. |
| [Linear CSV](https://linear.app/docs/exporting-data) and [ClickUp exports](https://help.clickup.com/hc/en-us/articles/6310786693015-How-do-I-export-my-Workspace-s-data) | Portable task data | Table and List export their filtered rows as spreadsheet-safe CSV. JSON board backups remain the recovery format for linked records. |
| [Trello movement](https://support.atlassian.com/trello/docs/moving-cards-or-lists/) and [checklists](https://support.atlassian.com/trello/docs/adding-checklists-to-cards/) | Moving work and tracking steps | Already shipped: accessible card movement, persisted order, checklist progress and templates. |
| [Jira filters](https://support.atlassian.com/jira-software-cloud/docs/filter-work-items/) | Narrow a work view | Already shipped: table-scoped search, sprint, deadline and priority filters, and named saved views. |
| [Linear search](https://linear.app/docs/search) | Find work across a workspace | Find task searches active boards; a result opens the matching editor with fresh filters. |
| [Todoist recurring dates](https://www.todoist.com/help/todoist/features/introduction-to-recurring-dates-YUYVJJAV) | Repeat work on a schedule | Daily and weekly completion-triggered repeats preserve the original and generate one new task on the next civil date. Monthly rules and natural-language parsing remain outside scope. |

Khutwa runs in one browser. Real-time collaboration, identity and server-delivered notifications require services outside this release.
