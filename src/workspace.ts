import {decode, priorities, stages, type Task, type Template} from './tasks.ts'
import type {BoardInfo} from './features/board/Boards'
import type {Sprint} from './features/sprints/Sprints'

export interface Filter {starred?:boolean;query:string;priority:string;focus:string;sort:string;view:string;scope:string}
export interface Saved extends Filter {id:string;name:string;tableId:string}
export const defaults:Filter={query:'',priority:'All priorities',focus:'All dates',sort:'Manual',view:'Board',scope:''}
import {readOperations,type Operations} from './features/activity/operations.ts'
export interface Backup {operations?:Operations;format:'khutwa-board';version:1;board:BoardInfo;tasks:Task[];sprints:Sprint[];templates:Template[];views:Saved[]}
const id=(x:unknown)=>typeof x==='string'&&x.length>0
const text=(x:unknown)=>typeof x==='string'
function ids(items:{id:string}[]){if(!Array.isArray(items)||items.some(x=>!x||!id(x.id))||new Set(items.map(x=>x.id)).size!==items.length)throw Error('Missing or duplicate IDs');return new Set(items.map(x=>x.id))}
function date(s:string){return /^\d{4}-\d\d-\d\d$/.test(s)&&new Date(s+'T12:00:00Z').toISOString().slice(0,10)===s}
export function validate(raw:string):Backup{
  const b:Backup=JSON.parse(raw)
  if(b?.format!=='khutwa-board'||b.version!==1||!id(b.board?.id)||!id(b.board?.name)||typeof b.board.archived!=='boolean')throw Error('Unsupported board backup')
  const tables=ids(b.board.tables),sprints=ids(b.sprints)
  if(!tables.size||b.board.tables.some(t=>!id(t.name)))throw Error('Invalid table')
  ids(b.templates);ids(b.views);ids(b.tasks);decode(JSON.stringify(b.tasks))
  if(b.sprints.some(s=>!id(s.name)||!text(s.goal)||!date(s.start)||!date(s.end)||s.start>s.end||typeof s.archived!=='boolean'))throw Error('Invalid sprint')
  if(b.templates.some(t=>!id(t.title)||!priorities.includes(t.priority)||!text(t.label)||!Array.isArray(t.steps)||!t.steps.every(text)))throw Error('Invalid template')
  if(b.views.some(v=>v.starred!==undefined&&typeof v.starred!=='boolean'||!id(v.name)||!tables.has(v.tableId)||!text(v.query)||!['All priorities',...priorities].includes(v.priority)||!['All dates','Today','Overdue'].includes(v.focus)||!['Board','List','Table','Canvas','Calendar'].includes(v.view)||!['Manual','Priority','Title','Due date'].includes(v.sort)||!['','unassigned'].includes(v.scope)&&!sprints.has(v.scope)))throw Error('Invalid saved view')
  const byId=new Map(b.tasks.map(t=>[t.id,t])),checked=new Set<string>()
  for(const t of b.tasks){
    if(!tables.has(t.tableId??'main')||t.sprintId!==undefined&&!sprints.has(t.sprintId)||t.due&&!date(t.due)||!id(t.title))throw Error('Invalid task scope or date')
    if(t.position&&![t.position.x,t.position.y].every(n=>Number.isFinite(n)&&n>=0))throw Error('Invalid canvas coordinates')
    if(t.checklist)ids(t.checklist)
    let cursor:Task|undefined=t;const path=new Set<string>()
    while(cursor&&!checked.has(cursor.id)){
      if(path.has(cursor.id))throw Error('Dependency cycle')
      path.add(cursor.id)
      if(cursor.prerequisite===undefined)break
      cursor=byId.get(cursor.prerequisite)
      if(!cursor||cursor.archived||t.archived||(cursor.tableId??'main')!==(t.tableId??'main'))throw Error('Invalid prerequisite')
    }
    for(const k of path)checked.add(k)
  }
  readOperations(b.operations)
  return b
}
export type Patch={id:string;field:'priority'|'status';before:string;after:string}
export function batch(tasks:Task[],selected:Set<string>,value:string){
  const field=stages.some(s=>s===value)?'status':'priority'
  if(field==='priority'&&!priorities.some(p=>p===value))throw Error('Invalid bulk value')
  const patches:Patch[]=[]
  const rows=tasks.map(t=>{if(!selected.has(t.id)||t[field]===value)return t;patches.push({id:t.id,field,before:t[field],after:value});return {...t,[field]:value}})
  return {rows,patches}
}
export function revert(tasks:Task[],patches:Patch[]){
  const map=new Map(patches.map(p=>[p.id,p]))
  return tasks.map(t=>{const p=map.get(t.id);return p&&t[p.field]===p.after?{...t,[p.field]:p.before}:t})
}
