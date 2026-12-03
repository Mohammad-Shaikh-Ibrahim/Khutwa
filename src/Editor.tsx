import {tr} from './locale'
import {useEffect,useRef,useState} from 'react'
import {canDepend,priorities, stages, type Task, type Priority, type Stage} from './tasks'
import type {Sprint} from "./Sprints"
import type {TableInfo} from "./Boards"
export default function Editor({duplicate,archive,tables,tableId,task,tasks,sprints,close,save,remove }:{duplicate:()=>void;archive:()=>void;tables:TableInfo[];tableId:string;task:Task;tasks:Task[];sprints:Sprint[];close:()=>void;save:(t:Task)=>void;remove:()=>void}) {
  const [items,setItems]=useState(task.checklist??[])
  const [draft,setDraft]=useState('')
  function addItem(){if(draft.trim()){setItems([...items,{id:crypto.randomUUID(),title:draft.trim(),done:false}]);setDraft('')}}
  const ref=useRef<HTMLDialogElement>(null)
  useEffect(()=>{const dialog=ref.current!;const opener=document.activeElement as HTMLElement|null;dialog.showModal();dialog.querySelector<HTMLInputElement>('input[name=title]')?.focus();return ()=>{dialog.close();opener?.focus()}},[])
  return <dialog ref={ref} onCancel={close} aria-labelledby="editor-title"><form onSubmit={e=>{
    e.preventDefault()
    const f=new FormData(e.currentTarget), title=String(f.get('title')).trim()
    if(!title){const input=e.currentTarget.elements.namedItem('title') as HTMLInputElement;input.setCustomValidity(tr('Enter a task title.'));input.reportValidity();return}
    const destination=String(f.get('table')??tableId)
    if(destination!==tableId&&(task.prerequisite||f.get('prerequisite')||tasks.some(t=>t.prerequisite===task.id))){const field=e.currentTarget.elements.namedItem('table') as HTMLSelectElement;field.setCustomValidity(tr('Remove dependency links before moving this task.'));field.reportValidity();field.setCustomValidity('');return}
    save({...task,starred:f.has('starred'),planDate:String(f.get('planDate')||'')||undefined,notes:String(f.get('notes')??'')||undefined,estimateMinutes:Number(f.get('estimate'))||undefined,repeat:(f.get('repeat')||undefined) as Task['repeat'],tableId:destination,prerequisite:String(f.get('prerequisite')??'')||undefined,sprintId:String(f.get("sprint")??"")||undefined,checklist:draft.trim()?[...items,{id:crypto.randomUUID(),title:draft.trim(),done:false}]:items,id:task.id||crypto.randomUUID(),title,status:f.get('status') as Stage,priority:f.get('priority') as Priority,due:String(f.get('due')),label:String(f.get('label')).trim()})
  }}>
    <header><h2 id="editor-title">{tr(task.id?'Edit task':'New task')}</h2><button type="button" aria-label={tr("Close editor")} onClick={close}>×</button></header>
    <label>{tr("Task title")}<input required name="title" maxLength={180} defaultValue={task.title} onInput={e=>e.currentTarget.setCustomValidity('')}/></label>
    <div className="fields"><label>{tr("Status")}<select aria-label={tr("Status")} name="status" defaultValue={task.status}>{stages.map(s=><option key={s} value={s}>{tr(s)}</option>)}</select></label><label>{tr("Priority")}<select aria-label={tr("Priority")} name="priority" defaultValue={task.priority}>{priorities.map(s=><option key={s} value={s}>{tr(s)}</option>)}</select></label></div>
    {tables.length>1&&<label>{tr("Table")}<select aria-label={tr("Task table")} name="table" defaultValue={tableId}>{tables.map(t=><option key={t.id} value={t.id}>{t.name}</option>)}</select></label>}
    <label>{tr("Prerequisite")}<select name="prerequisite" aria-label={tr("Prerequisite")} defaultValue={task.prerequisite??''}><option value="">{tr("None")}</option>{tasks.filter(t=>canDepend(tasks,task.id,t.id)).map(t=><option key={t.id} value={t.id}>{t.title}</option>)}</select></label>
    <label>{tr("Sprint")}<select name="sprint" aria-label={tr("Assign sprint")} defaultValue={task.sprintId??''}><option value="">{tr("No sprint")}</option>{sprints.filter(s=>!s.archived||s.id===task.sprintId).map(s=><option key={s.id} value={s.id}>{s.name}{s.archived?tr(' (archived)'):''}</option>)}</select></label>
    <label>{tr("Repeat on completion")}<select name="repeat" aria-label={tr("Repeat on completion")} defaultValue={task.repeat??''}><option value="">{tr("Does not repeat")}</option><option value="Daily">{tr("Daily")}</option><option value="Weekly">{tr("Weekly")}</option></select></label>
    <label>{tr("Due date")}<input type="date" name="due" defaultValue={task.due}/></label><label>{tr("Label")}<input name="label" maxLength={48} defaultValue={task.label}/></label>
    <label><span><input type="checkbox" name="starred" defaultChecked={task.starred}/>{tr("Star task")}</span></label>
    <label>{tr("My Day date")}<input type="date" name="planDate" defaultValue={task.planDate}/></label>
    <label>{tr('Notes')}<textarea name="notes" rows={3} maxLength={8000} defaultValue={task.notes}/></label>
    <label>{tr('Estimated minutes')}<input name="estimate" type="number" min="1" max="100000" step="1" defaultValue={task.estimateMinutes}/></label>
    <fieldset><legend>{tr("Checklist")}</legend>{items.map(i=><div className="checkrow" key={i.id}><label><input type="checkbox" checked={i.done} onChange={e=>setItems(items.map(x=>x.id===i.id?{...x,done:e.target.checked}:x))}/>{i.title}</label><button type="button" aria-label={tr('Remove')+' '+i.title} onClick={()=>setItems(items.filter(x=>x.id!==i.id))}>×</button></div>)}
    <div className="checkrow"><input aria-label={tr("New checklist item")} value={draft} onChange={e=>setDraft(e.target.value)} onKeyDown={e=>{if(e.key==='Enter'){e.preventDefault();addItem()}}}/><button type="button" onClick={addItem}>{tr("Add")}</button></div></fieldset>
    {task.id&&<details><summary>{tr("Task actions")}</summary><button type="button" onClick={duplicate}>{tr("Duplicate saved task")}</button><button type="button" disabled={!!task.prerequisite||tasks.some(t=>t.prerequisite===task.id)} onClick={archive}>{tr("Archive task")}</button>{(task.prerequisite||tasks.some(t=>t.prerequisite===task.id))&&<p>{tr("Remove dependency links before archiving.")}</p>}</details>}
    <footer>{task.id&&<button type="button" className="danger" onClick={remove}>{tr("Delete task")}</button>}<button type="button" onClick={close}>{tr("Cancel")}</button><button className="primary">{tr("Save task")}</button></footer>
  </form></dialog>
}
