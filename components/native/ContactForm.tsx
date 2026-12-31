'use client'
import {useState} from 'react'
import type {UiStrings} from '../../lib/ui-strings'
export default function ContactForm({t}:{t:UiStrings}){
 const [status,set]=useState('')
 return <form className="ss-tool ss-stack" data-shipsite-contact onSubmit={async e=>{
 e.preventDefault();const form=e.currentTarget
 set(t.sending);try{const response=await fetch('/api/_site/contact',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(Object.fromEntries(new FormData(form)))})
 if(!response.ok||!(await response.json()).ok)throw Error();form.reset();set(t.sent)}catch{set(t.sendError)}
 }}><label className="ss-field">{t.email}<input type="email" required name="email" autoComplete="email"/></label><label className="ss-field">{t.subject}<input name="subject" required maxLength={160}/></label><label className="ss-field">{t.message}<textarea maxLength={4000} required name="message" rows={5}/></label><button className="ss-primary" type="submit" disabled={status===t.sending}>{t.send}</button><p role="status" data-shipsite-status>{status}</p></form>
}
