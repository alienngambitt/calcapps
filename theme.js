(()=>{
const nav=document.createElement('nav');nav.id='side';nav.setAttribute('aria-label','Main');
const jump=n=>{home();document.querySelectorAll('#app h2')[n]?.scrollIntoView()};
const member=fn=>()=>store.get('token')?fn():account($('#who'));
for(const[label,go]of[['\u{1F3E0} Home',()=>home()],['\u{23F1} Practice test',()=>start()],['\u{26A1} Crunchers',()=>jump(1)],['\u{1F4DA} Study by type',()=>jump(2)],['\u{1F3C6} Leaderboards',member(()=>leaders())],['\u{1F464} My profile',member(()=>profile())],['\u{1F50D} Find students',member(()=>window.find())]]){
const b=document.createElement('button');b.textContent=label;b.onclick=()=>S?arm(b,'Quit test?',()=>{home();go()}):go();nav.append(b)}
document.body.append(nav);
const icons=['\u00b1','\u00bd','\u221a','e\u02e3','\u223f','\u270e','%','\u25b3','\u2b1a','\u25d1','\u2211'];
const tiles=()=>document.querySelectorAll('.cards button:not(.tile)').forEach(b=>{const m=b.getAttribute('onclick').match(/(drill|crunch)\((\d+)\)/);if(!m)return;const i=document.createElement('i');i.textContent=m[1]=='drill'?icons[m[2]]:m[2];b.prepend(i);b.classList.add('tile')});
new MutationObserver(tiles).observe(app,{childList:true});tiles();
})();
