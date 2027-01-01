'use client'
import {useEffect} from 'react'
import siteConfig from '../lib/site-config.json'
import {mayReport} from '../lib/shipsite-events'

type Tags = {ga4?:string; clarity?:string; gtm?:string; cloudflare?:string; plausible?:{src:string;domain:string}}

// Mounted only in the explicitly allowed branch of Measurement.
export default function AnalyticsTags(){
 useEffect(()=>{
  if(process.env.NEXT_PUBLIC_BUILD_ENV!=='production'||!mayReport())return
  const tags:Tags|undefined=siteConfig.analyticsTags
  if(!tags)return
  // A loaded GA library does not mean its separate GTM container is present.
  const loaded=new Set(Array.from(document.scripts,script=>script.src))
  const {ga4,clarity,gtm,cloudflare,plausible}=tags
  const w=window as any
  function load(src:string, attributes:Record<string,string>={}){
   if(loaded.has(src))return
   loaded.add(src)
   const script=document.createElement('script')
   script.async=true
   script.src=src
   script.setAttribute('data-editor-analytics','')
   for(const [key,value] of Object.entries(attributes))script.setAttribute(key,value)
   document.head.appendChild(script)
  }
  const container='https://www.googletagmanager.com/gtm.js?id='+gtm
  if(gtm && !loaded.has(container)){
   w.dataLayer ||= []
   w.dataLayer.push({'gtm.start':Date.now(),event:'gtm.js'})
   load(container)
  }
  const google='https://www.googletagmanager.com/gtag/js?id='+ga4
  if(ga4 && !loaded.has(google)){
   w['ga-disable-'+ga4]=false
   w.dataLayer ||= []
   w.gtag=function(){w.dataLayer.push(arguments)}
   w.gtag('js',new Date())
   w.gtag('config',ga4,{page_location:location.origin+location.pathname,allow_google_signals:false,allow_ad_personalization_signals:false,cookie_prefix:'mp3editor',cookie_domain:'none',cookie_expires:0})
   load(google)
  }
  if(clarity){
   w.clarity ||= function(){(w.clarity.q ||= []).push(arguments)}
   load('https://www.clarity.ms/tag/'+clarity)
  }
  if(cloudflare)load('https://static.cloudflareinsights.com/beacon.min.js',{'data-cf-beacon':JSON.stringify({token:cloudflare})})
  if(plausible?.domain){
   try{
    if(new URL(plausible.src).protocol==='https:')load(plausible.src,{'data-domain':plausible.domain})
   }catch{/* An invalid optional source must not break the editor. */}
  }
 },[])
 return null
}
