import type {Task} from './tasks'
export function csvCell(value:string){
  // Protect both obvious formulas and formulas disguised with leading whitespace.
  const safe=/^(?:[\t\r\n]|\s*[=+@-])/.test(value)?"'"+value:value
  return '"'+safe.replaceAll('"','""')+'"'
}
export function tableCsv(rows:Task[],sprintNames:Map<string,string>){
  const body=rows.map(t=>[t.title,t.status,t.priority,t.due,t.label,sprintNames.get(t.sprintId??'')??''])
  return '\ufeff'+[['Task','Status','Priority','Due date','Label','Sprint'],...body].map(row=>row.map(csvCell).join(',')).join('\r\n')+'\r\n'
}

export function importRows(text:string,sprints:{id:string;name:string}[]):Task[]{
  const source=text.replace(/^\ufeff/,'')
  if(source.length>1000000)throw Error('CSV is too large')
  const rows:string[][]=[]
  let row:string[]=[],cell='',quoted=false,closed=false
  function finish(){row.push(cell);cell='';closed=false}
  for(let i=0;i<source.length;i++){
    const ch=source[i]
    if(quoted){if(ch!=='"'){cell+=ch;continue}if(source[i+1]==='"'){cell+='"';i++;continue}quoted=false;closed=true;continue}
    if(ch===','){finish();continue}
    if(ch==='\n'||ch==='\r'){if(ch==='\r'&&source[i+1]==='\n')i++;finish();rows.push(row);row=[];continue}
    if(closed||ch==='"'&&cell)throw Error('Invalid CSV quoting')
    if(ch==='"')quoted=true;else cell+=ch
  }
  if(quoted)throw Error('Invalid CSV quoting')
  if(row.length||cell||closed){finish();rows.push(row)}
  if(JSON.stringify(rows.shift())!==JSON.stringify(['Task','Status','Priority','Due date','Label','Sprint']))throw Error('Use the exported CSV headers')
  if(!rows.length||rows.length>2000)throw Error('Import 1 to 2000 rows')
  return rows.map(cols=>{
    const [title,status,priority,due,label,sprint]=cols
    if(cols.length!==6||!title.trim()||title.length>180||label.length>48||!['Backlog','In progress','Completed'].includes(status)||!['High','Medium','Low'].includes(priority)||due&&(!/^\d{4}-\d\d-\d\d$/.test(due)||!Number.isFinite(Date.parse(due+'T12:00:00Z'))||new Date(due+'T12:00:00Z').toISOString().slice(0,10)!==due))throw Error('Invalid CSV row')
    const matches=sprints.filter(s=>s.name===sprint)
    if(sprint&&matches.length!==1)throw Error('Unknown or ambiguous sprint')
    return {id:crypto.randomUUID(),title,status:status as Task['status'],priority:priority as Task['priority'],due,label,sprintId:sprint?matches[0].id:undefined}
  })
}
