import {stages,type Task} from '../../tasks.ts'
export function progress(tasks:Task[],sprintId?:string){
  const active=tasks.filter(t=>!t.archived&&(sprintId===undefined||t.sprintId===sprintId))
  const counts=stages.map(stage=>({stage,count:active.filter(t=>t.status===stage).length}))
  const completed=counts[2].count,total=active.length
  return {counts,completed,total,percent:total?Math.round(100*completed/total):0}
}
