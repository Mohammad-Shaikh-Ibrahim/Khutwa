import Card from './shared/ui/Card'
import Profile from './Profile'
import CsvImport from './CsvImport'
import BoardReview from './features/board/BoardReview'
import {recordChanges,type Operations} from './features/activity/operations'
import Shortcuts from './Shortcuts'
import {tr,translateValue} from './shared/i18n/index'
import {useEffect,useRef,useState,type ReactNode} from 'react'
import {createRoot} from 'react-dom/client'
import ThemeToggle from './ThemeToggle'
import {Boards,type BoardInfo,type TableInfo} from './features/board/Boards'
import TaskTable from './features/board/TaskTable'
import SavedViews from './SavedViews'
import {batch,revert,type Patch,type Filter} from './workspace'
import Templates from './features/tasks/Templates'
import {tableCsv} from './csv'
import type {Jump} from './GlobalSearch'
import Calendar from './Calendar'
import Canvas from './Canvas'
import {Sprints,readSprints,sprintKey,type Sprint} from './features/sprints/Sprints'
import Move from './features/board/Move'
import Editor from './features/tasks/Editor'
import {duplicateDraft,blocker,canDepend,day,load,metrics,moveTask,recurringTransitions,priorities,stages,storageKey,type Task} from './tasks'
import './style.css'
import './workspace-design.css'

