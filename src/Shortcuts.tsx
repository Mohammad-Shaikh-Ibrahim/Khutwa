import {useEffect,useRef} from 'react'
import {tr,translateValue} from './shared/i18n/index'

export default function Shortcuts({create,enabled}:{create:()=>void;enabled:boolean}){
  const dialog=useRef<HTMLDialogElement>(null)
  useEffect(()=>{
    function key(event:KeyboardEvent){
      if(event.isComposing||event.repeat||event.ctrlKey||event.altKey||event.metaKey||document.querySelector('dialog[open]'))return
      if(event.target instanceof HTMLElement&&(event.target.isContentEditable||event.target.closest('input,textarea,select')))return
      if(event.key==='?'){event.preventDefault();dialog.current?.showModal()}
      if(!enabled)return
      if(event.key.toLowerCase()==='n'){event.preventDefault();create()}
      if(event.key==='/'){event.preventDefault();document.querySelector<HTMLInputElement>('.tools input[type=search]')?.focus()}
    }
    window.addEventListener('keydown',key)
    return ()=>window.removeEventListener('keydown',key)
  },[create,enabled])
  return <><button className="shortcut-trigger" title={tr("Keyboard shortcuts")} onClick={()=>dialog.current?.showModal()} aria-label={tr('Keyboard shortcuts')}>?</button><dialog ref={dialog} aria-label={tr('Keyboard shortcuts')}><h2>{tr('Keyboard shortcuts')}</h2>
  <dl>{[['N','New task'],['/','Search this table'],['Ctrl/⌘ K','Find task'],['?','Keyboard shortcuts']].map(([key,label])=><div key={key}><dt><kbd>{key}</kbd></dt><dd>{translateValue(label)}</dd></div>)}</dl>
  <button onClick={()=>dialog.current?.close()}>{tr('Close')}</button></dialog></>
}
