import {useEffect,useRef} from 'react'
import {priorities, stages, type Task, type Priority, type Stage} from './tasks'
export default function Editor({task,close,save,remove}:{task:Task;close:()=>void;save:(t:Task)=>void;remove:()=>void}) {
  const ref=useRef<HTMLDialogElement>(null)
  useEffect(()=>{const dialog=ref.current!;const opener=document.activeElement as HTMLElement|null;dialog.showModal();dialog.querySelector<HTMLInputElement>('input[name=title]')?.focus();return ()=>{dialog.close();opener?.focus()}},[])
  return <dialog ref={ref} onCancel={close} aria-labelledby="editor-title"><form onSubmit={e=>{
    e.preventDefault()
    const f=new FormData(e.currentTarget), title=String(f.get('title')).trim()
    if(!title){const input=e.currentTarget.elements.namedItem('title') as HTMLInputElement;input.setCustomValidity('Enter a task title.');input.reportValidity();return}
    save({...task,id:task.id||crypto.randomUUID(),title,status:f.get('status') as Stage,priority:f.get('priority') as Priority,due:String(f.get('due')),label:String(f.get('label')).trim()})
  }}>
    <header><h2 id="editor-title">{task.id?'Edit task':'New task'}</h2><button type="button" aria-label="Close editor" onClick={close}>×</button></header>
    <label>Task title<input required name="title" maxLength={180} defaultValue={task.title} onInput={e=>e.currentTarget.setCustomValidity('')}/></label>
    <div className="fields"><label>Status<select aria-label="Status" name="status" defaultValue={task.status}>{stages.map(s=><option key={s}>{s}</option>)}</select></label><label>Priority<select aria-label="Priority" name="priority" defaultValue={task.priority}>{priorities.map(s=><option key={s}>{s}</option>)}</select></label></div>
    <label>Due date<input type="date" name="due" defaultValue={task.due}/></label><label>Label<input name="label" maxLength={48} defaultValue={task.label}/></label>
    <footer>{task.id&&<button type="button" className="danger" onClick={remove}>Delete task</button>}<button type="button" onClick={close}>Cancel</button><button className="primary">Save task</button></footer>
  </form></dialog>
}
