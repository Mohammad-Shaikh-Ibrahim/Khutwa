import type {ReactNode} from 'react'
import {stages,priorities,blocker,type Task} from './tasks'
import type {Sprint} from './Sprints'
export default function TaskTable({rows,tasks,sprints,edit,save,checkbox}:{checkbox:(t:Task)=>ReactNode;rows:Task[];tasks:Task[];sprints:Sprint[];edit:(t:Task)=>void;save:(t:Task)=>void}){
  return <div className="table-scroll" role="region" aria-label="Task table" tabIndex={0}><table><caption>Tasks in this table</caption><thead><tr>{['Select','Task','Status','Priority','Due date','Sprint'].map(h=><th scope="col" key={h}>{h}</th>)}</tr></thead><tbody>
  {rows.map(t=>{const blocked=blocker(tasks,t);return <tr key={t.id}><td>{checkbox(t)}</td><th scope="row"><button onClick={()=>edit(t)}>{t.title}</button>{blocked&&<small>Blocked by {blocked.title}</small>}</th><td><select aria-label={'Status for '+t.title} value={t.status} onChange={e=>save({...t,status:e.target.value as Task['status']})}>{stages.map(s=><option key={s}>{s}</option>)}</select></td><td><select aria-label={'Priority for '+t.title} value={t.priority} onChange={e=>save({...t,priority:e.target.value as Task['priority']})}>{priorities.map(s=><option key={s}>{s}</option>)}</select></td><td>{t.due||'—'}</td><td>{sprints.find(s=>s.id===t.sprintId)?.name??'—'}</td></tr>})}
  {!rows.length&&<tr><td colSpan={6}>No tasks to display.</td></tr>}</tbody></table></div>
}
