import {tr,translateValue} from '../../shared/i18n/index'
import { useRef, useState } from 'react'
import { stages, type Stage, type Task } from '../../tasks'

type Props = {reorder:boolean; task: Task; tasks: Task[]; move: (stage: Stage, before: string) => void}
export default function Move({task,tasks,move,reorder}: Props) {
  const dialog=useRef<HTMLDialogElement>(null)
  const start=useRef<{x:number;y:number}|null>(null)
  const dragged=useRef(false)
  const [stage,setStage]=useState(task.status)
  const [before,setBefore]=useState('')
  return <><button className="move" aria-label={tr('Move')+' '+task.title}
    onPointerDown={e=>{if(e.button!==0)return;start.current={x:e.clientX,y:e.clientY};dragged.current=false;e.currentTarget.setPointerCapture(e.pointerId)}}
    onPointerMove={e=>{
      if(!start.current)return
      if(Math.hypot(e.clientX-start.current.x,e.clientY-start.current.y)>6)dragged.current=true
      if(dragged.current){if(e.clientY>innerHeight-60)window.scrollBy(0,16);if(e.clientY<60)window.scrollBy(0,-16)}
    }}
    onPointerCancel={()=>{start.current=null;dragged.current=false}}
    onPointerUp={e=>{
      if(!start.current)return
      start.current=null
      if(!dragged.current)return
      const hit=document.elementFromPoint(e.clientX,e.clientY)
      const lane=hit?.closest<HTMLElement>('[data-stage]')
      const card=hit?.closest<HTMLElement>('[data-task]')
      if(lane)move(lane.dataset.stage as Stage,card?.dataset.task??'')
    }}
    onClick={e=>{if(dragged.current&&e.detail){dragged.current=false;return}setStage(task.status);setBefore('');dialog.current?.showModal()}}>{tr("⠿ Move")}</button>
    <dialog ref={dialog} aria-label={tr('Move')+' '+task.title}><form onSubmit={e=>{e.preventDefault();dialog.current?.close();move(stage,before)}}>
      <h2>{tr("Move task")}</h2><p>{task.title}</p>
      <label>{tr("Destination")}<select aria-label={tr("Destination")} value={stage} onChange={e=>{setStage(e.target.value as Stage);setBefore('')}}>{stages.map(s=><option key={s} value={s}>{translateValue(s)}</option>)}</select></label>
      {reorder&&<label>{tr("Position")}<select aria-label={tr("Position")} value={before} onChange={e=>setBefore(e.target.value)}><option value="">{tr("End of column")}</option>{tasks.filter(t=>t.id!==task.id&&t.status===stage).map(t=><option key={t.id} value={t.id}>{""+tr("Before")+" "}{t.title}</option>)}</select></label>}
      <footer><button type="button" onClick={()=>dialog.current?.close()}>{tr("Cancel")}</button><button className="primary">{tr("Move task")}</button></footer>
    </form></dialog></>
}
