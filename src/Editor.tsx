import {useEffect,useRef,useState} from 'react'
import {canDepend,priorities, stages, type Task, type Priority, type Stage} from './tasks'
import type {Sprint} from "./Sprints"
import type {TableInfo} from "./Boards"
export default function Editor({tables,tableId,task,tasks,sprints,close,save,remove }:{tables:TableInfo[];tableId:string;task:Task;tasks:Task[];sprints:Sprint[];close:()=>void;save:(t:Task)=>void;remove:()=>void}) {
  const [items,setItems]=useState(task.checklist??[])
  const [draft,setDraft]=useState('')
  function addItem(){if(draft.trim()){setItems([...items,{id:crypto.randomUUID(),title:draft.trim(),done:false}]);setDraft('')}}
  const ref=useRef<HTMLDialogElement>(null)
  useEffect(()=>{const dialog=ref.current!;const opener=document.activeElement as HTMLElement|null;dialog.showModal();dialog.querySelector<HTMLInputElement>('input[name=title]')?.focus();return ()=>{dialog.close();opener?.focus()}},[])
  return <dialog ref={ref} onCancel={close} aria-labelledby="editor-title"><form onSubmit={e=>{
    e.preventDefault()
    const f=new FormData(e.currentTarget), title=String(f.get('title')).trim()
    if(!title){const input=e.currentTarget.elements.namedItem('title') as HTMLInputElement;input.setCustomValidity('Enter a task title.');input.reportValidity();return}
    const destination=String(f.get('table')??tableId)
    if(destination!==tableId&&(task.prerequisite||f.get('prerequisite')||tasks.some(t=>t.prerequisite===task.id))){const field=e.currentTarget.elements.namedItem('table') as HTMLSelectElement;field.setCustomValidity('Remove dependency links before moving this task.');field.reportValidity();field.setCustomValidity('');return}
    save({...task,repeat:(f.get('repeat')||undefined) as Task['repeat'],tableId:destination,prerequisite:String(f.get('prerequisite')??'')||undefined,sprintId:String(f.get("sprint")??"")||undefined,checklist:draft.trim()?[...items,{id:crypto.randomUUID(),title:draft.trim(),done:false}]:items,id:task.id||crypto.randomUUID(),title,status:f.get('status') as Stage,priority:f.get('priority') as Priority,due:String(f.get('due')),label:String(f.get('label')).trim()})
  }}>
    <header><h2 id="editor-title">{task.id?'Edit task':'New task'}</h2><button type="button" aria-label="Close editor" onClick={close}>×</button></header>
    <label>Task title<input required name="title" maxLength={180} defaultValue={task.title} onInput={e=>e.currentTarget.setCustomValidity('')}/></label>
    <div className="fields"><label>Status<select aria-label="Status" name="status" defaultValue={task.status}>{stages.map(s=><option key={s}>{s}</option>)}</select></label><label>Priority<select aria-label="Priority" name="priority" defaultValue={task.priority}>{priorities.map(s=><option key={s}>{s}</option>)}</select></label></div>
    {tables.length>1&&<label>Table<select aria-label="Task table" name="table" defaultValue={tableId}>{tables.map(t=><option key={t.id} value={t.id}>{t.name}</option>)}</select></label>}
    <label>Prerequisite<select name="prerequisite" aria-label="Prerequisite" defaultValue={task.prerequisite??''}><option value="">None</option>{tasks.filter(t=>canDepend(tasks,task.id,t.id)).map(t=><option key={t.id} value={t.id}>{t.title}</option>)}</select></label>
    <label>Sprint<select name="sprint" aria-label="Assign sprint" defaultValue={task.sprintId??''}><option value="">No sprint</option>{sprints.filter(s=>!s.archived||s.id===task.sprintId).map(s=><option key={s.id} value={s.id}>{s.name}{s.archived?' (archived)':''}</option>)}</select></label>
    <label>Repeat on completion<select name="repeat" aria-label="Repeat on completion" defaultValue={task.repeat??''}><option value="">Does not repeat</option><option>Daily</option><option>Weekly</option></select></label>
    <label>Due date<input type="date" name="due" defaultValue={task.due}/></label><label>Label<input name="label" maxLength={48} defaultValue={task.label}/></label>
    <fieldset><legend>Checklist</legend>{items.map(i=><div className="checkrow" key={i.id}><label><input type="checkbox" checked={i.done} onChange={e=>setItems(items.map(x=>x.id===i.id?{...x,done:e.target.checked}:x))}/>{i.title}</label><button type="button" aria-label={'Remove '+i.title} onClick={()=>setItems(items.filter(x=>x.id!==i.id))}>×</button></div>)}
    <div className="checkrow"><input aria-label="New checklist item" value={draft} onChange={e=>setDraft(e.target.value)} onKeyDown={e=>{if(e.key==='Enter'){e.preventDefault();addItem()}}}/><button type="button" onClick={addItem}>Add</button></div></fieldset>
    <footer>{task.id&&<button type="button" className="danger" onClick={remove}>Delete task</button>}<button type="button" onClick={close}>Cancel</button><button className="primary">Save task</button></footer>
  </form></dialog>
}
