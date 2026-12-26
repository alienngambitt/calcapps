(async()=>{
try{if(!(await(await fetch('api')).json()).ready)return}catch(e){return}
let token=store.get('token');
if(!token&&me){me=null;store.set('me',me)}
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const KIND={test:'Practice test',nc3:'3 crunchers',nc5:'5 crunchers',nc10:'10 crunchers'},PER={w:'This week',m:'This month',y:'This year',all:'All time'};
const val=(k,v)=>v==null?'none yet':k=='test'?v:clockText(Number(v));
async function api(a,body={}){const r=await fetch('api',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({a,token,...body})});const j=await r.json();if(!r.ok){if(j.error=='Please log in again.'){out();account($('#who'))}throw new Error(j.error)}return j}
const fail=e=>app.insertAdjacentHTML('beforeend',`<p role="alert">${esc(e.message)}</p>`);
function out(){token=null;me=null;store.set('token',token);store.set('me',me);label()}
const view=html=>{clearInterval(tick);S=null;app.innerHTML=`<div class="row"><button onclick="home()">Home</button></div>${html}`;scrollTo(0,0)};
const btn=(text,call,on)=>`<button class="${on?'go':''}" onclick="${call}">${text}</button>`;
const person=c=>btn(`${esc(c.first)} ${esc(c.last)} (@${esc(c.u)}), grade ${esc(c.grade)}`,`profile('${esc(c.u)}')`);
const baseHome=home,baseLog=log;
home=()=>{baseHome();app.insertAdjacentHTML('afterbegin',token?`<div class="row">${btn('Leaderboards','leaders()',1)}${btn('My profile','profile()')}${btn('Find students','find()')}</div>`:`<div class="row">${btn("Log in or sign up to join the leaderboards","account(this)",1)}</div>`)};
log=(what,result)=>{baseLog(what,result);if(!token)return;let kind,v;
if(what=='Practice test'){kind='test';v=Number(result.replace('score ',''))}
else{const m=result.match(/^(\d+):(\d+), (\d+)\/(\d+)/);if(!m||m[3]!=m[4])return;kind='nc'+m[4];v=60*m[1]+Number(m[2])}
api('score',{kind,v}).catch(e=>console.warn(e.message))};
window.leaders=async(k='test',p='w')=>{view(`<h2>Leaderboards</h2><div class="row">${Object.keys(KIND).map(x=>btn(KIND[x],`leaders('${x}','${p}')`,x==k)).join('')}</div><div class="row">${Object.keys(PER).map(x=>btn(PER[x],`leaders('${k}','${x}')`,x==p)).join('')}</div>`);
try{const d=await api('board',{kind:k,p});app.insertAdjacentHTML('beforeend',d.rows.length?d.rows.map((r,i)=>`<div class="row"><b>${i+1}.</b>${btn('@'+esc(r.u),`profile('${esc(r.u)}')`,r.u==d.me)}<span>Grade ${esc(r.grade)}</span><b style="margin-left:auto">${val(k,r.v)}</b></div>`).join(''):'<p class="mute">No scores yet.</p>')}catch(e){fail(e)}};
window.profile=async who=>{view('');try{const d=await api('profile',{who});
view(`<h1>${esc(d.first)} ${esc(d.last)}</h1><p>@${esc(d.u)}, grade ${esc(d.grade)}</p>
${d.mine?'':`<div class="row">${btn(d.following?'Unfollow':d.followsMe?'Follow back':'Follow',`follow('${esc(d.u)}',${!d.following})`,!d.following)}<span class="mute">${d.followsMe?'Follows you':''}</span></div>`}
<h2>Top scores</h2>${d.tops?Object.keys(KIND).map(k=>`<p>${KIND[k]}: <b>${val(k,d.tops[k])}</b></p>`).join(''):'<p class="mute">You can see top scores once you both follow each other.</p>'}
${d.mine?`<h2>Followers</h2><div class="row">${d.followers.map(person).join('')||'None yet.'}</div><h2>Following</h2><div class="row">${d.followed.map(person).join('')||'Nobody yet.'}</div><p><button onclick="removeMe(this)">Delete my account</button></p>`:''}`)}catch(e){fail(e)}};
window.follow=async(who,on)=>{try{await api('follow',{who,on});profile(who)}catch(e){fail(e)}};
window.removeMe=b=>arm(b,'Tap again to delete forever',async()=>{try{await api('delete');out();home()}catch(e){fail(e)}});
window.find=()=>{view(`<h2>Find students</h2><div class="row"><input id="fq" placeholder="Name or username" aria-label="Name or username"><button class="go" id="fb">Search</button></div><div class="row" id="res"></div>`);
const go=async()=>{try{const d=await api('find',{q:$('#fq').value});$('#res').innerHTML=d.people.map(person).join('')||'No students found.'}catch(e){fail(e)}};
$('#fb').onclick=go;$('#fq').onkeydown=e=>{if(e.key=='Enter')go()};go()};
account=b=>{if(S)return arm(b,'Quit test?',()=>{home();account(b)});
if(token){out();return home()}
view(`<div class="box"><h2 style="margin-top:0">Log in or sign up</h2><input id="u" placeholder="Username" aria-label="Username" autocomplete="username"><input id="pw" type="password" placeholder="Password" aria-label="Password"><div class="row"><button class="go" onclick="enter(false)">Log in</button></div><p class="mute">New here? Fill in these too.</p><input id="first" placeholder="First name" aria-label="First name"><input id="last" placeholder="Last name" aria-label="Last name"><input id="grade" type="number" min="9" max="12" placeholder="Grade (9-12)" aria-label="Grade level"><div class="row"><button onclick="enter(true)">Sign up</button></div><p id="msg" role="alert"></p><p class="mute">Signed-in students can see your name, username, grade and leaderboard scores.</p></div>`)};
enter=async isNew=>{const f=id=>$('#'+id).value;try{const d=await api(isNew?'signup':'login',{u:f('u'),pw:f('pw'),first:f('first'),last:f('last'),grade:f('grade')});
token=d.token;me=d.u;users[me]={data:users[me]?.data||{}};store.set('users',users);store.set('me',me);store.set('token',token);label();home()}catch(e){$('#msg').textContent=e.message}};
label();if(!S&&!$('#u'))home();
})();
