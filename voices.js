/* Participant words stay in this page until reset/refresh; included in local session export. */
function newVoice(){return {name:'',says:'',wants:'',protects:''}}
function blankVoiceMap(){return {scene:'',voices:[newVoice(),newVoice()],lead:'',quiet:'',wish:'',brake:'',first:0,second:1,dialogues:{},choice:''}}
function spokenVoices(st,space){
 const map=st.voiceMap||(st.voiceMap=blankVoiceMap());
 while(map.voices.length<3)map.voices.push(newVoice());

 const fields=el('div',undefined,'focus-inputs');
 const comparison=el('p');
 comparison.append(el('small','אם מתאים לכן, אפשר לשאול איזה קול נשמע חזק יותר כרגע.'));
 function updateComparison(){
  comparison.hidden=map.voices.filter(voice=>voice.says.trim()).length<2;
 }
 function addField(voice,index){
  const row=field('קול '+(index+1),voice.says,value=>{
   voice.says=value;
   updateComparison();
  });
  fields.append(row);
  return row;
 }
 map.voices.forEach(addField);
 updateComparison();
 const add=btn('עוד קול',()=>{
  const voice=newVoice();
  map.voices.push(voice);
  addField(voice,map.voices.length-1).querySelector('textarea').focus();
 });

 const tryWords=el('details',undefined,'voice-section');
 tryWords.open=Boolean(st.after);
 const card=el('div');
 tryWords.append(
  el('summary','לנסות משפט אחר'),
  field('יש משהו שתרצי לנסות לומר אחרת?',st.after,value=>{
   st.after=value;
   card.replaceChildren();
   card.className='';
  }),
  btn('נותנת למשפט קול',()=>{
   card.className='spoken-card';
   card.replaceChildren(st.after.trim()?el('strong',st.after):el('p','אפשר לכתוב משפט או להגיד אותו בקול.'));
   if(st.after.trim())card.append(el('p','אם מתאים, קראי את המשפט בקול. אני כאן להקשיב.'));
  }),
  card
 );
 space.append(el('p','אפשר לתת לכל קול שורה משלו, במילים שבהן הוא נשמע.'),fields,add,comparison,tryWords);
}

