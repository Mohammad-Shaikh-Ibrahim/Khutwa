import type {ComponentProps} from 'react'
export default function Card({className='',...props}:ComponentProps<'div'>){
  return <div className={'workspace-card '+className} {...props}/>
}
