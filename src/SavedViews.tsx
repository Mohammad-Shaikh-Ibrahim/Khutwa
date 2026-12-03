import {tr,translateValue} from './shared/i18n/index'
import {useRef,useState} from 'react'
import {defaults,type Filter,type Saved} from './workspace'
export default function SavedViews({storage,table,filter,apply}:{storage:string;table:string;filter:Filter;apply:(f:Filter)=>void}){
  const dialog=useRef<HTMLDialogElement>(null)
  const [rows,setRows]=useState<Saved[]>([]),[name,setName]=useState(''),[selected,choose]=useState(''),[error,setError]=useState('')
  function read():Saved[]{const all=JSON.parse(localStorage.getItem(storage)??'[]');if(!Array.isArray(all))throw Error();return all}
  function refresh(){const all=read();setRows(all.filter(v=>v.tableId===table))}
  function write(op:(a:Saved[])=>Saved[]){try{localStorage.setItem(storage,JSON.stringify(op(read())));refresh();setError('')}catch{setError('Could not save views.')}}
  return <><button onClick={()=>{try{refresh();setError('')}catch{setError('Could not read views.')};setName('');choose('');dialog.current?.showModal()}}>{tr("Saved views")}</button><dialog ref={dialog} aria-label={tr("Saved views")}><header><h2>{tr("Saved views")}</h2><button aria-label={tr("Close saved views")} onClick={()=>dialog.current?.close()}>×</button></header>
    <label>{tr("Saved configuration")}<select value={selected} onChange={e=>{choose(e.target.value);setName(rows.find(v=>v.id===e.target.value)?.name??'')}}><option value="">{tr("New from current filters")}</option>{rows.map(v=><option value={v.id} key={v.id}>{v.name}</option>)}</select></label>
    <label>{tr("View name")}<input maxLength={80} value={name} onChange={e=>setName(e.target.value)}/></label><div className="actions">
    <button disabled={!name.trim()} onClick={()=>{if(selected)write(a=>a.map(v=>v.id===selected?{...v,name:name.trim()}:v));else{const id=crypto.randomUUID();write(a=>[...a,{...filter,tableId:table,id,name:name.trim()}]);choose(id)}}}>{selected?tr('Rename view'):tr('Save view')}</button>
    {selected&&<><button className="primary" onClick={()=>{const v=rows.find(v=>v.id===selected);if(v)apply(v);dialog.current?.close()}}>{tr("Apply view")}</button><button onClick={()=>{write(a=>a.filter(v=>v.id!==selected));choose('');setName('')}}>{tr("Delete view")}</button></>}
    <button onClick={()=>{apply(defaults);dialog.current?.close()}}>{tr("Reset filters")}</button></div>{error&&<p role="alert">{translateValue(error)}</p>}</dialog></>
}
