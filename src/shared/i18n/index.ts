import {en,ar,type Message} from './catalogs'
export function tr(key:Message){return (document.documentElement.lang==='ar'?ar:en)[key]}
export function translateValue(text:string){return Object.hasOwn(en,text)?tr(text as Message):text}
