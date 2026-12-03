import RoomyDialog,{DialogBody} from '../../shared/ui/RoomyDialog'
import DateInput from '../../DateInput'
import {tr,translateValue} from '../../shared/i18n/index'
import {useEffect,useRef,useState} from 'react'
import {day,canDepend,priorities, stages, type Task, type Priority, type Stage} from '../../tasks'
import type {Sprint} from "../sprints/Sprints"
import type {TableInfo} from "../board/Boards"
import Comments,{type Comment} from './Comments'
export default function Editor({post,duplicate,archive,tables,tableId,task,tasks,sprints,close,save,remove }: {post:(c:Comment)=>boolean;duplicate:()=>void;archive:()=>void;tables:TableInfo[];tableId:string;task:Task;tasks:Task[];sprints:Sprint[];close:()=>void;save:(t:Task)=>void;remove:()=>void}) {
  const [items,setItems]=useState(task.checklist??[])
  const [draft,setDraft]=useState('')
  function addItem(){if(draft.trim()){setItems([...items,{id:crypto.randomUUID(),title:draft.trim(),done:false}]);setDraft('')}}
  const ref=useRef<HTMLDialogElement>(null)
  useEffect(()=>{const dialog=ref.current!;const opener=document.activeElement as HTMLElement|null;dialog.showModal();dialog.querySelector<HTMLTextAreaElement>('[name=title]')?.focus();return ()=>{dialog.close();opener?.focus()}},[])
  return <RoomyDialog ref={ref} onCancel={close} aria-labelledby="editor-title"><form onSubmit={e=>{
    e.preventDefault()
    const f=new FormData(e.currentTarget), title=String(f.get('title')).trim()
    if(!title){const input=e.currentTarget.elements.namedItem('title') as HTMLTextAreaElement;input.setCustomValidity(tr('Enter a task title.'));input.reportValidity();return}
    const destination=String(f.get('table')??tableId)
    if(destination!==tableId&&(task.prerequisite||f.get('prerequisite')||tasks.some(t=>t.prerequisite===task.id))){const field=e.currentTarget.elements.namedItem('table') as HTMLSelectElement;field.setCustomValidity(tr('Remove dependency links before moving this task.'));field.reportValidity();field.setCustomValidity('');return}
    const start=String(f.get('start')||''),due=String(f.get('due')||''),milestone=f.has('milestone')
    if(start&&due&&start>due||milestone&&!due){const field=e.currentTarget.elements.namedItem('due') as HTMLInputElement;field.setCustomValidity(translateValue(milestone&&!due?'Milestones need a due date':'Invalid start date'));field.reportValidity();field.setCustomValidity('');return}
    const minutes=Number(f.get('workMinutes')),date=String(f.get('workDate')||'')
    if(minutes&&!date){const field=e.currentTarget.elements.namedItem('workDate') as HTMLInputElement;field.focus();field.setCustomValidity(tr('Choose a work date'));field.reportValidity();field.setCustomValidity('');return}
    const workLog=minutes?[...(task.workLog??[]),{id:crypto.randomUUID(),date,minutes}]:task.workLog
    save({...task,start:start||undefined,milestone,workLog,starred:f.has('starred'),planDate:String(f.get('planDate')||'')||undefined,notes:String(f.get('notes')??'')||undefined,estimateMinutes:Number(f.get('estimate'))||undefined,repeat:(f.get('repeat')||undefined) as Task['repeat'],tableId:destination,prerequisite:String(f.get('prerequisite')??'')||undefined,sprintId:String(f.get("sprint")??"")||undefined,checklist:draft.trim()?[...items,{id:crypto.randomUUID(),title:draft.trim(),done:false}]:items,id:task.id||crypto.randomUUID(),title,status:f.get('status') as Stage,priority:f.get('priority') as Priority,due:String(f.get('due')),label:String(f.get('label')).trim()})
  }}>
    <header><h2 id="editor-title">{translateValue(task.id?'Edit task':'New task')}</h2><button type="button" aria-label={tr("Close editor")} onClick={close}>×</button></header>
    <DialogBody className="task-form-body"><label className="task-title-field">{tr("Task title")}<textarea rows={2} onKeyDown={e=>{if(e.key==="Enter"&&!e.nativeEvent.isComposing){e.preventDefault();e.currentTarget.form?.requestSubmit()}}} required name="title" maxLength={180} defaultValue={task.title} onInput={e=>e.currentTarget.setCustomValidity('')}/></label>
    {task.id&&<Comments comments={task.comments??[]} post={post}/>}
    <div className="fields"><label>{tr("Status")}<select aria-label={tr("Status")} name="status" defaultValue={task.status}>{stages.map(s=><option key={s} value={s}>{translateValue(s)}</option>)}</select></label><label>{tr("Priority")}<select aria-label={tr("Priority")} name="priority" defaultValue={task.priority}>{priorities.map(s=><option key={s} value={s}>{translateValue(s)}</option>)}</select></label></div>
    {tables.length>1&&<label>{tr("Table")}<select aria-label={tr("Task table")} name="table" defaultValue={tableId}>{tables.map(t=><option key={t.id} value={t.id}>{t.name}</option>)}</select></label>}
    <label>{tr("Prerequisite")}<select name="prerequisite" aria-label={tr("Prerequisite")} defaultValue={task.prerequisite??''}><option value="">{tr("None")}</option>{tasks.filter(t=>canDepend(tasks,task.id,t.id)).map(t=><option key={t.id} value={t.id}>{t.title}</option>)}</select></label>
    <label>{tr("Sprint")}<select name="sprint" aria-label={tr("Assign sprint")} defaultValue={task.sprintId??''}><option value="">{tr("No sprint")}</option>{sprints.filter(s=>!s.archived||s.id===task.sprintId).map(s=><option key={s.id} value={s.id}>{s.name}{s.archived?tr(' (archived)'):''}</option>)}</select></label>
    <label>{tr("Repeat on completion")}<select name="repeat" aria-label={tr("Repeat on completion")} defaultValue={task.repeat??''}><option value="">{tr("Does not repeat")}</option><option value="Daily">{tr("Daily")}</option><option value="Weekly">{tr("Weekly")}</option></select></label>
    <label>{tr("Start date")}<DateInput aria-label={tr("Start date")} name="start" defaultValue={task.start}/></label><label><span><input type="checkbox" name="milestone" defaultChecked={task.milestone}/>{tr("Milestone")}</span></label><label>{tr("Due date")}<DateInput aria-label={tr("Due date")} name="due" defaultValue={task.due}/></label><label>{tr("Label")}<input name="label" maxLength={48} defaultValue={task.label}/></label>
    <label><span><input type="checkbox" name="starred" defaultChecked={task.starred}/>{tr("Star task")}</span></label>
    <label>{tr("My Day date")}<DateInput aria-label={tr("My Day date")} name="planDate" defaultValue={task.planDate}/></label>
    <label>{tr('Notes')}<textarea name="notes" rows={3} maxLength={8000} defaultValue={task.notes}/></label>
    <label>{tr('Estimated minutes')}<input name="estimate" type="number" min="1" max="100000" step="1" defaultValue={task.estimateMinutes}/></label>
    <details className="work-log"><summary>{tr('Work log')} · {(task.workLog??[]).reduce((n,e)=>n+e.minutes,0)} {tr('minutes')}</summary>
      <ul>{task.workLog?.map(e=><li key={e.id}>{e.date} · {e.minutes} {tr('minutes')}</li>)}</ul>
      <label>{tr('Work date')}<DateInput aria-label={tr("Work date")} name="workDate" defaultValue={day()}/></label>
      <label>{tr('Add minutes on save')}<input name="workMinutes" type="number" min="1" max="1440" step="1"/></label></details>
    <fieldset><legend>{tr("Checklist")}</legend>{items.map(i=><div className="checkrow" key={i.id}><label><input type="checkbox" checked={i.done} onChange={e=>setItems(items.map(x=>x.id===i.id?{...x,done:e.target.checked}:x))}/>{i.title}</label><button type="button" aria-label={tr('Remove')+' '+i.title} onClick={()=>setItems(items.filter(x=>x.id!==i.id))}>×</button></div>)}
    <div className="checkrow"><input aria-label={tr("New checklist item")} value={draft} onChange={e=>setDraft(e.target.value)} onKeyDown={e=>{if(e.key==='Enter'){e.preventDefault();addItem()}}}/><button type="button" onClick={addItem}>{tr("Add")}</button></div></fieldset>
    {task.id&&<details><summary>{tr("Task actions")}</summary><button type="button" onClick={duplicate}>{tr("Duplicate saved task")}</button><button type="button" disabled={!!task.prerequisite||tasks.some(t=>t.prerequisite===task.id)} onClick={archive}>{tr("Archive task")}</button>{(task.prerequisite||tasks.some(t=>t.prerequisite===task.id))&&<p>{tr("Remove dependency links before archiving.")}</p>}</details>}

    </DialogBody><footer>{task.id&&<button type="button" className="danger" onClick={remove}>{tr("Delete task")}</button>}<button type="button" onClick={close}>{tr("Cancel")}</button><button className="primary">{tr("Save task")}</button></footer>
  </form></RoomyDialog>
}
