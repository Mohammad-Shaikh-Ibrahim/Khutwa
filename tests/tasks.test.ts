import test from 'node:test'
import assert from 'node:assert/strict'
import {decode,metrics,day,seed} from '../src/tasks.ts'
test('dashboard uses local dates and excludes finished work from deadlines',()=>{
 const now=new Date(2026,11,2,23)
 const rows=[-1,0,7,8].map(n=>({...seed()[0],due:day(n,now)}))
 rows.push({...rows[0],status:'Completed'})
 assert.deepEqual(metrics(rows,now),{completed:1,overdue:1,soon:2,rate:20})
 assert.equal(metrics([]).rate,0)
})
test('legacy completed tasks retain text, date, category and priority',()=>{
 const [task]=decode(JSON.stringify([{id:'1',text:'Plan',completed:true,dueDate:'2026-12-04',category:'UX',priority:'high'}]),true)
 assert.deepEqual(task,{id:'1',title:'Plan',status:'Completed',due:'2026-12-04',label:'UX',priority:'High'})
 assert.deepEqual(decode('[]'),[])
 assert.throws(()=>decode('[{}]'))
})
import {moveTask} from '../src/tasks.ts'
test('saved tasks without a checklist survive; board order and checklists round trip',()=>{
 const [a,b,c]=decode(JSON.stringify(seed()))
 a.checklist=[{id:'part',title:'Check links',done:true}]
 const moved=moveTask([a,b,c],c.id,'Backlog',a.id)
 assert.deepEqual(moved.map(t=>t.id),[c.id,a.id,b.id])
 const result=decode(JSON.stringify(moveTask(moved,a.id,'Completed')))
 assert.equal(result.at(-1)?.status,'Completed')
 assert.deepEqual(result.at(-1)?.checklist,a.checklist)
})
