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
import {blocker,canDepend,snapshot,templateDraft,weekDates} from '../src/tasks.ts'
test('prerequisites reject indirect cycles and resolve after completion',()=>{
 const [a,b,c]=seed();b.prerequisite=a.id;c.prerequisite=b.id;const rows=[a,b,c]
 assert.equal(canDepend(rows,a.id,c.id),false);assert.equal(canDepend(rows,a.id,a.id),false)
 assert.equal(blocker(rows,b)?.id,a.id);a.status='Completed';assert.equal(blocker(rows,b),undefined)
})
test('weekly dates cross years using local calendar dates',()=>{
 assert.deepEqual(weekDates(new Date(2027,0,1,23)).slice(-3),['2027-01-01','2027-01-02','2027-01-03'])
})
test('templates persist as independent snapshots and omit task-specific state',()=>{
 const task=seed()[0];task.checklist=[{id:'old',title:'Review',done:true}];task.prerequisite='parent';task.sprintId='s';task.status='Completed'
 const template=JSON.parse(JSON.stringify(snapshot(task)));const a=templateDraft(template),b=templateDraft(template)
 assert.equal(a.status,'Backlog');assert.equal(a.due,'');assert.equal(a.sprintId,undefined);assert.equal(a.prerequisite,undefined)
 assert.equal(a.checklist?.[0].done,false);assert.notEqual(a.checklist?.[0].id,b.checklist?.[0].id)
})
import {batch,revert,validate,defaults} from '../src/workspace.ts'
test('bulk only changes selected IDs and undo preserves subsequent edits',()=>{
 const rows=seed(),ids=new Set([rows[0].id,rows[1].id]),{rows:next,patches}=batch(rows,ids,'Completed')
 assert.equal(next[0].status,'Completed');assert.deepEqual(next.slice(2),rows.slice(2))
 next[1]={...next[1],status:'In progress'};assert.equal(revert(next,patches)[1].status,'In progress')
 assert.deepEqual(revert(next,patches)[0],rows[0])
})
test('board backup round trips legacy table IDs and rejects dangling links, cycles and unknown scopes',()=>{
 const rows=seed();rows[1].prerequisite=rows[0].id;rows[0].position={x:30,y:60}
 const board={format:'khutwa-board',version:1,board:{id:'original',name:'Home',archived:false,tables:[{id:'main',name:'Tasks'}]},tasks:rows,sprints:[],templates:[snapshot(rows[0])],views:[{...defaults,id:'v',name:'Review',tableId:'main'}]}
 const check=()=>validate(JSON.stringify(board))
 assert.deepEqual(check(),board);rows[0].prerequisite=rows[1].id;assert.throws(check);delete rows[0].prerequisite
 rows[1].prerequisite='missing';assert.throws(check);delete rows[1].prerequisite;rows[1].tableId='missing';assert.throws(check);delete rows[1].tableId
 rows[1].id=rows[0].id;assert.throws(check);assert.throws(()=>validate('{'))
})
import {csvCell,tableCsv} from '../src/csv.ts'
test('CSV quotes and neutralizes spreadsheet payloads and preserves Unicode',()=>{
 assert.equal(csvCell('  =1+2'),'"\'  =1+2"')
 assert.equal(csvCell('a,"b"\nج'),'"a,""b""\nج"')
 assert.equal(csvCell('\tx'),'"\'\tx"')
 assert.ok(tableCsv([],new Map()).startsWith('\ufeff"Task"'))
})
import {recurringTransitions} from '../src/tasks.ts'
test('completion creates one independent next occurrence across year boundary and undo/recompletion',()=>{
 const t:typeof rows[number]={...seed()[0],due:'2026-12-31',repeat:'Weekly',tableId:'t',sprintId:'s',prerequisite:'p',checklist:[{id:'c',title:'Review',done:true}]}
 const rows=seed();const done=recurringTransitions([t],[{...t,status:'Completed'}]);assert.equal(done.length,2)
 const next=done[1];assert.equal(next.due,'2027-01-07');assert.equal(next.status,'Backlog');assert.equal(next.tableId,'t');assert.equal(next.sprintId,undefined);assert.equal(next.prerequisite,undefined);assert.notEqual(next.id,t.id);assert.equal(next.checklist?.[0].done,false)
 const reopened=recurringTransitions(done,[{...done[0],status:'Backlog'},next])
 assert.equal(recurringTransitions(reopened,[{...reopened[0],status:'Completed'},next]).length,2)
 assert.equal(recurringTransitions([t],[{...t,due:'',repeat:'Daily',status:'Completed'}],new Date(2028,1,28))[1].due,'2028-02-29')
})

