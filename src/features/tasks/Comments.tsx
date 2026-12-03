import {useState} from 'react'
import {tr} from '../../shared/i18n/index'
import Button from '../../shared/ui/Button'
export interface Comment {id:string;text:string;author:string;at:string}
export default function Comments({comments,post}:{comments:Comment[];post:(c:Comment)=>boolean}){
  const [text,setText]=useState('')
  function submit(){
    if(!text.trim())return
    let author='';try{author=localStorage.getItem('khutwa.display-name')?.trim()??''}catch{}
    if(post({id:crypto.randomUUID(),text:text.trim(),author,at:new Date().toISOString()}))setText('')
  }
  return <section className="ticket-comments"><h3>{tr('Comments')}</h3><small>{tr('Local comments stay in this browser and board backups.')}</small>
    {comments.length?<ol>{comments.map(c=><li key={c.id}><strong>{c.author||tr('Local user')}</strong> · <time dateTime={c.at}>{new Date(c.at).toLocaleString(document.documentElement.lang)}</time><p dir="auto">{c.text}</p></li>)}</ol>:<p>{tr('No comments yet')}</p>}
    <label>{tr('New comment')}<textarea maxLength={4000} value={text} onChange={e=>setText(e.target.value)}/></label>
    <Button disabled={!text.trim()} onClick={submit}>{tr('Add comment')}</Button></section>
}
