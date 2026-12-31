'use client'
import {track} from '../../lib/shipsite-events'
import {useState,useEffect,useRef} from 'react'
import {read,save,keys,type Tags} from '../../lib/mp3'
import type {UiStrings} from '../../lib/ui-strings'
export type Song={name:string,source:ReturnType<typeof read>}
export type Copy=ReturnType<typeof save>&{name:string,original:Tags,target:Tags,sample:boolean}
export function useURL(blob?:Blob){
 const [url,set]=useState('')
 useEffect(()=>{if(!blob){set('');return}const u=URL.createObjectURL(blob);set(u);return()=>URL.revokeObjectURL(u)},[blob]);return url
}
export function useEditor(t:UiStrings){
 const [songs,setSongs]=useState<Song[]>([]),[edits,setEdits]=useState<Partial<Tags>>({}),[picture,setPicture]=useState<Uint8Array>(),[results,setResults]=useState<Copy[]>([]),[busy,setBusy]=useState(''),[error,setError]=useState(''),[sample,setSample]=useState(false)
 const [loadingArt,setLoadingArt]=useState(false)
 const [current,setCurrent]=useState(false)
 const selection=useRef(0),artSelection=useRef(0)
 const saving=!!busy&&busy!==t.reading
 function change(){setCurrent(false);setError('')}
 function edit(k:keyof Tags,value:string){change();setEdits(prev=>({...prev,[k]:value}))}
 function replaceArt(value?:Uint8Array){artSelection.current++;setLoadingArt(false);change();setPicture(value)}
 const reset=()=>{replaceArt();setEdits({})}
 async function open(files?:File[]){
  if(saving||files?.length===0||(!files&&songs.length&&!sample))return
  const batch={sample:!files,count_band:(files?.length??1)===1?'single':'multiple'}
  track('task_start',batch)
  const id=++selection.current
  setBusy(t.reading);setError('')
  try{
   let list=files
   if(!list){try{const r=await fetch('/northbound.mp3');if(!r.ok)throw Error();list=[new File([await r.blob()],'northbound.mp3')]}catch{if(id===selection.current)setError(t.sampleError);return}}
   const next:Song[]=[]
   for(const f of list){if(!/\.mp3$/i.test(f.name))throw Error();next.push({name:f.name,source:read(new Uint8Array(await f.arrayBuffer()))})}
   if(id!==selection.current)return
   track('read_ready',batch)
   if(songs.length)reset()
   setSongs(next);setCurrent(false);setSample(!files)
   if(!files)setEdits(prev=>({title:'Northbound (Take 2)',artist:'Station Voice',...prev}))
  }catch{if(id===selection.current)setError(t.badFile)}finally{if(id===selection.current)setBusy('')}
 }
 async function image(file?:File){
  if(!file||saving)return
  const id=++artSelection.current
  setLoadingArt(true);setError('')
  try{const b=new Uint8Array(await file.arrayBuffer());if(!(b[0]===255&&b[1]===216||b[0]===137&&b[1]===80))throw Error();const bitmap=await createImageBitmap(file);bitmap.close();if(id===artSelection.current){setCurrent(false);setPicture(b)}}catch{if(id===artSelection.current)setError(t.badImage)}finally{if(id===artSelection.current)setLoadingArt(false)}
 }
 async function run(){
  if(busy||loadingArt)return
  if(!songs.length){setError(error||t.missing);return}
  track('changes_confirmed',{sample})
  setError('');const copies:Copy[]=[]
  try{for(const {name,source} of songs){setBusy(`${t.checking} ${copies.length+1}/${songs.length}`);await new Promise(r=>setTimeout(r,0));const target={...source.tags,...edits};copies.push({...await save(source,target,picture??source.cover),original:source.tags,target,name:name.replace(/\.mp3$/i,'-edited.mp3'),sample})}setResults(copies);setCurrent(true);track('task_complete',{sample})}catch{setError(t.failed)}finally{setBusy('')}
 }
 const state=error?'error':busy||loadingArt?'working':current?'success':songs.length?'ready':'idle'
 const mixed=(k:keyof Tags)=>songs.some(s=>s.source.tags[k]!==songs[0].source.tags[k])
 const values=Object.fromEntries(keys.map(k=>[k,edits[k]??(mixed(k)?'':songs[0]?.source.tags[k]??'')])) as Tags
 return {songs,values,edits,edit,picture,replaceArt,state,current,saving,results,busy:busy||(loadingArt?t.cover:''),error,sample,reset,open,image,run,mixed}
}
