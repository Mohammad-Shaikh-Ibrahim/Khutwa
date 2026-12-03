import {createPortal} from 'react-dom'
import {useState} from 'react'
import {flushSync} from 'react-dom'
import type {Task} from '../../tasks'
import {tr} from '../../shared/i18n/index'
import Card from '../../shared/ui/Card'
import Button from '../../shared/ui/Button'
import {progress} from './progress'
export default function ProgressCard({tasks,sprint}:{tasks:Task[];sprint?:{id:string;name:string;start:string;end:string}}){
  const [printing,setPrinting]=useState(false)
  const {counts,total,completed,percent}=progress(tasks,sprint?.id)
  const summary=<><h3>{tr(sprint?'Sprint completion':'Status breakdown')}{sprint&&' · '+sprint.name}</h3>
    {sprint&&<p>{sprint.start} – {sprint.end}</p>}<p>{total?completed+' / '+total+' · '+percent+'% '+tr('completed'):tr('No active tasks')}</p>
    <ul>{counts.map(({stage,count})=><li key={stage}><span>{tr(stage)}</span><progress aria-label={tr(stage)} max={total||1} value={count}/><b>{count}</b></li>)}</ul></>
  function print(){flushSync(()=>setPrinting(true));try{window.print()}finally{setPrinting(false)}}
  return <Card className="progress-card">{summary}{sprint&&<Button onClick={print}>{tr('Print summary')}</Button>}{printing&&createPortal(<section className="print-summary">{summary}</section>,document.body)}</Card>
}
