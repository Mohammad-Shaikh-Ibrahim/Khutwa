import {tr} from './shared/i18n/index'
import {useRef,useState,type ReactNode} from 'react'
import type {Task} from './tasks'
type Point={x:number;y:number}
type Props={tasks:Task[];visible:Task[];card:(t:Task)=>ReactNode;place:(id:string,p:Point)=>void}
const bounded=(x:number,y:number)=>({x:Math.max(0,Math.round(x)),y:Math.max(0,Math.round(y))})
export default function Canvas({tasks,visible,card,place}:Props){
  const start=useRef<{id:string;x:number;y:number;point:Point}|null>(null)
  const [preview,setPreview]=useState<(Point&{id:string})|null>(null)
  const [placing,setPlacing]=useState<{task:Task;point:Point}|null>(null)
  const dialog=useRef<HTMLDialogElement>(null)
  const clickedAfterDrag=useRef(false)
  const points=new Map(tasks.map((t,i)=>[t.id,t.position??{x:16+i%3*252,y:16+Math.floor(i/3)*230}]))
  const width=Math.max(760,...Array.from(points.values(),p=>p.x+252))
  const height=Math.max(460,...Array.from(points.values(),p=>p.y+230))
  return <><p className="boundary">{tr("Drag a Position handle, use its arrow keys, or open it to enter coordinates.")}</p>
    {!visible.length?<p className="empty">{tr("No tasks in this view.")}</p>:<div className="canvas-scroll" role="region" aria-label={tr("Task canvas")} tabIndex={0}><div className="plane" style={{width,height}}>
    {visible.map(t=>{const point=preview?.id===t.id?preview:points.get(t.id)!
      return <div className="canvas-node" key={t.id} style={{left:point.x,top:point.y,zIndex:preview?.id===t.id?2:undefined}}>
      {card(t)}<button className="position" aria-label={tr('Position')+' '+t.title}
        onPointerDown={e=>{if(e.button!==0)return;clickedAfterDrag.current=false;start.current={id:t.id,x:e.clientX,y:e.clientY,point};e.currentTarget.setPointerCapture(e.pointerId)}}
        onPointerMove={e=>{const s=start.current;if(s?.id!==t.id)return;const dx=e.clientX-s.x,dy=e.clientY-s.y;if(Math.abs(dx)+Math.abs(dy)>5)clickedAfterDrag.current=true;if(clickedAfterDrag.current)setPreview({id:t.id,...bounded(s.point.x+dx,s.point.y+dy)})}}
        onPointerUp={e=>{const s=start.current;if(s?.id===t.id&&clickedAfterDrag.current)place(t.id,bounded(s.point.x+e.clientX-s.x,s.point.y+e.clientY-s.y));start.current=null;setPreview(null)}}
        onPointerCancel={()=>{start.current=null;setPreview(null)}}
        onKeyDown={e=>{const delta:Record<string,Point>={ArrowLeft:{x:-16,y:0},ArrowRight:{x:16,y:0},ArrowUp:{x:0,y:-16},ArrowDown:{x:0,y:16}};const d=delta[e.key];if(d){e.preventDefault();place(t.id,bounded(point.x+d.x,point.y+d.y))}}}
        onClick={e=>{if(e.detail&&clickedAfterDrag.current){clickedAfterDrag.current=false;return}setPlacing({task:t,point});dialog.current?.showModal()}}>{tr("⠿ Position")}</button></div>})}
    </div></div>}
    <dialog ref={dialog} aria-label={tr("Card position")}>{placing&&<form key={placing.task.id+':'+placing.point.x+':'+placing.point.y} onSubmit={e=>{e.preventDefault();const f=new FormData(e.currentTarget);place(placing.task.id,{x:Number(f.get('x')),y:Number(f.get('y'))});dialog.current?.close()}}>
      <h2>{tr("Card position")}</h2><p>{placing.task.title}</p><div className="fields">{(['x','y'] as const).map(axis=><label key={axis}>{axis.toUpperCase()}{" "+tr("(px)")+""}<input type="number" min="0" max="100000" required name={axis} defaultValue={placing.point[axis]}/></label>)}</div>
      <footer><button type="button" onClick={()=>dialog.current?.close()}>{tr("Cancel")}</button><button>{tr("Set position")}</button></footer></form>}</dialog>
  </>
}
