import {db} from './auth.js';
const times=['09:00','09:45','10:30','11:15','12:00','12:45','13:30','14:15','15:00','15:45','16:30'];
const defs={closing:['일일 운영 기록',[['author','작성자','text'],['operated','운항 항차 수','number'],['cancelled','결항 항차 수','number'],['reason','결항 사유','text'],['memo','특이사항 및 익일 인수인계','textarea']]],weather:['기상 및 해상 환경',[['station','관측소 / 출처','text'],['observed','관측 시각','time'],['sky','날씨','text'],['temp','기온 °C','decimal'],['wind','풍속 m/s','number'],['gust','최대순간풍속 m/s','number'],['direction','풍향','text'],['wave','유의파고 m','number'],['water','수온 °C','decimal'],['warning','기상특보','text']]],water:['수중 환경 관측',[['trip','관측 항차','text'],['visibility','시야 등급 (운항부 기준)','number'],['distance','가시거리 m','number'],['fish','물고기 관찰량','fish'],['swell','너울 · 현장 확인','swell'],['memo','어종 및 특이사항','textarea']]],digital:['디지털 유입 분석',[['visits','QR 접속 건수','number'],['partner','제휴처별 디지털 유입 성과 (메모)','textarea'],['language','언어별 유입 (메모)','textarea'],['missions','미션 참여 건수','number'],['success','미션 성공 건수','number'],['coupons','할인권 사용 건수','number'],['gifts','경품 지급 건수','number']]],reservation:['예약 및 발권 현황',[['reserved','예약 인원','number'],['issued','발권 인원','number'],['boarded','탑승 인원','number'],['cancelled','취소 인원','number'],['refund','환불 금액(원)','number']]],preference:['희망 항차 선호도',times.map(t=>[t,t+' 응답 수','number'])]};
const today=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Seoul',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
const node=(tag,text,cls)=>{const e=document.createElement(tag);if(text!=null)e.textContent=text;if(cls)e.className=cls;return e;};
async function rpc(action,day,kind=null,doc=null){const {data,error}=await db.rpc('udo_workspace_action',{p_action:action,p_day:day,p_kind:kind,p_doc:doc});if(error)throw Error(error.message);return data;}
export async function renderWorkspace(root,kind){const [title,fields]=defs[kind];const p=node('div',null,'work');root.replaceChildren(p);p.append(node('h2',title),node('p',kind==='closing'?'기록 확정 시 해당 날짜의 저장 자료를 스냅샷으로 보관합니다. 확정 후 수정 불가.':'직접 입력한 정보를 기록합니다. 빈 항목은 미확인으로 표시됩니다.'));const date=node('input');date.type='date';date.value=today();p.append(date);const form=node('form',null,'work-fields'),status=node('p'),summary=node('div');p.append(form,status,summary);const inputs={};for(const [key,label,type] of fields){const l=node('label',label);let e=node(type==='textarea'?'textarea':['fish','swell'].includes(type)?'select':'input');if(type==='fish'||type==='swell'){for(const s of type==='swell'?['','약함','보통','심함']:['','적음','보통','많음','매우 많음']){const o=node('option',s||'미관측');o.value=s;e.append(o);}}else if(e.tagName==='INPUT'){e.type=['number','decimal'].includes(type)?'number':type;e.step='any';if(type==='number')e.min='0';}inputs[key]=e;l.append(e);form.append(l);}const save=node('button',kind==='water'?'저장하고 가이드에 공개':'기록 저장','primary');save.type='submit';if(kind==='water')form.append(node('p','저장하면 가시거리(m)·물고기·너울이 해당 날짜에 가이드 페이지에 공개됩니다. 시야 등급과 메모는 공개되지 않습니다.'));form.append(save);const final=node('button','기록 확정');final.type='button';if(kind==='closing')form.append(final);if(kind==='water'){const copy=node('button','시야 안내문 복사');copy.type='button';copy.onclick=async()=>{try{await navigator.clipboard.writeText('우도잠수함 수중 환경 안내\n'+date.value+' '+inputs.trip.value+'\n수중 시야: '+(inputs.visibility.value||'미관측')+'\n물고기 관찰량: '+(inputs.fish.value||'미관측')+'\n※ 입력값 기준 · 실제 관측 여부 확인 필요');status.textContent='안내문 복사 완료';}catch(e){status.textContent=e.message;}};form.append(copy);}let seq=0;async function load(){let id=++seq;save.disabled=final.disabled=true;try{const rows=await rpc('list',date.value);if(id!==seq)return;const r=rows.find(x=>x.day===date.value&&x.kind===kind);for(const [k,e] of Object.entries(inputs)){e.value=r?.doc?.[k]??'';e.disabled=!!r?.finalized;}save.disabled=final.disabled=!!r?.finalized;status.textContent=r?.finalized?'기록 확정 · 수정 잠금':r?'저장된 기록':'미입력';summary.replaceChildren();if(kind==='closing'){const data=r?.finalized?r.doc.snapshot:Object.fromEntries(rows.filter(x=>x.day===date.value&&x.kind!=='closing').map(x=>[x.kind,x.doc]));for(const [k,d] of Object.entries(data||{})){const b=node('details');b.append(node('summary',defs[k]?.[0]||k));for(const [key,label] of defs[k]?.[1]||[])b.append(node('p',label+' : '+(d[key]??'미확인')));summary.append(b);}}if(kind==='preference'){summary.append(node('h3','월간 희망 시간대 · 수동 입력 합계'));for(const t of times){const vals=rows.filter(x=>x.kind===kind&&typeof x.doc[t]==='number');summary.append(node('p',t+' · '+(vals.length?vals.reduce((a,x)=>a+x.doc[t],0).toLocaleString()+'표':'미확인')));}}}catch(e){status.textContent=e.message;}}async function submit(action){if(!form.reportValidity())return;save.disabled=final.disabled=true;try{const doc={};for(const [k,,type] of fields){let v=inputs[k].value;doc[k]=v===''?null:['number','decimal'].includes(type)?Number(v):v;}if(kind==='water'){
const {error}=await db.rpc('udo_water_save030',{p_day:date.value,p_doc:doc});if(error)throw error
}else await rpc(action,date.value,kind,doc);await load();}catch(e){status.textContent=e.message;save.disabled=final.disabled=false;}}form.onsubmit=e=>{e.preventDefault();submit('save');};final.onclick=()=>{if(confirm('기록 확정 후 수정할 수 없습니다. 확정할까요?'))submit('finalize');};date.onchange=load;await load();}
const table03='udo_ops_feed03'
function mountFeed(host,kind){
 const review=kind==='review', label=review?'고객 리뷰 관리':'콘텐츠 제작 현황'
 host.classList.add('feed03')
 host.innerHTML=`<style>
 .feed03{min-width:0;container-type:inline-size;overflow-wrap:anywhere}
 .feed03 .bar03{display:flex;gap:8px;align-items:center;flex-wrap:wrap}
 .feed03 .bar03 b{margin-right:auto;font-size:18px}
 .feed03 button{padding:7px 12px;font-size:14px}
 .feed03 form{margin:12px 0;display:grid;gap:10px}
 .feed03 textarea,.feed03 input{display:block;width:100%;min-width:0;background:var(--panel);color:var(--text);border:1px solid var(--line);padding:10px;border-radius:8px}
 .feed03 .list03{max-height:310px;overflow:auto;margin-top:12px}
 .feed03 .item03{border-top:1px solid var(--line);padding:14px 0;display:grid;grid-template-columns:165px 1fr;gap:10px;font-size:15px;font-weight:400;white-space:pre-wrap}
 .feed03 small{display:block;font-weight:400;margin-top:5px}
 .feed03 .slide03{background:linear-gradient(110deg,var(--panel),transparent);border-left:3px solid var(--accent);padding:18px;margin-top:15px;min-height:130px;white-space:pre-wrap;font-weight:400}
 .feed03 h3{margin:7px 0;font-size:21px}
 @container(max-width:520px){.feed03 .item03{grid-template-columns:1fr}.feed03 .bar03 b{width:100%}}
 </style><div class="bar03"><b>${label}</b><small class="info03"></small>
 ${review?'':'<button aria-label="이전 이벤트">‹</button><button>일시정지</button><button aria-label="다음 이벤트">›</button>'}
 <button class="add03">＋ ${review?'리뷰':'이벤트'} 등록</button></div>
 <div hidden><form>
 <label>${review?'리뷰 출처':'이벤트명'}<input name="title" required maxlength="90" placeholder="${review?'예시 · 현장 설문':'이벤트 제목'}"></label>
 ${review?'':'<label><input type="checkbox" data-onsite style="display:inline;width:auto"> 현장 이벤트 · 가이드 안내에 제목 포함</label><label>시작일<input type="date" name="begins" required></label><label>종료일<input type="date" name="ends" required></label>'}
 <label>${review?'리뷰 내용 · 개인정보 제외':'제작 현황 및 메모'}<textarea rows="3" maxlength="2000" name="body" ${review?'required':''}></textarea></label>
 <button>저장</button></form></div><small role="status"></small><div class="list03"></div>`
 const q=s=>host.querySelector(s),list=q('.list03'),f=q('form'),msg=q('[role=status]'),info=q('.info03')
 let items=[],index=0,pause=matchMedia('(prefers-reduced-motion:reduce)').matches,seq=0,cache='',timer
 const toggle=q('.add03')
 toggle.onclick=()=>{const box=f.parentElement;box.hidden=!box.hidden;toggle.textContent=box.hidden?(review?'＋ 리뷰 등록':'＋ 이벤트 등록'):'닫기';if(!box.hidden)f.elements.title.focus()}
 function slide(step){
 if(!items.length)return
 index=(index+step+items.length)%items.length
 const r=items[index],card=node('div',null,'slide03')
 info.textContent=(index+1)+' / '+items.length
 card.append(node('span',r.ends<today()?'종료 이벤트':r.begins>today()?'예정 이벤트':'진행 이벤트'),node('h3',r.title),node('div',r.body),node('small',r.begins+' ~ '+r.ends))
 list.replaceChildren(card);list.scrollTop=0
 if(!matchMedia('(prefers-reduced-motion:reduce)').matches)card.animate([{transform:'translateX(20px)',opacity:.3},{transform:'none',opacity:1}],{duration:350})
 }
 if(!review){
 const [back,play,next]=host.querySelectorAll('.bar03 button')
 back.onclick=()=>slide(-1);next.onclick=()=>slide(1)
 const sync=()=>play.textContent=pause?'재생':'일시정지'
 play.onclick=()=>{pause=!pause;sync()};sync()
 timer=setInterval(()=>{if(!pause&&!document.hidden&&items.length>1)slide(1)},4000)
 }
 async function load(){
 const id=++seq
 try{
 const {data,error}=await db.from(table03).select('*').eq('kind',kind).order('created_at',{ascending:false}).limit(review?100:500)
 if(error)throw error
 if(id!==seq)return
 const key=today()+JSON.stringify(data)
 if(key===cache){if(info.textContent==='조회 실패')cache='';else return}
 cache=key;list.replaceChildren();items=[];index=0
 info.textContent='최근 '+data.length+'건'
 if(!data.length){list.textContent='등록된 '+(review?'리뷰가':'이벤트가')+' 없습니다.';return}
 if(review){
 for(const r of data){
 const row=node('div',null,'item03'),head=node('div')
 head.append(node('span',r.title),node('small',new Date(r.created_at).toLocaleString('ko-KR',{timeZone:'Asia/Seoul',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit'})))
 row.append(head,node('div',r.body));list.append(row)}
 list.scrollTop=0
 }else{
 const ended=data.filter(x=>x.ends<today()).sort((a,b)=>b.ends.localeCompare(a.ends)),active=data.filter(x=>x.begins<=today()&&x.ends>=today())
 while(ended.length||active.length){if(ended.length)items.push(ended.shift());if(active.length)items.push(active.shift())}
 items.push(...data.filter(x=>x.begins>today()).sort((a,b)=>a.begins.localeCompare(b.begins)))
 slide(0)
 }
 }catch{if(id===seq)info.textContent='조회 실패'}
 }
 f.onsubmit=async e=>{
 e.preventDefault();const r=Object.fromEntries(new FormData(f));r.title=r.title.trim();r.body=r.body.trim()
 if(!review&&r.title&&q('[data-onsite]').checked&&!r.title.startsWith('[현장]'))r.title='[현장] '+r.title
 if(r.title.length>90){msg.textContent='현장 이벤트 제목은 85자 이내로 입력해 주세요.';return}
 if(!r.title||(review&&!r.body)||r.ends<r.begins){msg.textContent='입력 내용과 기간을 확인해 주세요.';return}
 const btn=q('form button');btn.disabled=true
 try{const {error}=await db.from(table03).insert({...r,kind});if(error)throw error
 f.reset();if(!f.parentElement.hidden)toggle.click();msg.textContent='저장 완료';await load()
 }catch{msg.textContent='저장 실패 · 직원 권한 및 DB 연결을 확인해 주세요.'}finally{btn.disabled=false}
 }
 load()
 const poll=setInterval(()=>{if(!document.hidden)load()},15000)
 const ch=db.channel?.('ops03-'+kind+'-'+Math.random()).on('postgres_changes',{event:'INSERT',schema:'public',table:table03,filter:'kind=eq.'+kind},load).subscribe()
 const watch=new MutationObserver(()=>{if(!host.isConnected){watch.disconnect();clearInterval(timer);clearInterval(poll);if(ch)db.removeChannel(ch)}})
 watch.observe(document.body,{childList:true,subtree:true})
}
export function feedPage(root,name){const host=node('article');root.replaceChildren(host);mountFeed(host,name==='고객 리뷰 관리'?'review':'event')}

export async function renderHome(root,go){
const day=today(), prev=new Date(Date.parse(day)-86400000).toISOString().slice(0,10)
const p=node('div',null,'ops');root.replaceChildren(p)
p.innerHTML=`<style>
.ops{container-type:inline-size;font-variant-numeric:tabular-nums}
.ops section{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:14px;margin-top:14px}
.ops section:first-of-type{grid-template-columns:minmax(205px,1fr) minmax(0,3fr);margin:0}
.ops article,.ops .tile{padding:20px;border:1px solid var(--line);background:var(--bg);border-radius:16px;min-width:0;text-align:left;color:var(--text);font-size:16px;font-weight:600}
.ops .tile{display:flex;align-items:center;justify-content:space-between;gap:12px}
.ops .tile:hover,.ops button:hover{border-color:var(--accent)}
.ops .stack{display:flex;flex-direction:column;align-items:stretch;gap:14px;justify-content:center}
.ops .stack strong{font-size:clamp(30px,3.3vw,52px);color:var(--accent);letter-spacing:-.04em}
.ops .stack small,.ops label{font-weight:400;font-size:14px}
.ops .stack footer{margin-top:auto;border-top:1px solid var(--line);padding-top:15px;color:var(--accent);font-size:14px}
.ops .sea{background:var(--panel);font-weight:400;padding:14px}
.ops .wh{margin:0}.ops .wh-slide{min-height:215px}
.ops .places{display:grid;grid-template-columns:1fr 1fr;gap:14px}
.ops label{display:flex;justify-content:space-between;gap:5px;margin-top:9px;flex-wrap:wrap}
.ops input{width:100%;min-width:0;padding:7px}
.ops a{color:var(--accent);font-size:13px}
.ops .tools{display:flex;align-items:center;flex-wrap:wrap;gap:10px;margin-top:16px}
.ops .tools button{font-size:13px;padding:6px 10px}
.ops .last{grid-column:1/-1}
@container(max-width:740px){.ops section,.ops section:first-of-type{grid-template-columns:minmax(0,1fr)}.ops article,.ops .tile{padding:14px}.ops .places{grid-template-columns:1fr}}
</style>
<section><button class="stack tile" data-water>수중 환경 관측<small>금일 시야 · ${day.slice(5)}</small><strong>—</strong><div>물고기　<span>—</span></div><small data-grade></small><footer>상세 기록 열기　→</footer></button><article class="sea"><div id="seaHome"></div></article></section>
<section><button class="stack tile" data-tour>제주 관광데이터<small>전날 입도객 · ${prev}</small><strong>—</strong><small data-count>조회 중…</small><footer>관광데이터 열기　→</footer></button>
<article><form><div class="places"></div><div class="tools"><a href="https://data.ijto.or.kr/bigdata/sub01.do" target="_blank" rel="noopener">데이터맵 제주 ↗</a><button type="button">직접 입력</button><small role="status"></small></div></form></article></section>`
const q=s=>p.querySelector(s)
q('[data-water]').onclick=()=>go('수중 환경 관측')
q('[data-tour]').onclick=()=>go('제주관광데이터')
for(const row of [['review'],['이용객 및 예약 경로 기록','희망 항차 선호도'],['event'],['통계 및 보고서']]){
 const section=node('section');p.append(section)
 if(['review','event'].includes(row[0])){const host=node('article',null,'last');section.append(host);mountFeed(host,row[0]);continue}
 for(const title of row){const b=node('button',title.replace(' 경로 기록',' 경로'),'tile'+(row.length===1?' last':''));b.append(node('span','↗'));b.onclick=()=>go(title);section.append(b)}
}
const key='udo.places.'+day, form=q('form'),status=q('.tools small'),edit=q('.tools button')
let rec={},editing=false
try{rec=JSON.parse(localStorage.getItem(key)||'{}')||{}}catch{}
function display(){
 q('.places').replaceChildren()
 ;[['핫플레이스','성산일출봉','우도'],['방문차량','제주국제공항','성산일출봉']].forEach(([title,...places],i)=>{
 const col=node('div',title);q('.places').append(col)
 places.forEach((place,j)=>{const l=node('label',place),k='v'+i+j,v=rec[k]
 if(editing){const e=node('input');e.name=k;e.type='number';e.min=0;e.max=999999999;e.placeholder=i?'대':'명';e.value=v??'';l.append(e)}
 else l.append(node('span',v==null?'—':v.toLocaleString()+(i?'대':'명')))
 col.append(l)})
 })
 status.textContent=(rec.time?rec.time+' · ':'')+'오늘 · 이 기기 수동 기록'
 edit.textContent=editing?'저장':'직접 입력'
}
edit.onclick=()=>{if(editing)form.requestSubmit();else{editing=true;display()}}
form.onsubmit=e=>{e.preventDefault();if(!editing)return
 const next={time:new Date().toLocaleTimeString('ko-KR',{timeZone:'Asia/Seoul',hour:'2-digit',minute:'2-digit',hour12:false})}
 for(const [k,v] of new FormData(form))if(v!=='')next[k]=Number(v)
 try{localStorage.setItem(key,JSON.stringify(next));rec=next;editing=false;display()}catch{status.textContent='저장 실패 · 브라우저 저장 설정 확인'}
}
display()
rpc('list',day).then(rows=>{
 const d=rows.find(x=>x.day===day&&x.kind==='water')?.doc||{}
 q('[data-water] strong').textContent=d.distance==null?'미관측':d.distance+'m'
 q('[data-water] span').textContent=d.fish||'미관측'
 q('[data-grade]').textContent=d.visibility==null?'':'운항부 시야 등급 '+d.visibility
}).catch(()=>q('[data-grade]').textContent='관측 조회 실패')
try{
 const {data,error}=await db.rpc('udo_tourism_action',{p_action:'list',p_doc:{kind:0,from:prev,to:prev}})
 if(error)throw error
 const a=data.find(x=>x.period===prev)?.values
 const fmt=n=>n==null?'—':Number(n).toLocaleString('ko-KR')+'명'
 q('[data-tour] strong').textContent=fmt(a?.[2])
 q('[data-count]').textContent=a?'내국인 '+fmt(a[0])+' · 외국인 '+fmt(a[1]):'전날 자료 미등록'
}catch{q('[data-count]').textContent='입도객 조회 실패'}
}
export const workspaceMenus=Object.fromEntries(Object.entries(defs).map(([k,v])=>[v[0],k]));