import {duplicateDraft} from '../src/tasks.ts'
test('duplicate starts an independent unsaved task without planning, history or links',()=>{
  const original={...seed()[0],starred:true,archived:true,planDate:'2026-12-03',prerequisite:'before',sprintId:'iteration',notes:'line one',estimateMinutes:20,checklist:[{id:'one',title:'Review',done:true}]}
  const copy=duplicateDraft(original)
  assert.equal(copy.id,'')
  assert.equal(copy.status,'Backlog')
  assert.equal(copy.notes,original.notes)
  assert.equal(copy.estimateMinutes,20)
  assert.equal(copy.checklist?.[0].done,false)
  assert.notEqual(copy.checklist?.[0].id,'one')
  for(const key of ['archived','starred','planDate','prerequisite','sprintId'])assert.ok(!(key in copy))
})
test('legacy and planner fields round trip with invalid flags and civil dates rejected',()=>{
  const original=seed()[0], planned={...original,starred:true,archived:false,planDate:'2028-02-29'}
  for(const task of [original,planned])assert.deepEqual(decode(JSON.stringify([task])),[task])
  for(const bad of [{starred:'yes'},{archived:1},{planDate:'2027-02-29'}])assert.throws(()=>decode(JSON.stringify([{...original,...bad}])))
})

import {recordChanges,emptyOperations,readOperations} from '../src/features/activity/operations.ts'
import {sprintPace} from '../src/features/sprints/pace.ts'
import {importRows} from '../src/csv.ts'
test('history captures deletions and preserves old board settings without synthetic activity',()=>{
 const [a,b]=seed()
 assert.deepEqual(readOperations(undefined),emptyOperations())
 assert.equal(recordChanges([a],[{...a,tableId:'main'}],emptyOperations()).activity.length,0)
 const ops=recordChanges([a,b],[{...a,archived:true}],emptyOperations())
 assert.deepEqual(ops.activity.map(e=>e.kind),['Archived','Deleted'])
 assert.throws(()=>readOperations({...ops,limits:{Backlog:0}}))
})
test('work dates and milestone deadlines survive storage and reject invalid ranges',()=>{
 const row={...seed()[0],due:'2028-03-01',start:'2028-02-29',milestone:true,workLog:[{id:'a',date:'2028-02-29',minutes:45}]}
 assert.deepEqual(decode(JSON.stringify([row])),[row])
 for(const change of [{due:''},{start:'2028-03-02'},{workLog:[{id:'a',date:'2027-02-29',minutes:1}]}])assert.throws(()=>decode(JSON.stringify([{...row,...change}])))
})
test('pace treats dates as civil days and handles empty and completed scopes',()=>{
 const rows=[{...seed()[0],status:'Backlog' as const}]
 assert.equal(sprintPace('2026-12-31','2027-01-02',rows,'2027-01-01'),'Behind elapsed days')
 assert.equal(sprintPace('2026-12-31','2027-01-02',[], '2027-01-03'),'No assigned tasks')
 assert.equal(sprintPace('2026-12-31','2027-01-02',rows,'2027-01-03'),'Ended with open tasks')
})
test('CSV import uses fresh IDs, supports quoted fields, rejects invalid or ambiguous input',()=>{
 const source=tableCsv([{...seed()[0],title:'Plan "A", B',due:'2028-02-29',sprintId:'s'}],new Map([['s','Sprint']]))
 const sprints=[{id:'s',name:'Sprint'}],first=importRows(source,sprints)[0]
 assert.equal(first.title,'Plan "A", B');assert.notEqual(first.id,importRows(source,sprints)[0].id)
 for(const bad of [source.replace('2028-02-29','2027-02-29'),source+'bad',source.replace('Task','Other')])assert.throws(()=>importRows(bad,sprints))
 assert.throws(()=>importRows(source,[...sprints,...sprints]))
})