function voiceMap(st,space){
 const map=st.voiceMap||(st.voiceMap=blankVoiceMap());
 space.append(el('h3','הקולות שבתוכך'),el('p','נמשיך עם הרגע שכבר סיפרת עליו. אילו קולות את שומעת בתוכך כשאת נזכרת בו? אפשר לומר אותם במילים שלך, לשתוק או לעצור.'));
 const sceneNote=el('details',undefined,'voice-section');
 sceneNote.append(el('summary','תזכורת לרגע שסיפרת עליו (לא חובה)'),el('p','אין צורך להביא רגע חדש או לכתוב שוב את כל הסיפור. אם יעזור לך לזכור על מה אנחנו מדברות, אפשר לכתוב כאן כמה מילים.'),field('כמה מילים על הרגע שכבר סיפרת עליו',map.scene,v=>map.scene=v));
 space.append(sceneNote);
 const voices=el('details',undefined,'voice-section');voices.open=true;voices.append(el('summary','1 · מי מדברת בתוכי?'),el('p','את מדברת, אני מסמנת מילים מרכזיות מתוך מה שאמרת. לא צריך לתעד הכול. נוכל לתת לקולות שם, צבע ומקום, ואת יכולה גם להזיז ולבחור בעצמך.'));
 let refreshLayout=()=>{};
 const grid=el('div',undefined,'voice-grid');
 function addCard(v,i){const card=el('section',undefined,'voice-card');card.append(el('h4','קול '+(i+1)),field('קול '+(i+1)+' · מה הוא אומר, במילים שלו?',v.says,t=>{v.says=t;refreshLayout()}),field('קול '+(i+1)+' · מה הוא רוצה בשבילך?',v.wants,t=>v.wants=t),field('קול '+(i+1)+' · ממה הוא חושש, או על מה הוא מנסה לשמור?',v.protects,t=>v.protects=t),field('איך תרצי לקרוא לקול '+(i+1)+'?',v.name,t=>{v.name=t;refreshSelects();refreshLayout()}));const pick=el('label'),check=el('input');check.type='checkbox';check.checked=!!v.poster;check.onchange=()=>v.poster=check.checked;pick.append(check,document.createTextNode(' ארצה לקחת את המילים של הקול הזה לפוסטר'));card.append(pick);grid.append(card)}
 const selects=[];
 function refreshSelects(){selects.forEach(([select,key])=>{select.replaceChildren(...map.voices.map((v,i)=>new Option('קול '+(i+1)+(v.name?' · '+v.name:''),String(i))));select.value=String(map[key])})}
 map.voices.forEach(addCard);voices.append(grid,btn('לתת מקום לעוד קול',()=>{const i=map.voices.length;map.voices.push(newVoice());addCard(map.voices[i],i);refreshSelects();refreshLayout();grid.lastElementChild.querySelector('textarea').focus()}));
 const relations=el('details',undefined,'voice-section');relations.append(el('summary','3 · הרצון, המעצור ומי מובילה כרגע'),el('p','נסתכל על היחסים ביניהם ברגע הזה. קול חזק לא בהכרח יודע יותר, וקול שקט לא פחות חשוב. את יכולה לתאר גם כמה קולות יחד.'),field('איזה קול מוביל את הבחירות שלך כרגע? איך את מזהה את זה?',map.lead,v=>map.lead=v),field('איזה קול כמעט לא מקבל מקום? מה הוא מבקש?',map.quiet,v=>map.quiet=v),field('מה את רוצה שיקרה ברגע הזה?',map.wish,v=>map.wish=v),field('מה עוצר אותך, ובין אילו רצונות או חששות נוצר הקונפליקט?',map.brake,v=>map.brake=v));
 const dialogue=el('details',undefined,'voice-section');dialogue.append(el('summary','4 · קול מול קול, ואז הקול שלך'),el('p','בחרי שני קולות שנרצה להקשיב להם. מה אומר כל אחד מהם עכשיו? נשמיע אותם בתורות, ונשאיר רגע להקשיב למה שקורה בך. אני אסמן כמה מילים שלך על המפה.'));
 for(const [key,label] of [['first','הקול הראשון בשיחה'],['second','הקול השני בשיחה']]){const l=el('label',label),select=el('select');select.setAttribute('aria-label',label);select.onchange=()=>{map[key]=Number(select.value);checkPair();drawReplies()};l.append(select);dialogue.append(l);selects.push([select,key])}
 const hint=el('p');hint.setAttribute('role','status');function checkPair(){hint.textContent=map.first===map.second?'בחרת אותו קול בשני הצדדים. אפשר לבחור קול אחר כדי לשמוע את המפגש ביניהם.':''}
 const replies=el('div');
 function drawReplies(){const key=map.first+':'+map.second;const pair=map.dialogues[key]||(map.dialogues[key]={first:map.first,second:map.second,a:'',b:''});replies.replaceChildren(field('הקול הראשון אומר לשני…',pair.a,v=>pair.a=v),field('הקול השני עונה…',pair.b,v=>pair.b=v));}
 refreshSelects();checkPair();drawReplies();dialogue.append(hint,replies,el('small','לכל זוג קולות נשמרת השיחה שלו. אפשר להחליף זוג ולחזור אליו.'),field('כשאת שומעת את שניהם, למה את רוצה לתת מקום ומה את בוחרת עכשיו?',map.choice,v=>map.choice=v),el('p','אפשר לצאת עם בחירה קטנה, שאלה פתוחה או צורך בעוד זמן. אין חובה להגיע להסכמה בין הקולות.'));

 space.append(voices);refreshLayout=voiceLayout(map,space);space.append(relations,dialogue);voicePractice(map,space);
}
function voiceExportRows(map){if(!map)return [];const rows=[['הרגע שבו פגשנו את הקולות',map.scene]];map.voices.forEach((v,i)=>{const label='קול '+(i+1)+(v.name?' · '+v.name:'');rows.push([label,[['מה הוא אומר',v.says],['מה הוא רוצה',v.wants],['ממה הוא חושש או על מה הוא שומר',v.protects]].filter(x=>x[1]).map(x=>x.join(': ')).join('\n')||(v.name?'שם הקול: '+v.name:'')])});rows.push(['מי מוביל כרגע',map.lead],['מי מבקש יותר מקום',map.quiet],['הרצון שלי',map.wish],['המעצור והקונפליקט',map.brake] ,['הבחירה שלי אחרי ההקשבה',map.choice]);Object.values(map.dialogues).forEach(pair=>{const name=i=>'קול '+(i+1)+(map.voices[i]?.name?' · '+map.voices[i].name:'');rows.push([name(pair.first)+' אל '+name(pair.second),pair.a],[name(pair.second)+' אל '+name(pair.first),pair.b])});return [...rows,...(map.order?layoutExportRows(map):[])]}
document.addEventListener('toggle',e=>{if(e.target.matches('details')&&e.target.open)requestAnimationFrame(()=>e.target.querySelectorAll('textarea').forEach(x=>{x.style.height='auto';x.style.height=Math.max(72,x.scrollHeight)+'px'}))},true);
