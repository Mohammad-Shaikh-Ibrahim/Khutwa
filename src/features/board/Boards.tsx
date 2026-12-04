import {tr,translateValue} from '../../shared/i18n/index'
import GlobalSearch,{type Jump} from '../../GlobalSearch'
import BoardBackup from '../../BoardBackup'
import {useEffect,useRef,useState,type ReactNode} from 'react'
export interface TableInfo {id:string;name:string}
export interface BoardInfo {id:string;name:string;archived:boolean;tables:TableInfo[]}
type Catalog={lastTables?:Record<string,string>;boards:BoardInfo[];board:string;table:string}
const key='khutwa.boards.v1'
const initial:Catalog={boards:[{id:'original',name:'My workspace',archived:false,tables:[{id:'main',name:'Tasks'}]}],board:'original',table:'main'}
function read():Catalog {
  const raw=localStorage.getItem(key)
  if(raw===null)return initial
  const value=JSON.parse(raw)
  if(!value.boards?.some((b:BoardInfo)=>b.id===value.board&&b.tables.some(t=>t.id===value.table)))throw Error('Invalid workspace selection')
  return value
}
export function Boards({children}:{children:(b:BoardInfo,t:TableInfo,controls:ReactNode,jump:Jump|null)=>ReactNode}) {
  const [jump,setJump]=useState<Jump|null>(null)
  const [loaded]=useState(()=>{try{return {value:read(),error:''}}catch{return {value:initial,error:'Board settings could not be read. Changes to board settings are disabled.'}}})
  const [data,setData]=useState(loaded.value),[error,setError]=useState(loaded.error)
  const board=data.boards.find(b=>b.id===data.board)!,table=board.tables.find(t=>t.id===data.table)!
  const dialog=useRef<HTMLDialogElement>(null)
  const [action,setAction]=useState(''),[name,setName]=useState('')
  useEffect(()=>{function sync(e:StorageEvent){if(e.key===key){try{setData(read())}catch{setError('Could not read changed board settings.')}}}window.addEventListener('storage',sync);return ()=>window.removeEventListener('storage',sync)},[])
  function persist(value:Catalog){if(loaded.error)return;try{localStorage.setItem(key,JSON.stringify(value));setData(value);setJump(null);setError('')}catch{setError('Could not save board settings.')}}
  function modify(b:BoardInfo,tableId=table.id){persist({...data,table:tableId,boards:data.boards.map(old=>old.id===b.id?b:old)})}
  function open(mode:string){setAction(mode);setName(mode==='Rename board'?board.name:mode==='Rename table'?table.name:'');dialog.current?.showModal()}
  function submit(){
    const title=name.trim();if(!title)return
    if(action==='New board'){const b={id:crypto.randomUUID(),name:title,archived:false,tables:[{id:'main',name:'Tasks'}]};persist({boards:[...data.boards,b],board:b.id,table:'main'})}
    if(action==='New table'){const t={id:crypto.randomUUID(),name:title};modify({...board,tables:[...board.tables,t]},t.id)}
    if(action==='Rename board')modify({...board,name:title})
    if(action==='Rename table')modify({...board,tables:board.tables.map(t=>t.id===table.id?{...t,name:title}:t)})
    dialog.current?.close()
  }
  const [expanded,setExpanded]=useState(false)
  const drawerTrigger=useRef<HTMLButtonElement>(null)
  const controls=<div className="workspace-rail" onKeyDown={e=>{if(e.key==='Escape'&&expanded&&!(e.target as HTMLElement).closest('dialog')){setExpanded(false);drawerTrigger.current?.focus()}}}>
    <button className="drawer-trigger" ref={drawerTrigger} aria-controls="workspace-navigation" aria-expanded={expanded} onClick={()=>setExpanded(!expanded)}>{tr("Workspace")} <span aria-hidden="true">{expanded?'−':'+'}</span></button>
    <section id="workspace-navigation" data-expanded={expanded} className="board-controls" aria-label={tr("Boards and tables")}><header className="rail-context"><img src={import.meta.env.BASE_URL+"khutwa-mark.svg"} width="36" height="36" alt=""/><div><small>{tr("Workspace")}</small><strong>{board.name}</strong></div></header><div className="board-index"><strong>{tr("Boards")}</strong>{data.boards.map(b=><button key={b.id} aria-current={board.id===b.id?'page':undefined} onClick={()=>{const remembered=data.lastTables?.[b.id];persist({...data,lastTables:{...data.lastTables,[board.id]:table.id},board:b.id,table:b.id===board.id?table.id:b.tables.find(t=>t.id===remembered)?.id??b.tables[0].id});setExpanded(false)}}>{b.name}{b.archived?tr(" (archived)"):""}</button>)}<button className="rail-add" aria-label={tr("New board")} title={tr("New board")} onClick={()=>open('New board')}>+</button></div>
    <div className="rail-table"><label>{tr("Table")}<select aria-label={tr("Select table")} value={table.id} onChange={e=>persist({...data,table:e.target.value})}>{board.tables.map(t=><option key={t.id} value={t.id}>{t.name}</option>)}</select></label>{!board.archived&&<button className="rail-add" title={tr("New table")} aria-label={tr("New table")} onClick={()=>open('New table')}>+</button>}</div>
    <div className="rail-links"><GlobalSearch boards={data.boards} jump={j=>{const latest=read();if(!latest.boards.some(b=>b.id===j.board&&!b.archived&&b.tables.some(t=>t.id===j.table)))return;persist({...latest,board:j.board,table:j.table});setJump(j)}}/><BoardBackup board={board} activate={b=>{const latest=read();const value={boards:[...latest.boards,b],board:b.id,table:b.tables[0].id};localStorage.setItem(key,JSON.stringify(value));setData(value)}}/><details><summary>{tr("Manage")}</summary><div><button onClick={()=>open('Rename board')}>{tr("Rename board")}</button><button onClick={()=>open('Rename table')}>{tr("Rename table")}</button><button onClick={()=>modify({...board,archived:!board.archived})}>{board.archived?tr('Restore board'):tr('Archive board')}</button></div></details></div>
    {error&&<p role="alert">{translateValue(error)}</p>}</section></div>
  return <>{children(board,table,controls,jump)}<dialog ref={dialog} aria-label={tr("Board settings")}><form onSubmit={e=>{e.preventDefault();submit()}}><h2>{translateValue(action)}</h2><label>{tr("Name")}<input required maxLength={80} value={name} onChange={e=>setName(e.target.value)}/></label><footer><button type="button" onClick={()=>dialog.current?.close()}>{tr("Cancel")}</button><button disabled={!name.trim()}>{tr("Save name")}</button></footer></form></dialog></>
}
