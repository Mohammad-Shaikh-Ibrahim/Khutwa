import {useEffect,useRef,useState,type InputHTMLAttributes} from 'react'
import {tr,translateValue} from './shared/i18n/index'

type Props=Omit<InputHTMLAttributes<HTMLInputElement>,'type'|'value'|'defaultValue'> & {value?:string;defaultValue?:string}

export default function DateInput({value,defaultValue='',onChange,min,max,...props}:Props){
  const field=useRef<HTMLInputElement>(null)
  const [draft,setDraft]=useState(defaultValue)
  const iso=value??draft
  const date=iso?new Date(iso+'T12:00:00'):null
  const language=document.documentElement.lang
  const formatted=date&&Number.isFinite(date.getTime())?date.toLocaleDateString(language,{weekday:'short',day:'numeric',month:'long',year:'numeric',calendar:'gregory'}):''
  useEffect(()=>{field.current?.setCustomValidity('')},[min,max,value])
  return <span className="date-input"><input {...props} ref={field} type="date" lang={language} min={min} max={max}
    {...(value===undefined?{defaultValue}:{value})}
    onInput={e=>e.currentTarget.setCustomValidity('')}
    onChange={e=>{setDraft(e.currentTarget.value);onChange?.(e)}}
    onInvalid={e=>{
      const input=e.currentTarget, validity=input.validity
      if(validity.customError)return
      if(validity.rangeUnderflow)input.setCustomValidity(tr('Earliest allowed date')+' '+min)
      else if(validity.rangeOverflow)input.setCustomValidity(tr('Latest allowed date')+' '+max)
      else input.setCustomValidity(translateValue(validity.badInput?'Enter a complete date':'Choose a date'))
    }}/>
    {formatted&&<small aria-hidden="true">{formatted}</small>}
  </span>
}
