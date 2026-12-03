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