function App({board,table,controls,jump}:{jump:Jump|null;board:BoardInfo;table:TableInfo;controls:ReactNode}){
  const [profile,setProfile]=useState(false)
  const namespace=(key:string)=>board.id==='original'?key:key+'.'+board.id
  const taskKey=namespace(storageKey),sprintsKey=namespace(sprintKey)
  const belongs=(t:Task)=>(t.tableId??'main')===table.id
  const [initial]=useState(()=>load(taskKey)),[allTasks,setTasks]=useState(initial.tasks),[error,setError]=useState(initial.error)
  const [operations,setOperations]=useState(initial.operations)
  const tableRows=allTasks.filter(belongs), tasks=tableRows.filter(t=>!t.archived), archived=tableRows.filter(t=>t.archived)
  const [stars,setStars]=useState(false)
  const [query,setQuery]=useState(''),[priority,setPriority]=useState('All priorities'),[sort,setSort]=useState('Manual'),[view,setView]=useState('Board')
  const [editor,setEditor]=useState<Task|null>(null),[deleted,setDeleted]=useState<{task:Task;dependents:string[]}|null>(null)
  useEffect(()=>{const sync=(e:StorageEvent)=>{if(e.key===taskKey&&e.newValue!==null){try{const latest=load(taskKey);if(latest.error)throw Error();setTasks(latest.tasks);setOperations(latest.operations)}catch{setError('Could not read the updated workspace.')}}};window.addEventListener('storage',sync);return ()=>window.removeEventListener('storage',sync)},[taskKey])
  function saveLimits(limits:Operations['limits']){
    try{
      const latest=load(taskKey);if(latest.error)throw Error()
      if(JSON.stringify(latest.operations.limits)!==JSON.stringify(operations.limits)){setOperations(latest.operations);setError('This table changed in another tab. Review it and try again.');return}
      const ops={...latest.operations,limits}
      localStorage.setItem(taskKey,JSON.stringify({version:2,tasks:latest.tasks,operations:ops}));setOperations(ops)
    }catch{setError('Could not save task changes in this browser.')}
  }
  function change(next:Task[], retained=archived){
    if(initial.error)return false
    if(next.some(t=>t.start&&t.due&&t.start>t.due)){setError('Invalid start date');return false}
    try{
      const latest=load(taskKey)
      if(latest.error)throw Error(latest.error)
      if(JSON.stringify(latest.tasks.filter(belongs))!==JSON.stringify(tableRows)){setTasks(latest.tasks);setError('This table changed in another tab. Review it and try again.');return false}
      const merged=[...latest.tasks.filter(t=>!belongs(t)),...retained,...recurringTransitions(tasks,next).map(t=>({...t,tableId:t.tableId??table.id}))]
      const ops=recordChanges(latest.tasks,merged,latest.operations);localStorage.setItem(taskKey,JSON.stringify({version:2,tasks:merged,operations:ops}));setOperations(ops);setTasks(merged);setError('');return true
    }catch{setError('Could not save task changes in this browser.');return false}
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
  useEffect(()=>{
    if(!jump||jump.board!==board.id||jump.table!==table.id)return
    const task=load(taskKey).tasks.find(t=>!t.archived&&t.id===jump.task&&(t.tableId??'main')===table.id)
    if(!task){setError('That task is no longer available.');return}
    setStars(false);setQuery('');setPriority('All priorities');setFocus('All dates');setScope('');setSort('Manual');setView('List');setEditor(task)
  },[jump?.key])

  const dragging=useRef<string|null>(null)
  const movable=!stars&&!scope && view==='Board' && sort==='Manual' && !query.trim() && priority==='All priorities' && focus==='All dates'
  const stats=metrics(tasks)
  const [calendarNotice,setCalendarNotice]=useState('')
  const matches=(t:Task)=>(!stars||t.starred)&&(!scope||(scope==='unassigned'?!t.sprintId:t.sprintId===scope))&&(focus==='All dates'||(t.status!=='Completed'&&t.due&&(focus==='Today'?t.due===day():t.due<day())))&&(priority==='All priorities'||t.priority===priority)&&([t.title,t.label,t.notes].join(' ')).toLowerCase().includes(query.trim().toLowerCase())
  const filtered=tasks.filter(matches).sort((a,b)=>sort==='Manual'?0:sort==='Priority'?priorities.indexOf(a.priority)-priorities.indexOf(b.priority):sort==='Title'?a.title.localeCompare(b.title):(a.due||'9999').localeCompare(b.due||'9999'))
  const [picked,setPicked]=useState<string[]>([]),[bulkValue,setBulkValue]=useState(''),[undo,setUndo]=useState<Patch[]>([])
  const visibleIds=new Set(filtered.map(t=>t.id)),selected=new Set(picked.filter(id=>visibleIds.has(id)))
  const selectionKey=JSON.stringify([query,priority,focus,sort,scope,view])
  useEffect(()=>setPicked([]),[selectionKey])
  const toggle=(id:string)=>setPicked(old=>old.includes(id)?old.filter(x=>x!==id):[...old,id])
  const checkbox=(t:Task)=><input type="checkbox" aria-label={tr('Select')+' '+t.title} checked={selected.has(t.id)} onChange={()=>toggle(t.id)}/>
  const apply=(f:Filter)=>{setStars(!!f.starred);setQuery(f.query);setPriority(f.priority);setFocus(f.focus);setSort(f.sort);setScope(f.scope);setView(f.view)}
  function exportCsv(){
    const contents=tableCsv(filtered,new Map(sprints.map(s=>[s.id,s.name])))
    const url=URL.createObjectURL(new Blob([contents],{type:'text/csv;charset=utf-8'}))
    const link=document.createElement('a');link.href=url;link.download=table.name+'.csv';link.click()
    setTimeout(()=>URL.revokeObjectURL(url),1000)
  }
  function calendarFeedback(t:Task){setCalendarNotice(t.title+' '+tr('saved')+(t.due?tr(' for ')+t.due:tr(' without a due date'))+'.'+(!matches(t)?' '+tr('Current filters hide this task.'):'') )}
  function newTask(due=''){setEditor({sprintId:sprints.find(s=>s.id===scope&&!s.archived)?.id,id:'',title:'',label:'',status:'Backlog',priority:'Medium',due})}
  function relocate(id:string,stage:Task['status'],before=''){
    const task=tasks.find(row=>row.id===id)
    if(!task||(!movable&&task.status===stage))return
    change(movable?moveTask(tasks,id,stage,before):tasks.map(row=>row.id===id?{...row,status:stage}:row))
  }
  function card(t:Task){const blocked=blocker(tasks,t);return <Card className="cardwrap" data-task={t.id} key={t.id}>{view==='List'&&checkbox(t)}<button draggable={view==="Board"} onDragStart={e=>{dragging.current=t.id;e.dataTransfer.effectAllowed="move";e.dataTransfer.setData("text/plain",t.title)}} onDragEnd={()=>{dragging.current=null}} className="task" onClick={()=>setEditor(t)} aria-label={tr('Edit')+' '+t.title}>
    <span className="tasktop"><span className="tag">{t.label||tr('Unlabeled')}</span><span className="edit" aria-hidden="true">↗</span></span>
    <strong>{t.milestone?tr("Milestone")+" · ":""}{t.starred?"★ ":""}{t.title}</strong><span className="meta"><span className={'priority '+t.priority.toLowerCase()}>{translateValue(t.priority)}</span><span className={t.due&&t.due<day()&&t.status!=='Completed'?'late':''}>{t.due?new Date(t.due+'T12:00:00').toLocaleDateString(document.documentElement.lang,{month:'short',day:'numeric'}):tr('No due date')}</span></span>
    {t.estimateMinutes&&<small>{tr("Estimated minutes")} · {t.estimateMinutes}</small>}{blocked&&<small className="blocked">{""+tr("Blocked by")+" "}{blocked.title}</small>}
    {t.checklist?.length ? <small>{""+tr("Checklist ·")+" "}{t.checklist.filter(i=>i.done).length}/{t.checklist.length}</small> : null}
    {view!=='Board'&&<small>{translateValue(t.status)}</small>}</button>{view==="Board"&&<Move reorder={movable} task={t} tasks={tasks} move={(stage,before)=>relocate(t.id,stage,before)}/>}</Card>}
  return <><nav><div className="brand"><img width="32" height="32" alt="" src={import.meta.env.BASE_URL+'khutwa-mark.svg'}/>{tr("Khutwa")}</div><div className="nav-actions"><button type="button" onClick={()=>{const lang=document.documentElement.lang==="ar"?"en":"ar";try{localStorage.setItem("khutwa.language",lang)}catch{};document.documentElement.lang=lang;document.documentElement.dir=lang==="ar"?"rtl":"ltr";document.title=tr("Khutwa");renderWorkspace()}}>{document.documentElement.lang==="ar"?"English":"العربية"}</button><Shortcuts enabled={!profile&&!board.archived} create={()=>newTask()}/><ThemeToggle/><button className="profile-link" aria-pressed={profile} onClick={()=>setProfile(!profile)}>{tr("Profile")}</button></div></nav><main className="workspace-layout">{controls}<div className="workspace-content">{profile?<Profile back={()=>setProfile(false)}/>:board.archived?<section><h1>{board.name}</h1><p>{tr("This board is archived. Restore it in Manage to resume work.")}</p></section>:<>
    <header className="hero"><div><p className="date">{new Date().toLocaleDateString(document.documentElement.lang,{weekday:'long',month:'long',day:'numeric'})}</p><h1>{table.name}</h1></div><button className="primary" onClick={()=>newTask()}>{tr("＋ New task")}</button></header>
    {!tasks.length&&<p className="empty">{tr("This table is empty. Choose New task to add its first row.")}</p>}
    <section className="stats" aria-label={tr("Workspace metrics")}>{[['Completed',stats.completed],['Overdue',stats.overdue],['Due within 7 days',stats.soon],['Completion rate',stats.rate+'%']].map(([label,value])=><article key={label}><small>{translateValue(String(label))}</small><b>{value}</b>{label==='Completion rate'&&<progress aria-label={tr("Completion rate")} value={stats.rate} max="100"/>}</article>)}</section>
    <section aria-labelledby="tasks"><header className="boardhead"><h2 id="tasks">{tr("Task workspace")}</h2><div className="switch">{['Board','Table','List','Canvas','Calendar'].map(v=><button aria-pressed={v===view} key={v} onClick={()=>setView(v)}>{translateValue(v)}</button>)}</div><div className="workspace-actions"><SavedViews storage={namespace('khutwa.views.v1')} table={table.id} filter={{starred:stars,query,priority,focus,sort,view,scope}} apply={apply}/><Templates storeKey={namespace('khutwa.templates.v1')} tasks={tasks} create={setEditor}/><BoardReview tasks={allTasks} operations={operations} saveLimits={saveLimits}/></div></header>
    <Sprints sprints={sprints} tasks={allTasks.filter(t=>!t.archived)} scope={scope} select={setScope} save={saveSprint} reorder={(id,delta)=>{try{const latest=readSprints(sprintsKey),index=latest.findIndex(s=>s.id===id),target=index+delta;if(index<0||target<0||target>=latest.length)return;[latest[index],latest[target]]=[latest[target],latest[index]];localStorage.setItem(sprintsKey,JSON.stringify(latest));setSprints(latest)}catch{setError('Could not save task changes in this browser.')}}}><div className="tools"><label><input type="checkbox" checked={stars} onChange={e=>setStars(e.target.checked)}/>{tr("Starred only")}</label><label>{tr("Search")}<input aria-label={tr("Search tasks")} type="search" placeholder={tr("Search tasks or labels")} value={query} onChange={e=>setQuery(e.target.value)}/></label><label>{tr("Priority")}<select aria-label={tr("Filter priority")} value={priority} onChange={e=>setPriority(e.target.value)}>{['All priorities',...priorities].map(v=><option key={v} value={v}>{translateValue(v)}</option>)}</select></label><label>{tr("Deadline")}<select aria-label={tr("Focus dates")} value={focus} onChange={e=>setFocus(e.target.value)}>{['All dates','Today','Overdue'].map(v=><option key={v} value={v}>{translateValue(v)}</option>)}</select></label><label>{tr("Sort by")}<select aria-label={tr("Sort tasks")}  value={sort} onChange={e=>setSort(e.target.value)}>{['Manual','Due date','Priority','Title'].map(v=><option key={v} value={v}>{translateValue(v)}</option>)}</select></label></div></Sprints>

    {(view==='List'||view==='Table')&&<div className="bulk"><CsvImport table={table.name} sprints={sprints} append={rows=>change([...tasks,...rows])}/><button title={tr("Download all filtered rows in this table")} onClick={exportCsv}>{tr("Export filtered CSV")}</button><label><input type="checkbox" aria-label={tr("Select visible rows")} checked={filtered.length>0&&selected.size===filtered.length} onChange={e=>setPicked(e.target.checked?filtered.map(t=>t.id):[])}/>{" "+tr("Select visible")+""}</label><span>{selected.size}{" "+tr("of")+" "}{filtered.length}{" "+tr("selected ·")+" "}{table.name}</span>
      <select aria-label={tr("Bulk change")} value={bulkValue} onChange={e=>setBulkValue(e.target.value)}><option value="">{tr("Choose change")}</option><optgroup label={tr("Set status")}>{stages.map(s=><option key={s} value={s}>{translateValue(s)}</option>)}</optgroup><optgroup label={tr("Set priority")}>{priorities.map(s=><option key={s} value={s}>{translateValue(s)}</option>)}</optgroup></select>
      <button disabled={!selected.size||!bulkValue} onClick={()=>{const result=batch(tasks,selected,bulkValue);if(change(result.rows)){if(result.patches.length)setUndo(result.patches);setPicked([]);setBulkValue('')}}}>{tr("Apply to selected")}</button>
      {!!undo.length&&<button onClick={()=>{if(change(revert(tasks,undo)))setUndo([])}}>{tr("Undo bulk change")}</button>}</div>}
    {view==='Board'&&!movable&&<p className="boundary">{tr("Move between stages here. For manual ordering, clear filters and choose Manual.")}</p>}{view==='Board'?<div className="board">{stages.map((s,i)=>{const group=filtered.filter(t=>t.status===s);return <section key={s} onDragOver={e=>{if(dragging.current){e.preventDefault();e.dataTransfer.dropEffect="move"}}} onDrop={e=>{const id=dragging.current;if(!id)return;e.preventDefault();dragging.current=null;relocate(id,s,(e.target as HTMLElement).closest<HTMLElement>('[data-task]')?.dataset.task)}} data-stage={s} className={'lane lane'+i}><h3>{translateValue(s)}<span>{group.length}</span></h3>{group.map(card)}{!group.length&&<p className="empty">{tasks.some(t=>t.status===s)?tr('No matching tasks'):tr('No tasks in this stage yet')}</p>}</section>})}</div>:view==='Table'?<TaskTable checkbox={checkbox} rows={filtered} tasks={tasks} sprints={sprints} edit={setEditor} save={t=>change(tasks.map(row=>row.id===t.id?t:row))}/>:view==='Calendar'?<Calendar notice={calendarNotice} dateFilter={focus} schedule={(t,due)=>{const updated={...t,due};const ok=change(tasks.map(row=>row.id===t.id?updated:row));if(ok)calendarFeedback(updated);return !!ok}} tasks={filtered} open={setEditor} create={newTask}/>:view==='Canvas'?<Canvas tasks={tasks} visible={filtered} card={card} place={(id,position)=>change(tasks.map(t=>t.id===id?{...t,position}:t))}/>:<div className="list">{filtered.map(card)}{!filtered.length&&<p>{tr("No matching tasks")}</p>}</div>}</section>
    <p className="boundary">{tr("Stored in this browser.")}</p>
    {(error||sprintLoad.error)&&<p role="alert">{translateValue(error||sprintLoad.error)}</p>}
    {deleted&&<aside role="status">{""+tr("Task deleted.")+" "}<button onClick={()=>{if(!tasks.some(t=>t.id===deleted.task.id)){
      const restored={...deleted.task};if(restored.prerequisite&&!canDepend(tasks,restored.id,restored.prerequisite))delete restored.prerequisite
      const next=[...tasks,restored];if(!change(next.map(t=>deleted.dependents.includes(t.id)&&!t.prerequisite&&canDepend(next,t.id,restored.id)?{...t,prerequisite:restored.id}:t)))return
    }setDeleted(null)}}>{tr("Undo")}</button></aside>}
    {archived.length>0&&<details><summary>{tr("Archived tasks")} ({archived.length})</summary>{archived.map(t=><p key={t.id}>{t.title} <button onClick={()=>change([...tasks,{...t,archived:false}],archived.filter(row=>row.id!==t.id))}>{tr("Restore task")}</button></p>)}</details>}
    {editor&&<Editor key={editor.id} post={comment=>{const row=tasks.find(t=>t.id===editor.id);if(!row)return false;const updated={...row,comments:[...(row.comments??[]),comment]};if(!change(tasks.map(t=>t.id===row.id?updated:t)))return false;setEditor({...editor,comments:updated.comments});return true}} duplicate={()=>setEditor(duplicateDraft(editor))} archive={()=>{if(change(tasks.filter(t=>t.id!==editor.id),[...archived,{...editor,archived:true}]))setEditor(null)}} tables={board.tables} tableId={table.id} tasks={tasks} sprints={sprints} task={editor} close={()=>setEditor(null)} save={t=>{if(t.prerequisite&&!canDepend(tasks,t.id,t.prerequisite)){setError('Prerequisite changed. Choose another task.');return}if(change(editor.id?tasks.map(x=>x.id===t.id?{...t,comments:x.comments}:x):[...tasks,t])){if(view==='Calendar')calendarFeedback(t);setEditor(null)}}} remove={()=>{const removed={task:editor,dependents:tasks.filter(t=>t.prerequisite===editor.id).map(t=>t.id)};if(!change(tasks.filter(t=>t.id!==editor.id).map(t=>t.prerequisite===editor.id?{...t,prerequisite:undefined}:t)))return;setDeleted(removed);setEditor(null)}}/>}
  </>}</div></main></>
}
const root=createRoot(document.getElementById('root')!)
function renderWorkspace(){root.render(<Boards>{(board,table,controls,jump)=><App jump={jump?.board===board.id&&jump.table===table.id?jump:null} key={board.id+table.id} board={board} table={table} controls={controls}/>}</Boards>)}
renderWorkspace()
