import RoomyDialog,{DialogBody} from './shared/ui/RoomyDialog'
import {tr,translateValue} from './shared/i18n/index'
import {useEffect,useRef,useState} from 'react'
import {day,load,storageKey} from './tasks'
import type {BoardInfo} from './features/board/Boards'

export interface Jump {board:string;table:string;task:string;key:string}
interface Result {board:BoardInfo;table:string;tableName:string;id:string;title:string;label:string;today:boolean;notes?:string}
export default function GlobalSearch({boards,jump}:{boards:BoardInfo[];jump:(j:Jump)=>void}){
  const ref=useRef<HTMLDialogElement>(null),input=useRef<HTMLInputElement>(null)
  const [query,setQuery]=useState(''),[results,setResults]=useState<Result[]>([]),[warning,setWarning]=useState('')
  const [daily,setDaily]=useState(false)
  function show(today=false){
    setDaily(today)
    if(document.querySelector('dialog[open]'))return
    const found:Result[]=[];let unreadable=false
    for(const board of boards.filter(b=>!b.archived)){
      const data=load(board.id==='original'?storageKey:storageKey+'.'+board.id)
      if(data.error){unreadable=true;continue}
      const names=new Map(board.tables.map(t=>[t.id,t.name]))
      for(const task of data.tasks){const table=task.tableId??'main';if(!task.archived&&names.has(table))found.push({board,table,tableName:names.get(table)!,id:task.id,title:task.title,label:task.label,notes:task.notes,today:task.status!=="Completed"&&(task.planDate===day()||task.due===day())})}
    }
    setWarning(unreadable?'Some boards could not be read.':'');setResults(found);setQuery('');ref.current?.showModal();input.current?.focus()
  }
  useEffect(()=>{function key(e:KeyboardEvent){
    if(!(e.metaKey||e.ctrlKey)||e.shiftKey||e.altKey||e.key.toLowerCase()!=='k'||e.isComposing||document.querySelector('dialog[open]'))return
    if(e.target instanceof HTMLElement&&(e.target.isContentEditable||e.target.closest('input,textarea,select')))return
    e.preventDefault();show()
  }window.addEventListener('keydown',key);return ()=>window.removeEventListener('keydown',key)},[boards])
  const matches=daily?results.filter(r=>r.today):query.trim()?results.filter(r=>[r.title,r.label,r.notes,r.board.name,r.tableName].join(' ').toLowerCase().includes(query.trim().toLowerCase())):[]
  return <><button onClick={()=>show(true)}>{tr("My Day")}</button><button onClick={()=>show()} title={tr("Search active boards (Ctrl/⌘ K)")}>{tr("Find task")}</button><RoomyDialog ref={ref} aria-label={translateValue(daily?"My Day":"Find task")}><header><h2>{translateValue(daily?"My Day":"Find task")}</h2><button aria-label={tr("Close search")} onClick={()=>ref.current?.close()}>×</button></header><DialogBody>
    {!daily&&<label>{tr("Search active boards")}<input type="search" ref={input} value={query} onChange={e=>setQuery(e.target.value)} onKeyDown={e=>{if(e.key==='ArrowDown')ref.current?.querySelector<HTMLButtonElement>('.jump-result')?.focus()}}/></label>}
    <small role="status">{translateValue(warning)||(daily?translateValue(matches.length?"Open tasks planned or due today":"No open tasks planned or due today"):!query.trim()?tr('Search by task, label, board or table.'):matches.length+' '+tr('results'))}</small>
    {(daily?matches:matches.slice(0,50)).map(r=><button className="jump-result" key={r.board.id+':'+r.id} onClick={()=>{ref.current?.close();jump({board:r.board.id,table:r.table,task:r.id,key:crypto.randomUUID()})}}>{r.title}<small>{r.board.name} / {r.tableName}</small></button>)}
    {!daily&&matches.length>50&&<p>{tr("Showing the first 50. Refine your search.")}</p>}</DialogBody></RoomyDialog></>
}
