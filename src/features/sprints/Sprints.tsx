import RoomyDialog,{DialogBody} from '../../shared/ui/RoomyDialog'
import ProgressCard from '../insights/ProgressCard'
import DateInput from '../../DateInput'
import {sprintPace} from './pace'
import {tr,translateValue} from '../../shared/i18n/index'
import {useRef,useState} from 'react'
import {day,type Task} from '../../tasks'

export interface Sprint {id:string;name:string;goal:string;start:string;end:string;archived:boolean}
export const sprintKey='khutwa.sprints.v1'
export function readSprints(key=sprintKey): Sprint[] {
  const rows=JSON.parse(localStorage.getItem(key)??'[]')
  if(!Array.isArray(rows)||!rows.every(s=>s&&['id','name','goal','start','end'].every(k=>typeof s[k]==='string')&&typeof s.archived==='boolean'))throw Error('Could not read saved sprints')
  return rows
}
type Props={children:import("react").ReactNode;reorder:(id:string,delta:number)=>void;sprints:Sprint[];tasks:Task[];scope:string;select:(id:string)=>void;save:(s:Sprint)=>void}
export function Sprints({sprints,tasks,scope,select,save,reorder,children}:Props){
  const selected=sprints.find(s=>s.id===scope)
  const members=tasks.filter(t=>t.sprintId===scope)
  const dialog=useRef<HTMLDialogElement>(null)
  const [draft,setDraft]=useState<Sprint|null>(null)
  function open(s:Sprint){setDraft({...s});dialog.current?.showModal()}
  return <section className="sprints" aria-label={tr("Sprint planning")}>
    <div className="scope-toolbar"><div className="sprintbar"><label>{tr("Sprint")}<select aria-label={tr("Sprint filter")} value={scope} onChange={e=>select(e.target.value)}>
      <option value="">{tr("All tasks")}</option><option value="unassigned">{tr("No sprint")}</option>{sprints.map(s=><option key={s.id} value={s.id}>{s.name}{s.archived?tr(' (archived)'):''}</option>)}</select></label>
    <button onClick={()=>open({id:crypto.randomUUID(),name:'',goal:'',start:day(),end:day(13),archived:false})}>{tr("New sprint")}</button>
    {selected&&<button onClick={()=>open(selected)}>{tr("Edit sprint")}</button>}</div>{children}</div>
    {sprints.length>0&&<details className="sprint-order"><summary>{tr("Sprint order")}</summary><ol>{sprints.map((s,i)=><li key={s.id}><button aria-pressed={scope===s.id} onClick={()=>select(s.id)}>{s.name}{s.archived?tr(" (archived)"):""}</button><button aria-label={tr("Move up")+" "+s.name} disabled={i===0} onClick={()=>reorder(s.id,-1)}>↑</button><button aria-label={tr("Move down")+" "+s.name} disabled={i===sprints.length-1} onClick={()=>reorder(s.id,1)}>↓</button></li>)}</ol></details>}
    {selected&&<ProgressCard tasks={tasks} sprint={selected}/>}
    {selected&&<div className="sprintdetail"><p>{tr("Sprint pace")} · {translateValue(sprintPace(selected.start,selected.end,members))}<br/><small>{tr("Pace compares the completed share with the share of calendar days elapsed.")}</small></p><strong>{selected.name}</strong> · {selected.start} – {selected.end}{selected.goal&&<p>{selected.goal}</p>}<small>{members.filter(t=>t.status==='Completed').length} / {members.length}{" "+tr("completed")+""}{!members.length?tr(' · Assign a task from its editor.'):''}</small></div>}
    <RoomyDialog ref={dialog} aria-labelledby="sprint-heading">{draft&&<form onSubmit={e=>{e.preventDefault();if(!draft.name.trim())return;save({...draft,name:draft.name.trim()});select(draft.id);dialog.current?.close()}}>
      <header><h2 id="sprint-heading">{translateValue(sprints.some(s=>s.id===draft.id)?'Edit sprint':'New sprint')}</h2><button type="button" aria-label={tr('Close')} onClick={()=>dialog.current?.close()}>×</button></header><DialogBody>
      <label>{tr("Name")}<input required pattern=".*[^ ].*" maxLength={80} value={draft.name} onChange={e=>setDraft({...draft,name:e.target.value})}/></label>
      <label>{tr("Goal (optional)")}<input maxLength={240} value={draft.goal} onChange={e=>setDraft({...draft,goal:e.target.value})}/></label>
      <div className="fields"><label>{tr("Start date")}<DateInput aria-label={tr("Start date")} required value={draft.start} onChange={e=>setDraft({...draft,start:e.target.value})}/></label>
      <label>{tr("End date")}<DateInput aria-label={tr("End date")} required min={draft.start} value={draft.end} onChange={e=>setDraft({...draft,end:e.target.value})}/></label></div>
      {sprints.some(s=>s.id===draft.id)&&<label><span><input type="checkbox" checked={draft.archived} onChange={e=>setDraft({...draft,archived:e.target.checked})}/>{" "+tr("Archived · keep assigned tasks")+""}</span></label>}
      </DialogBody><footer><button type="button" onClick={()=>dialog.current?.close()}>{tr("Cancel")}</button><button className="primary">{tr("Save sprint")}</button></footer>
    </form>}</RoomyDialog>
  </section>
}
