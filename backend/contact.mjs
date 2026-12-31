export async function contact(req,{DB}){
 const error=(error,status=400)=>Response.json({ok:false,error},{status});
 if(req.method!=='POST'||!req.headers.get('content-type')?.includes('application/json'))return error('invalid_request');
 const bytes=await req.arrayBuffer();if(bytes.byteLength>20000)return error('payload_too_large',413);
 const data=await new Response(bytes).json().catch(()=>null);
 if(!data||Object.keys(data).length!==3||['email','subject','message'].some(k=>typeof data[k]!=='string'||!data[k].trim()))return error('invalid_request');
 const email=data.email.trim(),subject=data.subject.trim(),message=data.message.trim();
 if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)||email.length>254||subject.length>160||message.length>4000)return error('invalid_request');
 const id='msg_'+crypto.randomUUID().replaceAll('-','').slice(0,16),now=Date.now();
 const key=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(req.headers.get('cf-connecting-ip')||'local')))).join('-');
 try{
 const results=await DB.batch([
 DB.prepare('DELETE FROM contact_limits WHERE stamp<?').bind(now-86400000),
 DB.prepare('INSERT INTO contact_limits SELECT ?,?,? WHERE (SELECT count(*) FROM contact_limits WHERE visitor=?)<10 AND (SELECT count(*) FROM contact_limits WHERE visitor=? AND stamp>?)<3').bind(id,key,now,key,key,now-600000),
 DB.prepare('INSERT INTO shipsite_contact_messages SELECT id,?,?,? FROM contact_limits WHERE id=?').bind('/contact/',JSON.stringify({name:'',email,subject,message}),new Date(now).toISOString(),id)]);
 return results[2].meta.changes?Response.json({ok:true}):error('rate_limited',429)
 }catch{return error('unavailable',503)}
}
