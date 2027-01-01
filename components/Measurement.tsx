'use client'
import {useEffect,useState} from 'react'
import {allowMeasurement,privacySignal} from '../lib/shipsite-events'

import config from '../lib/site-config.json'
const {analyticsTags}=config as {analyticsTags?:{ga4?:string}}
const ga4=analyticsTags?.ga4
const preference='mp3.analytics.choice'
import AnalyticsTags from './AnalyticsTags'

function stop(id?:string){
 const w=window as any
 allowMeasurement(false)
 delete w.__shipsiteEvents
 const active=document.querySelectorAll('script[data-editor-analytics]')
 if(id)w['ga-disable-'+id]=true
 if(active.length){
  try{w.clarity?.('stop')}catch{}
  active.forEach(script=>script.remove())
  w.dataLayer?.splice(0)
 }
 const measured=/^(?:mp3editor_+ga|_ga|_gid|_gat|_gcl|_clck|_clsk|_cltk|CLID)(?:_.*)?$/i
 try{
  for(const store of [localStorage,sessionStorage]){
   for(const key of Object.keys(store))if(measured.test(key))store.removeItem(key)
  }
  for(const pair of document.cookie.split(';')){
   const key=pair.trim().split('=')[0]
   if(!measured.test(key))continue
   const expire=key+'=; Max-Age=0; Path=/'
   document.cookie=expire
   const parts=location.hostname.split('.')
   while(parts.length>1){
    document.cookie=expire+'; Domain='+parts.join('.')
    parts.shift()
   }
  }
 }catch{/* Storage may be disabled. */}
 if(active.length){
  void fetch('/api/privacy/withdraw',{method:'POST',headers:{'X-Withdraw':'analytics'},keepalive:true}).catch(()=>{})
  // Removing script nodes cannot unload third-party listeners and timers.
  location.reload()
 }
}
export default function Measurement(){
 const [choice,setChoice]=useState('')
 function apply(value:string){
  if(privacySignal())value='blocked'
  if(value==='allow')allowMeasurement(true)
  else stop(ga4)
  setChoice(value)
 }
 useEffect(()=>{
  if(window.opener && (performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming)?.type==='navigate'){
   try{if(window.opener.sessionStorage.getItem('shipsite_sid')===sessionStorage.getItem('shipsite_sid'))sessionStorage.removeItem('shipsite_sid')}catch{}
  }
  function sync(){
   let saved=''
   try{saved=localStorage.getItem(preference)||''}catch{}
   apply(saved)
  }
  function changed(e:StorageEvent){if(!e.key||e.key===preference)sync()}
  sync()
  window.addEventListener('storage',changed)
  function restore(e:PageTransitionEvent){if(e.persisted)sync()}
  window.addEventListener('pageshow',restore)
  return ()=>{window.removeEventListener('storage',changed);window.removeEventListener('pageshow',restore)}
 },[])
 function choose(value:string){
  try{localStorage.setItem(preference,value)}catch{}
  apply(value)
 }
 const button=(label:string,value:string)=><button type="button" className="ss-secondary" onClick={()=>choose(value)}>{label}</button>
 return <aside aria-label="Analytics choices" className="ss-cluster">
 {choice==='blocked'?'Analytics off by browser preference.':choice==='allow'?<><AnalyticsTags/>Analytics on. Withdrawing reloads open editor tabs. Save edits first. {button('Withdraw consent','decline')}</>:choice==='decline'?<>Analytics off. {button('Change analytics settings','')}</>:<><span>Allow optional session analytics to measure visits and editor actions? No files or tags are sent. <a href="/privacy/">Privacy</a></span>{button('Allow','allow')}{button('Decline','decline')}</>}
 </aside>
}
