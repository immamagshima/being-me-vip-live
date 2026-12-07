const KEY='keren-circle-transformation-v1',VIEW_KEY=KEY+'-host-reading';
const channel=('BroadcastChannel'in window)?new BroadcastChannel(KEY):null;
let state={i:0,step:0,extensions:false},reading={};
try{state={...state,...JSON.parse(localStorage.getItem(KEY)||'{}')};reading=JSON.parse(localStorage.getItem(VIEW_KEY)||'{}')}catch{}
let projection=null,renderedSlide=-1;
const esc=t=>String(t||'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const paragraphs=t=>esc(t).split('\n\n').map(p=>`<p>${p.replace(/\*\*(.*?)\*\*/g,'<strong>$1</strong>')}</p>`).join('');
function items(){return SLIDES.map((s,i)=>({...s,absolute:i})).filter(s=>state.extensions||!s.ext)}
function normalize(){state.i=Math.max(0,Math.min(Number(state.i)||0,SLIDES.length-1));if(!state.extensions&&SLIDES[state.i].ext)state.i=Math.max(0,state.i-1);state.step=Math.max(0,Math.min(Number(state.step)||0,SLIDES[state.i].steps))}
function remember(){if(renderedSlide<0)return;reading[renderedSlide]={open:[...document.querySelectorAll('#host-material details[open]')].map(d=>d.dataset.panel),scroll:window.scrollY};try{localStorage.setItem(VIEW_KEY,JSON.stringify(reading))}catch{}}
function panel(id,title,body,open=[]){return `<details class="guide-panel" data-panel="${id}" ${open.includes(id)?'open':''}><summary>${title}</summary><div class="panel-body">${body}</div></details>`}
function renderMaterial(d){const g=HOST_GUIDES[d.model],v=reading[state.i],open=v?.open||['short','model'];const chapter=d.ext?HOST_EXTENSIONS[d.model]:HOST_CHAPTERS[String(d.ch)];
let h=panel('short','במבט אחד: מה מלמדים כאן',`<p class="quick-explanation">${esc(g.short)}</p>`,open);
h+=panel('model','איך להסביר את התרשים, פעימה אחר פעימה',paragraphs(g.explain)+`<p class="beats-intro">מלל מוצע להסבר. הפעימה הנוכחית מסומנת:</p><ol class="beat-list">${g.beats.map((b,i)=>`<li data-beat="${i+1}"><span class="beat-number">${i+1}</span><p>${esc(b)}</p></li>`).join('')}</ol>`,open);
h+=panel('example','דוגמה מוכנה להמחשה',paragraphs(g.example),open);
h+=panel('key','המשפט שכדאי להנחית',`<blockquote>${esc(g.key)}</blockquote>`,open);
h+=panel('slide-script','המלל המאושר למסך הזה',`<div id="script">${paragraphs(d.notes)}</div>`,open);
h+=panel('chapter-script',d.ext?'כל המלל המלא של ההעמקה':'כל המלל המלא של הנושא',`<div class="chapter-script">${paragraphs(chapter)}</div>`,open);
h+=panel('bridge','איך ממשיכים מכאן',paragraphs(g.bridge),open);
document.getElementById('host-material').innerHTML=h;document.querySelectorAll('#host-material details').forEach(el=>el.addEventListener('toggle',()=>{remember();updateExpandButton()}));renderedSlide=state.i;
}
function updateExpandButton(){const all=[...document.querySelectorAll('#host-material details')];document.getElementById('expand-notes').textContent=all.every(d=>d.open)?'סגירת ההרחבות למסך הזה':'פתיחת כל ההרחבות למסך הזה'}
function render(){normalize();const d=SLIDES[state.i],a=items(),n=a.findIndex(s=>s.absolute===state.i),g=HOST_GUIDES[d.model];
if(renderedSlide!==state.i){remember();document.getElementById('note-title').textContent=d.title;document.getElementById('note-kicker').textContent=d.kicker;renderMaterial(d);updateExpandButton()}
document.getElementById('position').textContent=`מסך ${n+1} מתוך ${a.length} · פעימה ${state.step} מתוך ${d.steps}`;document.getElementById('include-ext').checked=state.extensions;
document.getElementById('cue').innerHTML=state.step===0?'<b>לפני החשיפה:</b> הכותרת נראית לקהל. ההסברים והמלל זמינים לך בהרחבות למטה.':`<b>עכשיו מול הקהל, פעימה ${state.step}:</b> ${esc(g.beats[state.step-1])}`;
document.querySelectorAll('[data-beat]').forEach(el=>{const active=Number(el.dataset.beat)===state.step;el.classList.toggle('active-beat',active);if(active)el.setAttribute('aria-current','step');else el.removeAttribute('aria-current')});
document.getElementById('next-slide').textContent=n<a.length-1?`בהמשך: ${a[n+1].title}`:'זהו מסך הסיום. לחיצה נוספת תחזיר לפתיחה.';document.getElementById('advance').textContent=state.step<d.steps?'לגלות עוד ←':n<a.length-1?'למסך הבא ←':'חזרה לפתיחה ↶';document.getElementById('prev').disabled=n===0&&state.step===0;
document.getElementById('chapters').innerHTML=a.map((x,i)=>`<button data-jump="${x.absolute}" class="${x.absolute===state.i?'selected':''}">${i+1}. ${x.title}</button>`).join('');}
function commit(){normalize();try{localStorage.setItem(KEY,JSON.stringify(state))}catch{}channel?.postMessage(state);const frame=document.querySelector('iframe');if(frame?.contentWindow)frame.contentWindow.postMessage({type:'circle-state',state},location.origin);render()}
function changeSlide(i,step=0){remember();state.i=i;state.step=step;commit();requestAnimationFrame(()=>{const saved=reading[i]?.scroll;window.scrollTo({top:saved??Math.max(0,document.querySelector('.notes').offsetTop-document.querySelector('.host-controls').offsetHeight-18),behavior:'instant'})})}
function advance(){const a=items(),n=a.findIndex(s=>s.absolute===state.i);if(state.step<SLIDES[state.i].steps){state.step++;commit()}else changeSlide(n<a.length-1?a[n+1].absolute:0)}
function prev(){const a=items(),n=a.findIndex(s=>s.absolute===state.i);if(state.step>0){state.step--;commit()}else if(n>0){const i=a[n-1].absolute;changeSlide(i,SLIDES[i].steps)}}
document.getElementById('advance').onclick=advance;document.getElementById('prev').onclick=prev;
document.getElementById('chapters').onclick=e=>{const b=e.target.closest('[data-jump]');if(b){document.getElementById('map-details').open=false;changeSlide(Number(b.dataset.jump))}};
document.getElementById('include-ext').onchange=e=>{remember();state.extensions=e.target.checked;if(!state.extensions&&SLIDES[state.i].ext){state.i--;state.step=0}commit()};
document.getElementById('expand-notes').onclick=()=>{const ds=[...document.querySelectorAll('#host-material details')],open=!ds.every(d=>d.open);ds.forEach(d=>d.open=open);remember();updateExpandButton()};
document.getElementById('audience').onclick=()=>{if(projection&&!projection.closed){projection.focus();document.getElementById('window-status').textContent='חלון הקהל פתוח. בזום בחרי לשתף את החלון הזה בלבד.';return}projection=window.open('index.html?mode=audience','circle-projection','popup=yes,width=1280,height=800,resizable=yes,scrollbars=yes');document.getElementById('audience').textContent=projection?'הבאת חלון הקהל קדימה ↗':'לנסות שוב לפתוח חלון קהל ↗';document.getElementById('window-status').textContent=projection?'חלון הקהל נפתח. בזום בחרי את החלון עם התרשים בלבד. אחר כך חזרי למלל כאן.':'הדפדפן חסם פתיחת חלון. אפשר לאפשר חלונות קופצים לאתר, או להשתמש בקישור שב״מקשים, זמן וסנכרון״.';document.getElementById('zoom-help').open=true};
function incoming(v){if(!v||typeof v.i!=='number')return;if(v.i!==state.i)remember();state={...state,...v};render()}
if(channel)channel.onmessage=e=>incoming(e.data);window.addEventListener('storage',e=>{if(e.key===KEY&&e.newValue){try{incoming(JSON.parse(e.newValue))}catch{}}});
document.addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey||['BUTTON','INPUT','A','SUMMARY','TEXTAREA'].includes(e.target.tagName)||e.target.isContentEditable)return;if([' ','ArrowLeft'].includes(e.key)){e.preventDefault();advance()}if(e.key==='ArrowRight'){e.preventDefault();prev()}});
let start=0,total=0,running=false;document.getElementById('timer').onclick=()=>{if(!running){start=Date.now();running=true;document.getElementById('timer').textContent='השהיית שעון'}else{total+=Date.now()-start;running=false;document.getElementById('timer').textContent='המשך שעון'}};setInterval(()=>{const sec=Math.floor((total+(running?Date.now()-start:0))/1000);document.getElementById('elapsed').textContent=String(Math.floor(sec/60)).padStart(2,'0')+':'+String(sec%60).padStart(2,'0')},500);
window.addEventListener('beforeunload',remember);render();
