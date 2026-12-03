import {useState} from 'react'
import {tr} from '../../shared/i18n/index'
import type {Activity as Entry} from './operations'
export default function Activity({activity}:{activity:Entry[]}){
  const [query,setQuery]=useState('')
  const rows=activity.filter(e=>(e.title+' '+tr(e.kind)).toLowerCase().includes(query.trim().toLowerCase()))
  return <details className="activity-feed"><summary>{tr('Task activity')}</summary><label>{tr('Search activity')}<input type="search" value={query} onChange={e=>setQuery(e.target.value)}/></label>
    {rows.length?<ol>{rows.map((e,i)=><li key={i}><time>{new Date(e.at).toLocaleString(document.documentElement.lang)}</time> · {tr(e.kind)} · {e.title}</li>)}</ol>:<p>{tr('No matching activity')}</p>}</details>
}
