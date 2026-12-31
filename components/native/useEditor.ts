'use client'
import {useState,useEffect} from 'react'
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
 const reset=()=>{setPicture(undefined);setEdits({});setError('')}
 async function open(files?:File[]){
  if(busy||files?.length===0||(!files&&songs.length&&!sample))return
  setBusy(t.reading);setError('')
  try{
   let list=files
   if(!list){const r=await fetch('/northbound.mp3');if(!r.ok)throw Error();list=[new File([await r.blob()],'northbound.mp3')]}
   const next:Song[]=[]
   for(const f of list){if(!/\.mp3$/i.test(f.name))throw Error();next.push({name:f.name,source:read(new Uint8Array(await f.arrayBuffer()))})}
   if(songs.length||!files)reset();setSongs(next);setResults([]);setSample(!files)
   if(!files)setEdits({title:'Northbound (Take 2)',artist:'Station Voice'})
  }catch{setError(files?t.badFile:t.sampleError)}finally{setBusy('')}
 }
 async function image(file?:File){
  if(!file||loadingArt)return
  setLoadingArt(true);setError('')
  try{const b=new Uint8Array(await file.arrayBuffer());if(!(b[0]===255&&b[1]===216||b[0]===137&&b[1]===80))throw Error();const bitmap=await createImageBitmap(file);bitmap.close();setPicture(b)}catch{setError(t.badImage)}finally{setLoadingArt(false)}
 }
 async function run(){
  if(busy||loadingArt)return
  if(!songs.length){setError(t.missing);return}
  setError('');const copies:Copy[]=[]
  try{for(const {name,source} of songs){if(songs.length>1){setBusy(`${t.checking} ${copies.length+1}/${songs.length}`);await new Promise(r=>setTimeout(r,0))}const target={...source.tags,...edits};copies.push({...save(source,target,picture??source.cover),original:source.tags,target,name:name.replace(/\.mp3$/i,'-edited.mp3'),sample})}setResults(copies)}catch{setError(t.failed)}finally{setBusy('')}
 }
 const mixed=(k:keyof Tags)=>songs.some(s=>s.source.tags[k]!==songs[0].source.tags[k])
 const values=Object.fromEntries(keys.map(k=>[k,edits[k]??(mixed(k)?'':songs[0]?.source.tags[k]??'')])) as Tags
 return {songs,values,edits,setEdits,picture,setPicture,results,busy:busy||(loadingArt?t.cover:''),error,sample,reset,open,image,run,mixed}
}
