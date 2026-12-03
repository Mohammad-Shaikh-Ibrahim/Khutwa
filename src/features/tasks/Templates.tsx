import RoomyDialog,{DialogBody} from '../../shared/ui/RoomyDialog'
import {tr,translateValue} from '../../shared/i18n/index'
import {useRef,useState} from 'react'
import {snapshot,templateDraft,type Task,type Template} from '../../tasks'
function read(key:string):Template[]{
  const list=JSON.parse(localStorage.getItem(key)??'[]')
  if(!Array.isArray(list)||!list.every(t=>t&&typeof t.title==='string'&&Array.isArray(t.steps)))throw Error('Unreadable templates')
  return list
}
export default function Templates({tasks,create,storeKey:key}:{storeKey:string;tasks:Task[];create:(t:Task)=>void}){
  const dialog=useRef<HTMLDialogElement>(null)
  const [templates,setTemplates]=useState<Template[]>([])
  const [source,setSource]=useState('')
  const [error,setError]=useState('')
  function show(){try{setTemplates(read(key));setError('')}catch{setError('Could not read saved templates.')}setSource('');dialog.current?.showModal()}
  function update(fn:(list:Template[])=>Template[]){try{const next=fn(read(key));localStorage.setItem(key,JSON.stringify(next));setTemplates(next);setError('')}catch{setError('Templates could not be saved in this browser.')}}
  return <><button onClick={show}>{tr("Templates")}</button><RoomyDialog ref={dialog} aria-label={tr("Task templates")}><header><h2>{tr("Task templates")}</h2><button aria-label={tr("Close templates")} onClick={()=>dialog.current?.close()}>×</button></header><DialogBody>
    <label>{tr("Save an existing task")}<select aria-label={tr("Template source")} value={source} onChange={e=>setSource(e.target.value)}><option value="">{tr("Choose a task")}</option>{tasks.map(t=><option key={t.id} value={t.id}>{t.title}</option>)}</select></label>
    <button disabled={!source} onClick={()=>{const t=tasks.find(t=>t.id===source);if(t){update(list=>[...list,snapshot(t)]);setSource('')}}}>{tr("Save as template")}</button>
    {!templates.length&&<p className="empty">{tr("Choose a task above to save your first template.")}</p>}
    {templates.map(t=><div className="template-row" key={t.id}><strong>{t.title}</strong><div><button aria-label={tr('Use template')+' '+t.title} onClick={()=>{dialog.current?.close();create(templateDraft(t))}}>{tr("Use template")}</button><button aria-label={tr('Remove template')+' '+t.title} onClick={()=>update(list=>list.filter(i=>i.id!==t.id))}>{tr("Remove")}</button></div></div>)}
    {error&&<p role="alert">{translateValue(error)}</p>}</DialogBody></RoomyDialog></>
}
