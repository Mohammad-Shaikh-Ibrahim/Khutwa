import {useState} from 'react'
import {day,weekDates,type Task} from './tasks'
export default function Calendar({tasks,open,create}:{tasks:Task[];open:(t:Task)=>void;create:(due:string)=>void}) {
  const [anchor,setAnchor]=useState(()=>new Date())
  const dates=weekDates(anchor)
  const format=(iso:string,options:Intl.DateTimeFormatOptions)=>new Date(iso+'T12:00:00').toLocaleDateString(undefined,options)
  function step(n:number){setAnchor(new Date(anchor.getFullYear(),anchor.getMonth(),anchor.getDate()+n))}
  return <section aria-label="Due date calendar"><header className="weekhead"><h3>{format(dates[0],{month:'short',day:'numeric'})} – {format(dates[6],{month:'short',day:'numeric',year:'numeric'})}</h3>
    <div><button aria-label="Previous week" onClick={()=>step(-7)}>‹</button><button onClick={()=>setAnchor(new Date())}>Today</button><button aria-label="Next week" onClick={()=>step(7)}>›</button></div></header>
    <div className="week">{dates.map(date=>{const matches=tasks.filter(t=>t.due===date);return <section key={date} className="daycell" aria-label={date} aria-current={date===day()?'date':undefined}>
      <header><strong>{format(date,{weekday:'short',day:'numeric'})}</strong><button aria-label={'Create task on '+date} onClick={()=>create(date)}>+</button></header>
      {matches.map(t=><button key={t.id} className="calendar-task" onClick={()=>open(t)}>{t.title}<small>{t.status}</small></button>)}{!matches.length&&<small>No tasks due</small>}</section>})}</div></section>
}
