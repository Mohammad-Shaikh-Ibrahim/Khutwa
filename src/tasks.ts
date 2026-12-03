import {readOperations,emptyOperations} from './features/activity/operations.ts'
export const stages = ['Backlog', 'In progress', 'Completed'] as const
export const priorities = ['High', 'Medium', 'Low'] as const
export type Stage = typeof stages[number]
export type Priority = typeof priorities[number]
export interface Item { id: string; title: string; done: boolean }
export interface Task { comments?:import('./features/tasks/Comments').Comment[]; start?:string; milestone?:boolean; workLog?:{id:string;date:string;minutes:number}[]; starred?:boolean; archived?:boolean; planDate?:string; notes?:string; estimateMinutes?:number; repeat?:'Daily'|'Weekly'; repeatIssued?:boolean; tableId?:string; prerequisite?:string; sprintId?: string; position?: {x:number;y:number}; checklist?: Item[]; id: string; title: string; status: Stage; priority: Priority; due: string; label: string }
export const storageKey = 'taskmanger.workspace.v1'
export function day(offset = 0, now = new Date()) {
  const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + offset)
  return [d.getFullYear(), String(d.getMonth()+1).padStart(2,'0'), String(d.getDate()).padStart(2,'0')].join('-')
}
export function metrics(tasks: Task[], now = new Date()) {
  const today = day(0, now), end = day(7, now)
  const open = tasks.filter(t => t.status !== 'Completed')
  const completed = tasks.length - open.length
  return { completed, overdue: open.filter(t => t.due && t.due < today).length, soon: open.filter(t => t.due >= today && t.due <= end).length, rate: tasks.length ? Math.round(100 * completed/tasks.length) : 0 }
}
export function seed(): Task[] {
  const rows: [string,Stage,Priority,number,string][] = [
    ['Draft the launch announcement','Backlog','Medium',4,'Editorial'],
    ['Review onboarding research','Backlog','High',1,'Research'],
    ['Outline the next planning session','Backlog','Low',7,'Operations'],
    ['Refine the mobile navigation','In progress','High',-1,'Design'],
    ['Check release accessibility','In progress','Medium',2,'Engineering'],
    ['Publish the component inventory','Completed','Medium',-2,'Design'],
    ['Map the onboarding journey','Completed','Low',-3,'Research']]
  return rows.map(([title,status,priority,offset,label],i)=>({id:'sample-'+i,title,status,priority,due:day(offset),label}))
}
export function decode(raw: string, legacy = false): Task[] {
  const rows: unknown = JSON.parse(raw)
  if (!Array.isArray(rows)) throw Error('Invalid workspace')
  return rows.map(row => {
    const t = legacy ? {id:row.id,title:row.text,status:row.completed?'Completed':'Backlog',priority:priorities.find(p=>p.toLowerCase()===row.priority)??'Medium',due:row.dueDate??'',label:row.category??''} : row
    if (!t || !['id','title','due','label'].every(k=>typeof t[k]==='string') || !stages.includes(t.status) || !priorities.includes(t.priority)) throw Error('Invalid task')
    if([t.starred,t.archived].some(v=>v!==undefined&&typeof v!=='boolean'))throw Error('Invalid task flags')
    if(t.planDate!==undefined&&(!/^\d{4}-\d{2}-\d{2}$/.test(t.planDate)||day(0,new Date(t.planDate+'T12:00:00'))!==t.planDate))throw Error('Invalid planner date')
    if(t.start!==undefined&&(!/^\d{4}-\d{2}-\d{2}$/.test(t.start)||day(0,new Date(t.start+'T12:00:00'))!==t.start||t.due&&t.start>t.due))throw Error('Invalid start date')
    if(t.milestone!==undefined&&(typeof t.milestone!=='boolean'||t.milestone&&!t.due))throw Error('Milestones need a due date')
    if(t.comments!==undefined&&(!Array.isArray(t.comments)||t.comments.some((c:{id:string;text:string;author:string;at:string})=>!c||typeof c.id!=='string'||!c.id||typeof c.text!=='string'||!c.text.trim()||c.text.length>4000||typeof c.author!=='string'||typeof c.at!=='string'||!Number.isFinite(Date.parse(c.at)))||new Set(t.comments.map((c:{id:string})=>c.id)).size!==t.comments.length))throw Error('Invalid task')
    if(t.workLog!==undefined&&(!Array.isArray(t.workLog)||new Set(t.workLog.map((x:{id:string})=>x?.id)).size!==t.workLog.length||t.workLog.some((x:{id:string;date:string;minutes:number})=>!x||typeof x.id!=='string'||!x.id||!/^\d{4}-\d{2}-\d{2}$/.test(x.date)||day(0,new Date(x.date+'T12:00:00'))!==x.date||!Number.isInteger(x.minutes)||x.minutes<1||x.minutes>1440)))throw Error('Invalid work log')
    if(t.notes!==undefined && (typeof t.notes!=='string'||t.notes.length>8000))throw Error('Invalid notes')
    if(t.estimateMinutes!==undefined && (!Number.isSafeInteger(t.estimateMinutes)||t.estimateMinutes<1||t.estimateMinutes>100000))throw Error('Invalid estimate')
    if(t.repeat!==undefined&&!['Daily','Weekly'].includes(t.repeat)||t.repeatIssued!==undefined&&typeof t.repeatIssued!=='boolean')throw Error('Invalid repeat rule')
    if (t.checklist !== undefined && (!Array.isArray(t.checklist) || !t.checklist.every((i: Item)=>i && typeof i.id==='string' && typeof i.title==='string' && typeof i.done==='boolean'))) throw Error('Invalid checklist')
    return t
  })
}
export function load(key=storageKey) {
  try {
    const saved=localStorage.getItem(key)
    if(saved!==null){
      const data=JSON.parse(saved)
      if(Array.isArray(data))return {tasks:decode(saved),operations:emptyOperations(),error:''}
      if(data?.version!==2)throw Error('Invalid workspace')
      return {tasks:decode(JSON.stringify(data.tasks)),operations:readOperations(data.operations),error:''}
    }
    if(key!==storageKey)return {operations:emptyOperations(),tasks:[] as Task[],error:''}
    const legacy=localStorage.getItem('tasks')
    return {operations:emptyOperations(),tasks:legacy===null?seed():decode(legacy,true),error:''}
  } catch { return {operations:emptyOperations(),tasks:[] as Task[],error:'Saved workspace could not be read. Changes are available in this tab only.'} }
}

