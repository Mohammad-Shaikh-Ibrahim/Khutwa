import type {ComponentProps} from 'react'

export default function RoomyDialog({className='',...props}:ComponentProps<'dialog'>){
  return <dialog {...props} className={'roomy-dialog '+className}/>
}
export function DialogBody({className='',...props}:ComponentProps<'div'>){
  return <div {...props} className={'dialog-body '+className}/>
}
