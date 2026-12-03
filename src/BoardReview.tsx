import {useState} from 'react'
import {blocker,day,stages,type Stage,type Task} from './tasks'
import type {Operations} from './operations'
import {tr} from './locale'
export default function BoardReview({tasks,operations,saveLimits}:{tasks:Task[];operations:Operations;saveLimits:(limits:Operations['limits'])=>void}){
  const [query,setQuery]=useState('')
  const active=tasks.filter(t=>!t.archived)
  const open=active.filter(t=>t.status!=='Completed')
  const rows=operations.activity.filter(e=>(e.title+' '+tr(e.kind)).toLowerCase().includes(query.trim().toLowerCase()))
  return <details className="board-review"><summary>{tr('Board insights')}</summary><p>{tr('All active tasks across this board')}</p>
    <dl>{[[tr('Tasks'),active.length],[tr('Blocked'),open.filter(t=>blocker(active,t)).length],[tr('Overdue'),open.filter(t=>t.due&&t.due<day()).length]].map(([k,v])=><div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
    <form key={JSON.stringify(operations.limits)} onSubmit={e=>{e.preventDefault();const form=new FormData(e.currentTarget),limits:Partial<Record<Stage,number>>={};for(const stage of stages){const n=Number(form.get(stage));if(n)limits[stage]=n}saveLimits(limits)}}>
      <fieldset><legend>{tr('Stage limits')}</legend>{stages.map(stage=>{const count=active.filter(t=>t.status===stage).length,limit=operations.limits[stage];return <label key={stage}>{tr(stage)} · {count}{limit?' / '+limit:''} {limit&&count>limit?tr('Above limit'):''}<input name={stage} aria-label={tr(stage)+' · '+tr('Stage limits')} type="number" min="1" max="9999" defaultValue={limit}/></label>})}<button>{tr('Save limits')}</button></fieldset></form>
    <details><summary>{tr('Task activity')}</summary><label>{tr('Search activity')}<input type="search" value={query} onChange={e=>setQuery(e.target.value)}/></label>
    {rows.length?<ol>{rows.map((e,i)=><li key={i}><time>{new Date(e.at).toLocaleString(document.documentElement.lang)}</time> · {tr(e.kind)} · {e.title}</li>)}</ol>:<p>{tr('No matching activity')}</p>}</details></details>
}
