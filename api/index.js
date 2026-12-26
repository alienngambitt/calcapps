const crypto=require('crypto');
const URL_=process.env.KV_REST_API_URL||process.env.UPSTASH_REDIS_REST_URL;
const KEY=process.env.KV_REST_API_TOKEN||process.env.UPSTASH_REDIS_REST_TOKEN;
async function db(...cmd){const r=await fetch(URL_,{method:'POST',headers:{Authorization:'Bearer '+KEY},body:JSON.stringify(cmd.map(String))});const j=await r.json();if(j.error)throw new Error(j.error);return j.result}
const KINDS=['test','nc3','nc5','nc10'],PER=['w','m','y','all'];
function period(p){const d=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Chicago'}).format(new Date());if(p=='m')return d.slice(0,7);if(p=='y')return d.slice(0,4);if(p=='all')return 'all';const t=new Date(d+'T00:00:00Z');t.setUTCDate(t.getUTCDate()-(t.getUTCDay()+6)%7);return 'w'+t.toISOString().slice(0,10)}
const board=(k,p)=>`lb:${k}:${period(p)}`;
const user=async u=>JSON.parse(await db('GET','user:'+u));
const hash=(pw,salt)=>crypto.scryptSync(pw,salt,32).toString('hex');
const card=x=>({u:x.u,first:x.first,last:x.last,grade:x.grade});
const cards=async list=>list.length?(await db('MGET',...list.map(u=>'user:'+u))).filter(Boolean).map(s=>card(JSON.parse(s))):[];
async function limit(key,max,secs){const c=await db('INCR',key);if(c==1)await db('EXPIRE',key,secs);if(c>max)throw 'Too many tries. Wait a while and try again.'}
async function session(u){const t=crypto.randomBytes(24).toString('hex');await db('SET','tok:'+t,u,'EX',2592000);return {token:t,u}}

async function run(b,ip){
const u=String(b.u||'').trim().toLowerCase(),pw=String(b.pw||'');
if(b.a=='signup'){
if(!/^[a-z0-9_]{3,20}$/.test(u))throw 'Username: 3 to 20 letters, numbers or _.';
if(pw.length<8||pw.length>100)throw 'Password: at least 8 characters.';
const first=String(b.first||'').trim(),last=String(b.last||'').trim(),grade=Number(b.grade),ok=/^[\p{L} .'\u2019-]{1,30}$/u;
if(!ok.test(first)||!ok.test(last))throw 'Enter your first and last name.';
if(![9,10,11,12].includes(grade))throw 'Choose a grade from 9 to 12.';
await limit('su:'+ip,200,3600);
const salt=crypto.randomBytes(16).toString('hex');
if(!await db('SET','user:'+u,JSON.stringify({u,first,last,grade,salt,hash:hash(pw,salt)}),'NX'))throw 'That username is taken.';
await db('SADD','users',u);return session(u)}
if(b.a=='login'){
await limit('try:'+u,15,900);const x=await user(u);
if(!x||hash(pw,x.salt)!==x.hash)throw 'Wrong username or password.';
return session(u)}
const me=b.token&&await db('GET','tok:'+String(b.token));
if(!me)throw 'Please log in again.';
if(b.a=='score'){
const k=String(b.kind),v=Number(b.v);
if(!KINDS.includes(k)||!Number.isInteger(v))throw 'Bad score.';
if(k=='test'?v<-140||v>350:v<2*Number(k.slice(2))||v>7200)throw 'Score out of range.';
for(const p of PER)await db('ZADD',board(k,p),k=='test'?'GT':'LT',v,me);
return {}}
if(b.a=='board'){
if(!KINDS.includes(b.kind)||!PER.includes(b.p))throw 'Bad request.';
const r=await db(b.kind=='test'?'ZREVRANGE':'ZRANGE',board(b.kind,b.p),0,24,'WITHSCORES'),names=r.filter((_,i)=>i%2==0),info=await cards(names);
return {me,rows:names.map((n,i)=>({u:n,grade:info.find(c=>c.u==n)?.grade,v:Number(r[2*i+1])}))}}
if(b.a=='find'){
const q=String(b.q||'').trim().toLowerCase(),all=await cards(await db('SMEMBERS','users'));
return {people:all.filter(c=>c.u!=me&&`${c.u} ${c.first} ${c.last}`.toLowerCase().includes(q)).slice(0,30)}}
const who=String(b.who||me).toLowerCase(),x=await user(who);
if(b.a=='delete'){
for(const k of KINDS)for(const p of PER)await db('ZREM',board(k,p),me);
for(const o of await db('SMEMBERS','fol:'+me))await db('SREM','fan:'+o,me);
for(const o of await db('SMEMBERS','fan:'+me))await db('SREM','fol:'+o,me);
await db('DEL','user:'+me,'fol:'+me,'fan:'+me,'tok:'+b.token);await db('SREM','users',me);return {}}
if(!x)throw 'No such student.';
if(b.a=='follow'){
if(who==me)throw 'You cannot follow yourself.';
await db(b.on?'SADD':'SREM','fol:'+me,who);await db(b.on?'SADD':'SREM','fan:'+who,me);return {}}
if(b.a=='profile'){
const mine=who==me,following=!!await db('SISMEMBER','fol:'+me,who),followsMe=!!await db('SISMEMBER','fol:'+who,me);
const out={...card(x),mine,following,followsMe};
if(mine||(following&&followsMe)){out.tops={};for(const k of KINDS)out.tops[k]=await db('ZSCORE',board(k,'all'),who)}
if(mine){out.followers=await cards(await db('SMEMBERS','fan:'+me));out.followed=await cards(await db('SMEMBERS','fol:'+me))}
return out}
throw 'Bad request.'}

module.exports=async(req,res)=>{res.setHeader('Cache-Control','no-store');
if(req.method!='POST')return res.status(200).json({ready:!!(URL_&&KEY)});
if(!URL_||!KEY)return res.status(503).json({error:'The database is not connected yet.'});
try{res.status(200).json(await run(req.body||{},String(req.headers['x-forwarded-for']||'').split(',')[0]))}
catch(e){if(typeof e!='string')console.error(e);res.status(400).json({error:typeof e=='string'?e:'Something went wrong. Try again.'})}};
