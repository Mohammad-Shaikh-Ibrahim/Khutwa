import test from 'node:test'
import assert from 'node:assert/strict'
import {progress} from '../src/features/insights/progress.ts'
import {decode,duplicateDraft,seed} from '../src/tasks.ts'
test('current board and sprint totals include active members only and handle zero tasks',()=>{
  const rows=seed().map((t,i)=>({...t,sprintId:i<4?'a':'b',archived:i===0}))
  assert.equal(progress(rows).total,6)
  assert.deepEqual(progress(rows,'a').counts.map(c=>c.count),[2,1,0])
  assert.equal(progress(rows,'b').completed,2)
  assert.equal(progress(rows,'b').percent,67)
  assert.equal(progress(rows,'empty').percent,0)
})
test('older tasks have no comment history, comments round trip without entering duplicates',()=>{
  const row=seed()[0],comment={id:'1',text:'<strong>Plain text</strong>',author:'QA',at:'2026-12-03T12:00:00Z'}
  assert.equal(decode(JSON.stringify([row]))[0].comments,undefined)
  const saved=decode(JSON.stringify([{...row,comments:[comment]}]))[0]
  assert.deepEqual(saved.comments,[comment])
  assert.equal(duplicateDraft(saved).comments,undefined)
  assert.throws(()=>decode(JSON.stringify([{...row,comments:[comment,comment]}])))
})
