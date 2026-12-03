import type {Stage,Task} from '../../tasks'
export const events=['Created','Edited','Moved','Archived','Restored','Deleted'] as const
type EventName=typeof events[number]
export interface Activity {at:string;title:string;kind:EventName}
export interface Operations {activity:Activity[];limits:Partial<Record<Stage,number>>}
export function emptyOperations():Operations{return {activity:[],limits:{}}}
export function readOperations(value:unknown):Operations{
  if(value===undefined)return emptyOperations()
  const data=value as Operations
  if(!data||!Array.isArray(data.activity)||data.activity.length>200||!data.limits||typeof data.limits!=='object'||Array.isArray(data.limits))throw Error('Invalid board settings')
  if(data.activity.some(e=>!e||!events.includes(e.kind)||typeof e.title!=='string'||typeof e.at!=='string'||!Number.isFinite(Date.parse(e.at))))throw Error('Invalid board settings')
  for(const [stage,limit] of Object.entries(data.limits))if(!['Backlog','In progress','Completed'].includes(stage)||!Number.isInteger(limit)||limit<1||limit>9999)throw Error('Invalid board settings')
  return data
}
export function recordChanges(before:Task[],after:Task[],ops:Operations,at=new Date().toISOString()):Operations{
  const old=new Map(before.map(t=>[t.id,t])),current=new Set(after.map(t=>t.id)),added:Activity[]=[]
  for(const t of after){
    const prev=old.get(t.id)
    const kind=!prev?'Created':!!prev.archived!==!!t.archived?(t.archived?'Archived':'Restored'):prev.status!==t.status?'Moved':JSON.stringify({...prev,tableId:prev.tableId??'main'})!==JSON.stringify({...t,tableId:t.tableId??'main'})?'Edited':null
    if(kind)added.push({at,title:t.title,kind})
  }
  for(const t of before)if(!current.has(t.id))added.push({at,title:t.title,kind:'Deleted'})
  return {...ops,activity:[...added,...ops.activity].slice(0,200)}
}
