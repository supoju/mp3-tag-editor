'use client'
import {useEffect,useState} from 'react'
import {allowMeasurement,privacySignal} from '../lib/shipsite-events'

import config from '../lib/site-config.json'
const {analyticsTags}=config as {analyticsTags?:{ga4?:string}}
const ga4=analyticsTags?.ga4
const preference='mp3.analytics.choice'
function stop(id?:string){
 const w=window as any
 allowMeasurement(false)
 delete w.__shipsiteEvents
 if(!id)return
 w['ga-disable-'+id]=true
 document.getElementById('analytics-loader')?.remove()
 w.dataLayer?.splice(0)
 delete w.gtag
 if(w.__mp3GaActive){
  delete w.__mp3GaActive
  void fetch('/api/privacy/withdraw',{method:'POST',headers:{'X-Withdraw':'analytics'},keepalive:true}).catch(()=>{})
 }
}
function start(id?:string){
 allowMeasurement(true)
 if(!id||process.env.NEXT_PUBLIC_BUILD_ENV!=='production'||!/^G-[A-Z0-9]+$/.test(id)||document.getElementById('analytics-loader'))return
 const w=window as any
 w.__mp3GaActive=true
 w['ga-disable-'+id]=false
 w.dataLayer ||= []
 w.gtag=function(){w.dataLayer.push(arguments)}
 w.gtag('js',new Date())
 w.gtag('config',id,{page_location:location.origin+location.pathname,allow_google_signals:false,allow_ad_personalization_signals:false,cookie_prefix:'mp3editor',cookie_domain:'none',cookie_expires:0})
 const script=document.createElement('script')
 script.id='analytics-loader'
 script.async=true
 script.src='https://www.googletagmanager.com/gtag/js?id='+id
 document.head.append(script)
}
export default function Measurement(){
 const [choice,setChoice]=useState('')
 function apply(value:string){
  if(privacySignal())value='blocked'
  if(value==='allow')start(ga4)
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
 {choice==='blocked'?'Analytics off by browser preference.':choice==='allow'?<>Analytics on. {button('Withdraw consent','decline')}</>:choice==='decline'?<>Analytics off. {button('Change analytics settings','')}</>:<><span>Allow optional session analytics to measure visits and editor actions? No files or tags are sent. <a href="/privacy/">Privacy</a></span>{button('Allow','allow')}{button('Decline','decline')}</>}
 </aside>
}
