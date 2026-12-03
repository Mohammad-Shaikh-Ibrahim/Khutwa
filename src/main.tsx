import {useEffect,useState,type ReactNode} from 'react'
import {createRoot} from 'react-dom/client'
import ThemeToggle from './ThemeToggle'
import {Boards,type BoardInfo,type TableInfo} from './Boards'
import TaskTable from './TaskTable'
import Templates from './Templates'
import Calendar from './Calendar'
import Canvas from './Canvas'
import {Sprints,readSprints,sprintKey,type Sprint} from './Sprints'
import Move from './Move'
import Editor from './Editor'
import {blocker,canDepend,day,decode,load,metrics,moveTask,priorities,stages,storageKey,type Task} from './tasks'
import './style.css'

function App({board,table,controls}:{board:BoardInfo;table:TableInfo;controls:ReactNode}){
  const namespace=(key:string)=>board.id==='original'?key:key+'.'+board.id
  const taskKey=namespace(storageKey),sprintsKey=namespace(sprintKey)
  const belongs=(t:Task)=>(t.tableId??'main')===table.id
  const [initial]=useState(()=>load(taskKey)),[allTasks,setTasks]=useState(initial.tasks),[error,setError]=useState(initial.error)
  const tasks=allTasks.filter(belongs)
  const [query,setQuery]=useState(''),[priority,setPriority]=useState('All priorities'),[sort,setSort]=useState('Manual'),[view,setView]=useState('Board')
  const [editor,setEditor]=useState<Task|null>(null),[deleted,setDeleted]=useState<{task:Task;dependents:string[]}|null>(null)
  useEffect(()=>{const sync=(e:StorageEvent)=>{if(e.key===taskKey&&e.newValue!==null){try{setTasks(decode(e.newValue))}catch{setError('Could not read the updated workspace.')}}};window.addEventListener('storage',sync);return ()=>window.removeEventListener('storage',sync)},[taskKey])
  function change(next:Task[]){
    if(initial.error)return
    try{
      const latest=load(taskKey)
      if(latest.error)throw Error(latest.error)
      const merged=[...latest.tasks.filter(t=>!belongs(t)),...next.map(t=>({...t,tableId:t.tableId??table.id}))]
      localStorage.setItem(taskKey,JSON.stringify(merged));setTasks(merged);setError('')
    }catch{setError('Could not save task changes in this browser.')}
  }
  const [sprintLoad]=useState(()=>{try{return {rows:readSprints(sprintsKey),error:''}}catch{return {rows:[] as Sprint[],error:'Saved sprints could not be read.'}}})
  const [sprints,setSprints]=useState(sprintLoad.rows),[scope,setScope]=useState('')
  useEffect(()=>{const sync=(e:StorageEvent)=>{if(e.key===sprintsKey){try{setSprints(readSprints(sprintsKey))}catch{setError('Could not read updated sprints.')}}};window.addEventListener('storage',sync);return ()=>window.removeEventListener('storage',sync)},[sprintsKey])
  function saveSprint(s:Sprint){
    if(sprintLoad.error)return
    const next=sprints.some(x=>x.id===s.id)?sprints.map(x=>x.id===s.id?s:x):[...sprints,s]
    setSprints(next)
    try{localStorage.setItem(sprintsKey,JSON.stringify(next))}catch{setError('Sprint changes are available in this tab only.')}
  }
  const [focus,setFocus]=useState('All dates')
  const movable=!scope && view==='Board' && sort==='Manual' && !query.trim() && priority==='All priorities' && focus==='All dates'
  const stats=metrics(tasks)
  const filtered=tasks.filter(t=>(!scope||(scope==='unassigned'?!t.sprintId:t.sprintId===scope))&&(focus==='All dates'||(t.status!=='Completed'&&t.due&&(focus==='Today'?t.due===day():t.due<day())))&&(priority==='All priorities'||t.priority===priority)&&(t.title+' '+t.label).toLowerCase().includes(query.trim().toLowerCase())).sort((a,b)=>sort==='Manual'?0:sort==='Priority'?priorities.indexOf(a.priority)-priorities.indexOf(b.priority):sort==='Title'?a.title.localeCompare(b.title):(a.due||'9999').localeCompare(b.due||'9999'))
  function newTask(due=''){setEditor({sprintId:sprints.find(s=>s.id===scope&&!s.archived)?.id,id:'',title:'',label:'',status:'Backlog',priority:'Medium',due})}
  function card(t:Task){const blocked=blocker(tasks,t);return <div className="cardwrap" data-task={t.id} key={t.id}><button className="task" onClick={()=>setEditor(t)} aria-label={'Edit '+t.title}>
    <span className="tasktop"><span className="tag">{t.label||'Unlabeled'}</span><span className="edit" aria-hidden="true">↗</span></span>
    <strong>{t.title}</strong><span className="meta"><span className={'priority '+t.priority.toLowerCase()}>{t.priority}</span><span className={t.due&&t.due<day()&&t.status!=='Completed'?'late':''}>{t.due?new Date(t.due+'T12:00:00').toLocaleDateString(undefined,{month:'short',day:'numeric'}):'No due date'}</span></span>
    {blocked&&<small className="blocked">Blocked by {blocked.title}</small>}
    {t.checklist?.length ? <small>Checklist · {t.checklist.filter(i=>i.done).length}/{t.checklist.length}</small> : null}
    {view!=='Board'&&<small>{t.status}</small>}</button>{movable&&<Move task={t} tasks={tasks} move={(stage,before)=>change(moveTask(tasks,t.id,stage,before))}/>}</div>}
  return <><nav><div className="brand"><img width="32" height="32" alt="" src={import.meta.env.BASE_URL+'khutwa-mark.svg'}/>Khutwa Board</div><ThemeToggle/></nav><main>{controls}{board.archived?<section><h1>{board.name}</h1><p>This board is archived. Restore it in Manage to resume work.</p></section>:<>
    <header className="hero"><div><p className="date">{new Date().toLocaleDateString(undefined,{weekday:'long',month:'long',day:'numeric'})}</p><h1>{table.name}</h1></div><button className="primary" onClick={()=>newTask()}>＋ New task</button></header>
    {!tasks.length&&<p className="empty">This table is empty. Choose New task to add its first row.</p>}
    <section className="stats" aria-label="Workspace metrics">{[['Completed',stats.completed],['Overdue',stats.overdue],['Due within 7 days',stats.soon],['Completion rate',stats.rate+'%']].map(([label,value])=><article key={label}><small>{label}</small><b>{value}</b>{label==='Completion rate'&&<progress aria-label="Completion rate" value={stats.rate} max="100"/>}</article>)}</section>
    <section aria-labelledby="tasks"><header className="boardhead"><h2 id="tasks">Task workspace</h2><Templates storeKey={namespace('khutwa.templates.v1')} tasks={tasks} create={setEditor}/><div className="switch">{['Board','Table','List','Canvas','Calendar'].map(v=><button aria-pressed={v===view} key={v} onClick={()=>setView(v)}>{v}</button>)}</div></header>
    <Sprints sprints={sprints} tasks={allTasks} scope={scope} select={setScope} save={saveSprint}/>
    <div className="tools"><label>Search<input aria-label="Search tasks" type="search" placeholder="Search tasks or labels" value={query} onChange={e=>setQuery(e.target.value)}/></label><label>Priority<select aria-label="Filter priority" value={priority} onChange={e=>setPriority(e.target.value)}>{['All priorities',...priorities].map(v=><option key={v}>{v}</option>)}</select></label><label>Deadline<select aria-label="Focus dates" value={focus} onChange={e=>setFocus(e.target.value)}>{['All dates','Today','Overdue'].map(v=><option key={v}>{v}</option>)}</select></label><label>Sort by<select aria-label="Sort tasks"  value={sort} onChange={e=>setSort(e.target.value)}>{['Manual','Due date','Priority','Title'].map(v=><option key={v} value={v}>{v}</option>)}</select></label></div>
    {view==='Board'&&!movable&&<p className="boundary">Choose All tasks, clear filters, and select manual order to move cards.</p>}{view==='Board'?<div className="board">{stages.map((s,i)=>{const group=filtered.filter(t=>t.status===s);return <section key={s} data-stage={s} className={'lane lane'+i}><h3>{s}<span>{group.length}</span></h3>{group.map(card)}{!group.length&&<p className="empty">{tasks.some(t=>t.status===s)?'No matching tasks':'No tasks in this stage yet'}</p>}</section>})}</div>:view==='Table'?<TaskTable rows={filtered} tasks={tasks} sprints={sprints} edit={setEditor} save={t=>change(tasks.map(row=>row.id===t.id?t:row))}/>:view==='Calendar'?<Calendar tasks={filtered} open={setEditor} create={newTask}/>:view==='Canvas'?<Canvas tasks={tasks} visible={filtered} card={card} place={(id,position)=>change(tasks.map(t=>t.id===id?{...t,position}:t))}/>:<div className="list">{filtered.map(card)}{!filtered.length&&<p>No matching tasks</p>}</div>}</section>
    <p className="boundary">Stored in this browser.</p>
    {(error||sprintLoad.error)&&<p role="alert">{error||sprintLoad.error}</p>}
    {deleted&&<aside role="status">Task deleted. <button onClick={()=>{if(!tasks.some(t=>t.id===deleted.task.id)){
      const restored={...deleted.task};if(restored.prerequisite&&!canDepend(tasks,restored.id,restored.prerequisite))delete restored.prerequisite
      const next=[...tasks,restored];change(next.map(t=>deleted.dependents.includes(t.id)&&!t.prerequisite&&canDepend(next,t.id,restored.id)?{...t,prerequisite:restored.id}:t))
    }setDeleted(null)}}>Undo</button></aside>}
    {editor&&<Editor tables={board.tables} tableId={table.id} tasks={tasks} sprints={sprints} task={editor} close={()=>setEditor(null)} save={t=>{if(t.prerequisite&&!canDepend(tasks,t.id,t.prerequisite)){setError('Prerequisite changed. Choose another task.');return}change(editor.id?tasks.map(x=>x.id===t.id?t:x):[...tasks,t]);setEditor(null)}} remove={()=>{setDeleted({task:editor,dependents:tasks.filter(t=>t.prerequisite===editor.id).map(t=>t.id)});change(tasks.filter(t=>t.id!==editor.id).map(t=>t.prerequisite===editor.id?{...t,prerequisite:undefined}:t));setEditor(null)}}/>}
  </>}</main></>
}
createRoot(document.getElementById('root')!).render(<Boards>{(board,table,controls)=><App key={board.id+table.id} board={board} table={table} controls={controls}/>}</Boards>)
