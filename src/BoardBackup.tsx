import {useRef,useState} from 'react'
import {load,storageKey} from './tasks'
import {validate,type Backup} from './workspace'
import type {BoardInfo} from './Boards'
export const scoped=(key:string,id:string)=>id==='original'?key:key+'.'+id
export default function BoardBackup({board,activate}:{board:BoardInfo;activate:(b:BoardInfo)=>void}){
  const dialog=useRef<HTMLDialogElement>(null),[preview,setPreview]=useState<Backup|null>(null),[error,setError]=useState('')
  function exportBoard(){try{
    const tasks=load(scoped(storageKey,board.id));if(tasks.error)throw Error(tasks.error)
    const read=(key:string)=>JSON.parse(localStorage.getItem(scoped(key,board.id))??'[]')
    const json=JSON.stringify({format:'khutwa-board',version:1,board,tasks:tasks.tasks,sprints:read('khutwa.sprints.v1'),templates:read('khutwa.templates.v1'),views:read('khutwa.views.v1')},null,2)
    validate(json);const url=URL.createObjectURL(new Blob([json],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download=board.name+'-board.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);setError('')
  }catch{setError('Could not export a valid board backup.')}}
  function restore(){if(!preview)return;const id=crypto.randomUUID(),written:string[]=[]
    try{for(const [key,value] of [[storageKey,preview.tasks],['khutwa.sprints.v1',preview.sprints],['khutwa.templates.v1',preview.templates],['khutwa.views.v1',preview.views]] as const){const k=scoped(key,id);localStorage.setItem(k,JSON.stringify(value));written.push(k)}
      activate({...preview.board,id,name:preview.board.name+' (restored)'});dialog.current?.close()
    }catch{for(const k of written)localStorage.removeItem(k);setError('Restore failed. Your existing boards are intact.')}
  }
  return <><button onClick={()=>{setPreview(null);setError('');dialog.current?.showModal()}}>Board backup</button><dialog ref={dialog} aria-label="Board backup"><header><h2>Board backup</h2><button aria-label="Close backup" onClick={()=>dialog.current?.close()}>×</button></header><p>Download this board or restore a local file as a separate board.</p><button onClick={exportBoard}>Download JSON</button><label>Preview backup<input type="file" accept=".json,application/json" onClick={e=>{e.currentTarget.value='';setPreview(null)}} onChange={async e=>{const f=e.target.files?.[0];setPreview(null);if(!f)return;try{if(f.size>10_000_000)throw Error('File exceeds 10 MB');setPreview(validate(await f.text()));setError('')}catch(e){setError(e instanceof Error?e.message:'Invalid backup')}}}/></label>
    {preview&&<section><h3>{preview.board.name}</h3><p>{preview.board.tables.length} tables · {preview.tasks.length} tasks · {preview.sprints.length} sprints · {preview.templates.length} templates · {preview.views.length} saved views</p><button className="primary" onClick={restore}>Confirm restore as new board</button></section>}{error&&<p role="alert">{error}</p>}</dialog></>
}
