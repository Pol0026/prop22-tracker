// Cloudflare Pages advanced mode, D1 binding MAIL. All credentials in POST bodies.
const json=(obj,status=200)=>Response.json(obj,{status,headers:{'cache-control':'no-store','x-content-type-options':'nosniff'}})
const sha=async x=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(x))),b=>b.toString(16).padStart(2,'0')).join('')
let ready
async function init(db){
 await db.batch([
 db.prepare('CREATE TABLE IF NOT EXISTS links73 (owner TEXT PRIMARY KEY, pub TEXT NOT NULL, code TEXT UNIQUE, untilMs INTEGER, sender TEXT UNIQUE)'),
 db.prepare('CREATE TABLE IF NOT EXISTS posts73 (owner TEXT, id TEXT, data TEXT, expiry INTEGER, PRIMARY KEY(owner,id))')]);await db.batch([
 db.prepare('CREATE INDEX IF NOT EXISTS expiry73 ON posts73(expiry)')])
}
export default {async fetch(req,env){
 const u=new URL(req.url)
 if(u.pathname!='/mail73')return env.ASSETS.fetch(req)
 const fail=(status=400)=>json({ok:false},status)
 if(req.method!=='POST'||req.headers.get('Origin')!==u.origin||req.headers.get('content-type')!=='application/json')return fail(403)
 if(!env.MAIL)return fail(503)
 const db=env.MAIL, q=(sql,...params)=>db.prepare(sql).bind(...params)
 try{
 const len=Number(req.headers.get('content-length'))
 if(!len||len>100000)return fail(413)
 const {action,key,code,pub,id,data}=await req.json()
 if(!/^[a-f0-9]{64}$/.test(key))return fail()
 const now=Date.now(), h=await sha(key)
 await (ready??=init(db).catch(e=>{ready=null;throw e}))
 await q('DELETE FROM posts73 WHERE expiry<=?',now).run()
 if(action==='pair'||action==='join'){
 if(!/^\d{12}$/.test(code))return fail()
 const c=await sha('pair:'+code)
 if(action==='pair'){
 if(!/^[A-Za-z0-9+/]{87}=$/.test(pub))return fail()
 await q('INSERT INTO links73(owner,pub,code,untilMs) VALUES(?,?,?,?) ON CONFLICT(owner) DO UPDATE SET code=excluded.code,untilMs=excluded.untilMs,sender=NULL WHERE pub=excluded.pub',h,pub,c,now+600000).run()
 return json({ok:true})
 }
 const row=await q('UPDATE links73 SET sender=?,code=NULL WHERE code=? AND untilMs>? RETURNING pub',h,c,now).first()
 return row?json({ok:true,pub:row.pub}):fail(403)
 }
 if(action==='send'){
 if(!/^[a-f0-9]{64}$/.test(id)||typeof data!=='string'||data.length>92000||!/^[a-zA-Z0-9+/=]+$/.test(data))return fail()
 const result=await q('INSERT OR IGNORE INTO posts73(owner,id,data,expiry) SELECT owner,?,?,? FROM links73 WHERE sender=?',id,data,now+86400000,h).run()
 if(result.meta.changes)return json({ok:true})
 const old=await q('SELECT data FROM posts73 JOIN links73 USING(owner) WHERE sender=? AND id=?',h,id).first()
 return old?json({ok:true,duplicate:true,finished:!old.data}):fail(403)
 }
 if(action==='off'){
 await db.batch([q('DELETE FROM links73 WHERE owner=?',h),q('DELETE FROM posts73 WHERE owner=?',h)])
 return json({ok:true})
 }
 if(action==='ack')await q("UPDATE posts73 SET data='' WHERE owner=? AND id=?",h,id).run()
 if(action==='pull'||action==='ack'){
 const link=await q('SELECT sender FROM links73 WHERE owner=?',h).first()
 if(!link)return fail(403)
 const item=await q("SELECT id,data,expiry FROM posts73 WHERE owner=? AND data!='' ORDER BY expiry,id LIMIT 1",h).first()
 return json({ok:true,paired:!!link.sender,item})
 }
 return fail()
 }catch(e){console.error(e);return fail(500)}
}}
