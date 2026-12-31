'use client'
import {useEffect,useState} from 'react'
export default function Purchase({label,tier,offline}:{label:string,tier:string,offline:string}){
 const [ready,set]=useState(false)
 useEffect(()=>{fetch('/api/pay/status').then(r=>r.json()).then(s=>set(s.keysBound&&s.ready!==false&&s.mode!=='setup')).catch(()=>set(false))},[])
 return ready?<a className="ss-primary" data-checkout={tier} href={'/api/pay/checkout?tier='+tier}>{label}</a>:<span>{offline}</span>
}