export function moveTask(tasks: Task[], id: string, status: Stage, before = '') {
  const task = tasks.find(t=>t.id===id)
  if (!task || id===before) return tasks
  const result = tasks.filter(t=>t.id!==id)
  const index = result.findIndex(t=>t.id===before && t.status===status)
  result.splice(index<0 ? result.length : index, 0, {...task,status})
  return result
}

export function canDepend(tasks: Task[], id: string, prerequisite: string) {
  const byId = new Map(tasks.map(t => [t.id,t]))
  const seen = new Set([id])
  let next: string | undefined = prerequisite
  while (next) {
    if (seen.has(next) || !byId.has(next)) return false
    seen.add(next)
    next = byId.get(next)?.prerequisite
  }
  return true
}
export function blocker(tasks: Task[], task: Task) {
  return task.status === 'Completed' ? undefined : tasks.find(t => t.id === task.prerequisite && t.status !== 'Completed')
}
export interface Template {id:string; title:string; priority:Priority; label:string; steps:string[]}
export function snapshot(task:Task):Template {
  return {id:crypto.randomUUID(), title:task.title, priority:task.priority, label:task.label, steps:(task.checklist??[]).map(i=>i.title)}
}
export function templateDraft(template:Template):Task {
  return {id:'',title:template.title,priority:template.priority,label:template.label,status:'Backlog',due:'',
    checklist:template.steps.map(title=>({id:crypto.randomUUID(),title,done:false}))}
}
export function weekDates(anchor:Date) {
  const mondayOffset=(anchor.getDay()+6)%7
  return Array.from({length:7},(_,i)=>day(i-mondayOffset,anchor))
}

export function recurringTransitions(previous:Task[], next:Task[], now=new Date()):Task[]{
  const prior=new Map(previous.map(t=>[t.id,t])), additions:Task[]=[]
  const rows=next.map(t=>{
    const old=prior.get(t.id)
    if(!old||old.status==='Completed'||t.status!=='Completed'||!t.repeat||old.repeatIssued||t.repeatIssued)return t
    const base=t.due?new Date(t.due+'T12:00:00'):now
    additions.push({id:crypto.randomUUID(),title:t.title,label:t.label,priority:t.priority,status:'Backlog',tableId:t.tableId,
      due:day(t.repeat==='Daily'?1:7,base),repeat:t.repeat,checklist:t.checklist?.map(i=>({id:crypto.randomUUID(),title:i.title,done:false}))})
    return {...t,repeatIssued:true}
  })
  return [...rows,...additions]
}

export function duplicateDraft(t:Task):Task {
  return {id:'',title:t.title,label:t.label,status:'Backlog',priority:t.priority,due:'',notes:t.notes,estimateMinutes:t.estimateMinutes,
    checklist:t.checklist?.map(i=>({id:crypto.randomUUID(),title:i.title,done:false}))}
}
