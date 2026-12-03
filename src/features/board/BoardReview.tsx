import Activity from '../activity/Activity'
import ProgressCard from '../insights/ProgressCard'
import Button from '../../shared/ui/Button'
import {blocker,day,stages,type Stage,type Task} from '../../tasks'
import type {Operations} from '../activity/operations'
import {tr,translateValue} from '../../shared/i18n/index'
export default function BoardReview({tasks,operations,saveLimits}:{tasks:Task[];operations:Operations;saveLimits:(limits:Operations['limits'])=>void}){
  const active=tasks.filter(t=>!t.archived)
  const open=active.filter(t=>t.status!=='Completed')

  return <details className="board-review"><summary>{tr('Board insights')}</summary><p>{tr('All active tasks across this board')}</p>
    <ProgressCard tasks={tasks}/><dl>{[[tr('Tasks'),active.length],[tr('Blocked'),open.filter(t=>blocker(active,t)).length],[tr('Overdue'),open.filter(t=>t.due&&t.due<day()).length]].map(([k,v])=><div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
    <form key={JSON.stringify(operations.limits)} onSubmit={e=>{e.preventDefault();const form=new FormData(e.currentTarget),limits:Partial<Record<Stage,number>>={};for(const stage of stages){const n=Number(form.get(stage));if(n)limits[stage]=n}saveLimits(limits)}}>
      <fieldset><legend>{tr('Stage limits')}</legend>{stages.map(stage=>{const count=active.filter(t=>t.status===stage).length,limit=operations.limits[stage];return <label key={stage}>{translateValue(stage)} · {count}{limit?' / '+limit:''} {limit&&count>limit?tr('Above limit'):''}<input name={stage} aria-label={translateValue(stage)+' · '+tr('Stage limits')} type="number" min="1" max="9999" defaultValue={limit}/></label>})}<Button type="submit">{tr('Save limits')}</Button></fieldset></form>
    <Activity activity={operations.activity}/></details>
}
