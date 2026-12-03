import {day,type Task} from '../../tasks.ts'
export function sprintPace(start:string,end:string,tasks:Task[],today=day()){
  if(!tasks.length)return 'No assigned tasks'
  const done=tasks.filter(t=>t.status==='Completed').length
  if(done===tasks.length)return 'All assigned tasks completed'
  if(today>end)return 'Ended with open tasks'
  if(today<start)return 'Not started'
  const civil=(s:string)=>Date.parse(s+'T00:00:00Z')/86400000
  const elapsed=(civil(today)-civil(start))/(civil(end)-civil(start)+1)
  return done/tasks.length>=elapsed?'On pace for elapsed days':'Behind elapsed days'
}
