import {useState} from 'react'
import {tr,translateValue} from './shared/i18n/index'
export default function Profile({back}:{back:()=>void}){
  const [name,setName]=useState(()=>{try{return localStorage.getItem('khutwa.display-name')??''}catch{return ''}})
  const [message,setMessage]=useState('')
  return <section className="local-profile"><p>{tr('Local profile')}</p><h1>{tr('Profile')}</h1>
    <form onSubmit={e=>{e.preventDefault();try{localStorage.setItem('khutwa.display-name',name.trim());setName(name.trim());setMessage('Saved on this device')}catch{setMessage('Could not save board settings.')}}}>
    <label>{tr('Display name')}<input autoFocus maxLength={80} value={name} onChange={e=>{setName(e.target.value);setMessage('')}}/></label>
    <button className="primary">{tr('Save name')}</button></form><p role="status">{translateValue(message)}</p><button onClick={back}>{tr('Return to workspace')}</button></section>
}
