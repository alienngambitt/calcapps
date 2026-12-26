const K={};process.env.KV_REST_API_URL='x';process.env.KV_REST_API_TOKEN='y';
const S=k=>K[k]||=new Set(),Z=k=>K[k]||=new Map();
global.fetch=async(_,o)=>{const[c,k,...a]=JSON.parse(o.body);let r=null;
if(c=='GET')r=K[k]??null;if(c=='SET'){if(!(a.includes('NX')&&k in K)){K[k]=a[0];r='OK'}}
if(c=='INCR')r=K[k]=(K[k]||0)+1;if(c=='SADD')S(k).add(a[0]);if(c=='SREM')S(k).delete(a[0]);if(c=='SMEMBERS')r=[...S(k)];if(c=='SISMEMBER')r=+S(k).has(a[0]);
if(c=='MGET')r=[k,...a].map(x=>K[x]??null);if(c=='DEL')[k,...a].forEach(x=>delete K[x]);
if(c=='ZADD'){const[f,v,m]=a,o2=Z(k).get(m);if(o2===undefined||(f=='GT'?+v>o2:+v<o2))Z(k).set(m,+v)}
if(c=='ZREM')Z(k).delete(a[0]);if(c=='ZSCORE')r=Z(k).has(a[0])?String(Z(k).get(a[0])):null;
if(c=='ZRANGE'||c=='ZREVRANGE')r=[...Z(k)].sort((x,y)=>c=='ZRANGE'?x[1]-y[1]:y[1]-x[1]).flatMap(([m,v])=>[m,String(v)]);
return{json:async()=>({result:r})}};
const h=require('./api/index.js'),assert=require('assert');
const call=body=>new Promise(res=>h({method:'POST',body,headers:{}},{setHeader(){},status(s){return{json:j=>res({s,...j})}}}));
(async()=>{const mk=u=>call({a:'signup',u,pw:'password1',first:'Ann',last:'Lee',grade:10});
const a=(await mk('ann')).token,b=(await mk('bob')).token;assert(a&&b);assert((await mk('ann')).error);
await call({a:'score',token:b,kind:'test',v:100});await call({a:'score',token:b,kind:'test',v:90});await call({a:'score',token:b,kind:'nc3',v:20});
for(const p of['w','m','y','all'])assert.equal((await call({a:'board',token:a,kind:'test',p})).rows[0].v,100);
const prof=()=>call({a:'profile',token:a,who:'bob'});
assert(!(await prof()).tops);await call({a:'follow',token:a,who:'bob',on:true});assert(!(await prof()).tops);
await call({a:'follow',token:b,who:'ann',on:true});assert.equal((await prof()).tops.test,'100');
assert((await call({a:'board',kind:'test',p:'w'})).error);assert(!JSON.stringify(await prof()).includes('hash'));
await call({a:'delete',token:b});assert.equal((await call({a:'board',token:a,kind:'test',p:'w'})).rows.length,0);console.log('all tests pass')})();
