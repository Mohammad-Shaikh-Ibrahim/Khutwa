import {useState} from 'react'
import {day,weekDates,type Task} from './tasks'

interface Props {
  tasks:Task[]
  open:(task:Task)=>void
  create:(due:string)=>void
  schedule:(task:Task,due:string)=>boolean
  notice:string
  dateFilter:string
}
function format(iso:string, options:Intl.DateTimeFormatOptions){
  return new Date(iso+'T12:00:00').toLocaleDateString(undefined,options)
}
export default function Calendar({tasks,open,create,schedule,notice,dateFilter}:Props){
  const [anchor,setAnchor]=useState(()=>day())
  const [chosen,setChosen]=useState(''),[target,setTarget]=useState(()=>day())
  const dates=weekDates(new Date(anchor+'T12:00:00'))
  const undated=tasks.filter(t=>!t.due)
  const grouped=dates.map(date=>tasks.filter(t=>t.due===date))
  const count=grouped.reduce((n,rows)=>n+rows.length,0)
  function go(date:string){if(date){setAnchor(date);setTarget(date)}}
  return <section className="planner" aria-label="Due date calendar">
    <header className="planner-head"><div><h3 aria-live="polite">{format(dates[0],{month:'short',day:'numeric'})} – {format(dates[6],{month:'short',day:'numeric',year:'numeric'})}</h3><small>{count} {count===1?'task':'tasks'} due this week</small></div>
      <div className="week-nav"><button aria-label="Previous week" onClick={()=>go(day(-7,new Date(anchor+'T12:00:00')))}>‹ Previous</button><button onClick={()=>go(day())}>Today</button><button aria-label="Next week" onClick={()=>go(day(7,new Date(anchor+'T12:00:00')))}>Next ›</button></div>
      <label>Jump to date<input type="date" value={anchor} onChange={e=>go(e.target.value)}/></label></header>
    {notice&&<p className="planner-note" role="status">{notice}</p>}
    <div className="week">{dates.map((date,i)=><section key={date} className="daycell" aria-label={date} aria-current={date===day()?'date':undefined}>
      <header><div className="day-title"><small>{format(date,{weekday:'short'})}</small><strong>{Number(date.slice(-2))}</strong>{date===day()&&<b>Today</b>}</div>
      <button aria-label={'Create task on '+date} onClick={()=>create(date)}>+</button></header>
      <div className="events">{grouped[i].map(t=><button key={t.id} className="calendar-task" onClick={()=>open(t)}><strong>{t.title}</strong><small>{t.status}</small></button>)}
      {!grouped[i].length&&<small className="free-day">No tasks due</small>}</div></section>)}</div>
    <section className="schedule-panel"><div><h3>Schedule an undated task</h3><small>{dateFilter!=='All dates'?'Choose All dates in the deadline filter to see undated tasks.':undated.length?'Choose a task and its due date.':'No undated tasks match this table and its filters.'}</small></div>
    {undated.length>0&&<form onSubmit={e=>{e.preventDefault();const t=undated.find(t=>t.id===chosen);if(t&&target&&schedule(t,target)){setChosen('');go(target)}}}>
      <label>Undated task<select required value={chosen} onChange={e=>setChosen(e.target.value)}><option value="">Choose task</option>{undated.map(t=><option key={t.id} value={t.id}>{t.title}</option>)}</select></label>
      <label>Schedule date<input type="date" required value={target} onChange={e=>setTarget(e.target.value)}/></label><button className="primary" disabled={!undated.some(t=>t.id===chosen)}>Schedule task</button>
    </form>}</section></section>
}
