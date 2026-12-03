import DateInput from './DateInput'
import {tr,translateValue} from './shared/i18n/index'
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
  return new Date(iso+'T12:00:00').toLocaleDateString(document.documentElement.lang,options)
}
export default function Calendar({tasks,open,create,schedule,notice,dateFilter}:Props){
  const [anchor,setAnchor]=useState(()=>day())
  const [chosen,setChosen]=useState(''),[target,setTarget]=useState(()=>day())
  const [month,setMonth]=useState(false)
  const current=new Date(anchor+'T12:00:00')
  const first=new Date(current.getFullYear(),current.getMonth(),1,12)
  const days=new Date(current.getFullYear(),current.getMonth()+1,0).getDate()
  function navigate(step:number){go(month?day(0,new Date(current.getFullYear(),current.getMonth()+step,1,12)):day(step*7,current))}
  const selected=tasks.filter(t=>t.due===anchor||t.start===anchor)
  const dates=weekDates(new Date(anchor+'T12:00:00'))
  const undated=tasks.filter(t=>!t.due)
  const grouped=dates.map(date=>tasks.filter(t=>t.due===date||t.start===date))
  const count=tasks.filter(t=>dates.includes(t.due)).length
  function go(date:string){if(date){setAnchor(date);setTarget(date)}}
  return <section className="planner" aria-label={tr("Due date calendar")}>
    <div className="period-switch">{["Week","Month"].map(mode=><button key={mode} aria-pressed={month===(mode==="Month")} onClick={()=>setMonth(mode==="Month")}>{translateValue(mode)}</button>)}</div><header className="planner-head"><div><h3 aria-live="polite">{month?format(anchor,{month:'long',year:'numeric'}):format(dates[0],{month:'short',day:'numeric'})+' – '+format(dates[6],{month:'short',day:'numeric',year:'numeric'})}</h3>{!month&&<small>{count} {translateValue(count===1?'task':'tasks')}{" "+tr("due this week")+""}</small>}</div>
      <div className="week-nav"><button aria-label={translateValue(month?"Previous month":"Previous week")} onClick={()=>navigate(-1)}>{tr("‹ Previous")}</button><button onClick={()=>go(day())}>{tr("Today")}</button><button aria-label={translateValue(month?"Next month":"Next week")} onClick={()=>navigate(1)}>{tr("Next ›")}</button></div>
      <label>{tr("Jump to date")}<DateInput aria-label={tr("Jump to date")} value={anchor} onChange={e=>go(e.target.value)}/></label></header>
    {notice&&<p className="planner-note" role="status">{notice}</p>}
    {month?<div className="month-overview"><div className="month-days">
      {dates.map(date=><small key={date}>{format(date,{weekday:'short'})}</small>)}
      {Array.from({length:(first.getDay()+6)%7},(_,i)=><span aria-hidden="true" key={'pad'+i}/>)}
      {Array.from({length:days},(_,i)=>{const date=day(i,first),n=tasks.filter(t=>t.start===date||t.due===date).length;return <button key={date} data-date={date} aria-label={format(date,{dateStyle:'full'})+' · '+n+' '+tr('tasks')} aria-pressed={anchor===date} aria-current={date===day()?'date':undefined} onClick={()=>go(date)}>{format(date,{day:'numeric'})}{n>0&&<small>{n}</small>}</button>})}
      </div><section className="date-agenda"><h3>{format(anchor,{weekday:'long',month:'long',day:'numeric'})}</h3>
      {selected.map(t=><button className="calendar-task" key={t.id} onClick={()=>open(t)}>{t.title}<small>{translateValue(t.start===anchor?'Start date':'Due date')} · {translateValue(t.status)}</small></button>)}
      {!selected.length&&<p>{tr('No tasks on this date')}</p>}<button onClick={()=>create(anchor)}>{tr('New task')}</button></section></div>:<div className="week">{dates.map((date,i)=><section key={date} className="daycell" aria-label={date} aria-current={date===day()?'date':undefined}>
      <header><div className="day-title"><small>{format(date,{weekday:'short'})}</small><strong>{Number(date.slice(-2))}</strong>{date===day()&&<b>{tr("Today")}</b>}</div>
      <button aria-label={tr('Create task on')+' '+date} onClick={()=>create(date)}>+</button></header>
      <div className="events">{grouped[i].map(t=><button key={t.id} className="calendar-task" onClick={()=>open(t)}><strong>{t.title}</strong><small>{t.milestone?tr("Milestone")+" · ":""}{t.start===date?tr("Start date")+" · ":""}{translateValue(t.status)}</small></button>)}
      {!grouped[i].length&&<small className="free-day">{tr("No tasks due")}</small>}</div></section>)}</div>}
    <section className="schedule-panel"><div><h3>{tr("Schedule an undated task")}</h3><small>{dateFilter!=='All dates'?tr('Choose All dates in the deadline filter to see undated tasks.'):undated.length?tr('Choose a task and its due date.'):tr('No undated tasks match this table and its filters.')}</small></div>
    {undated.length>0&&<form onSubmit={e=>{e.preventDefault();const t=undated.find(t=>t.id===chosen);if(t&&target&&schedule(t,target)){setChosen('');go(target)}}}>
      <label>{tr("Undated task")}<select required value={chosen} onChange={e=>setChosen(e.target.value)}><option value="">{tr("Choose task")}</option>{undated.map(t=><option key={t.id} value={t.id}>{t.title}</option>)}</select></label>
      <label>{tr("Schedule date")}<DateInput aria-label={tr("Schedule date")} required value={target} onChange={e=>setTarget(e.target.value)}/></label><button className="primary" disabled={!undated.some(t=>t.id===chosen)}>{tr("Schedule task")}</button>
    </form>}</section></section>
}
