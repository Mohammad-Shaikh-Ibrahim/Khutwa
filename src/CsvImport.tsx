import {useRef,useState} from 'react'
import {importRows} from './csv'
import type {Task} from './tasks'
import {tr,translateValue} from './shared/i18n/index'
export default function CsvImport({table,sprints,append}:{table:string;sprints:{id:string;name:string}[];append:(rows:Task[])=>boolean}){
  const [rows,setRows]=useState<Task[]>([]),[error,setError]=useState(''),request=useRef(0)
  return <details><summary>{tr('Import CSV')}</summary><label>{tr('Preview CSV file')}<input type="file" accept=".csv,text/csv" onChange={async e=>{
    const version=++request.current,file=e.target.files?.[0];setRows([]);setError('');if(!file)return
    try{if(file.size>1000000)throw Error('CSV is too large');const data=importRows(await file.text(),sprints);if(version===request.current)setRows(data)}catch(err){if(version===request.current)setError(err instanceof Error?err.message:'Invalid CSV row')}
  }}/></label>{error&&<p role="alert">{translateValue(error)}</p>}{rows.length>0&&<div><p>{tr('Append new tasks')} · {table} · {rows.length}</p><ul>{rows.slice(0,10).map(t=><li key={t.id}>{t.title} · {translateValue(t.status)}</li>)}</ul>
    <button onClick={()=>{if(append(rows))setRows([])}}>{tr('Confirm import')}</button><button onClick={()=>setRows([])}>{tr('Cancel')}</button></div>}</details>
}
