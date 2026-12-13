const slots=['09:00','09:45','10:30','11:15','12:00','12:45','13:30','14:15','15:00','15:45','16:30']
const local=t=>new Date(t+32400000).toISOString().slice(0,16)
export function guide(root,db,example=false){
const now=()=>example?Date.parse('2026-12-12T14:21:00+09:00'):Date.now()
const date=n=>local(now()+86400000*n).slice(0,10)
let base=date(0)
const dayLabel=n=>{const s=date(n);return (n?'명일':'금일')+' '+Number(s.slice(5,7))+'월 '+Number(s.slice(-2))+'일('+ '일월화수목금토'[new Date(s).getUTCDay()]+')'}
const app=document.createElement('div');root.replaceChildren(app);app.className='guide26'
app.innerHTML=`<style>
.guide26{container-type:inline-size;color:var(--text);font-size:15px;line-height:1.55}
.guide26 *{box-sizing:border-box;min-width:0}
.guide26 .cols{display:grid;grid-template-columns:1.24fr 1fr;gap:24px;align-items:start}
.guide26 .side{position:sticky;top:76px}
.guide26 .group{padding:17px 0;border-bottom:1px solid var(--line)}
.guide26 .group:first-child{padding-top:0}
.guide26 .line{display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:space-between}
.guide26 button{padding:9px 11px;font-size:14px;letter-spacing:0;font-weight:600;background:var(--bg);color:var(--text);border:1px solid var(--line);border-radius:10px;cursor:pointer}
.guide26 button[aria-pressed=true],.guide26 .copy{background:var(--accent);border-color:var(--accent);color:var(--bg)}
.guide26 button:disabled{opacity:.5;cursor:default}
.guide26 .days,.guide26 .slots{display:grid;grid-template-columns:repeat(2,1fr);gap:7px;margin:12px 0}
.guide26 .slots{grid-template-columns:repeat(4,1fr);font-variant-numeric:tabular-nums}
.guide26 label{display:block;color:var(--text);margin:9px 0;font-size:14px}
.guide26 input[type=checkbox]{display:inline-block;width:17px;height:17px;margin:0 7px 0 0;vertical-align:middle;accent-color:var(--accent)}
.guide26 input:not([type=checkbox]),.guide26 textarea,.guide26 select{display:block;background:var(--bg);color:var(--text);width:100%;border:1px solid var(--line);padding:10px;border-radius:9px;font:inherit;margin:6px 0}
.guide26 small{font-size:13px;color:var(--muted);display:block;overflow-wrap:anywhere}
.guide26 .sky{padding:14px;background:var(--bg);border-radius:12px;white-space:pre-line;font-size:14px;margin:10px 0}
.guide26 .chat{background:#b5cbdc;padding:20px 15px 26px;border-radius:18px;color:#172d3d;margin:12px 0}
.guide26 .avatar{background:#10375a;color:#9af5e5;border-radius:14px;display:grid;place-items:center;width:40px;height:40px;font-size:11px;letter-spacing:1px;font-weight:800;flex-shrink:0}
.guide26 .chatrow{display:flex;gap:12px;align-items:flex-start}
.guide26 .bubble{position:relative;background:white;color:#172431;padding:14px;border-radius:4px 15px 15px 15px;margin-top:7px;white-space:pre-wrap;overflow-wrap:anywhere;word-break:keep-all;font:15px/1.65 system-ui,sans-serif;user-select:text}
.guide26 .bubble:before{content:'';position:absolute;top:4px;left:-7px;border-top:9px solid white;border-left:9px solid transparent}
.guide26 .copy{width:100%;padding:14px;font-size:16px;margin:10px 0}
.guide26 summary{cursor:pointer;font-weight:600}
.guide26 [hidden]{display:none!important}
@container(max-width:740px){.guide26 .cols{grid-template-columns:1fr}.guide26 .side{position:static}}
@container(max-width:355px){.guide26 .slots{grid-template-columns:repeat(3,1fr)}.guide26 .days{grid-template-columns:1fr}.guide26 .avatar{display:none}.guide26 .chat{padding:12px}}
.guide26 .modes,.guide26 .sub{display:flex;gap:8px;margin-bottom:12px}
.guide26 .modes button,.guide26 .sub button{flex:1;padding:13px 6px}
.guide26 .sub button{border-radius:6px;padding:9px 4px}
.guide26 .sub button[aria-pressed=true]{background:var(--bg);color:var(--accent);border-color:var(--accent)}
.guide26 .chatrow>div:last-child{flex:1}
.guide26 [data-pic]{width:100%;max-height:280px;object-fit:contain;background:#14253b;display:block;border-radius:13px;margin-top:9px}
.guide26 [data-cancel] button[aria-pressed=true]{background:#ffc291;color:#202737}
.guide26 .period{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.guide26 .group{padding:14px 0}
</style>
<div class="modes"><button data-normal>일반 안내</button><button data-alert>결항 및 상가 안내</button></div>
<details class="group" data-holidays><summary>기념일 인사 · 매년 자정 00:00</summary>
<small>한국시간 · 직원 공통 · ON이면 해당일에 인사말과 테마가 가이드 페이지에 공개됩니다. 카톡은 발송되지 않으며 자정에 시험 기록만 생성됩니다. 항차 시험 중지와 별개로 작동합니다. 설날·추석은 2050년까지 반영됩니다.</small>
<div data-cards></div><small data-hmsg role="status"></small></details>
<details class="group" data-plan><summary>예약 메시지 준비 · 서버 시간 설정</summary>
<small>한국시간 · 모든 직원 공통 · 현재 카카오 자동 발송 미연결</small>
<div class="days"><label>금일 항차<input type="time" value="07:00"></label><label>명일 항차<input type="time" value="16:00"></label><label>시야 확인 시작<input type="time" value="10:00"></label></div><small>시야 마감 없음 · 시작 시각부터 당일 가시거리·물고기·너울이 모두 입력될 때까지 기다립니다. 첫 안내문만 하루 한 번 준비합니다.</small>
<button data-start031>매일 시험 실행 시작 / 변경</button> <button data-stop031>시험 중지</button> <button data-read031>기록 확인</button>
<p data-report style="white-space:pre-wrap"></p>
<b>가이드 페이지에 항차 공개</b>
<small>아래에서 날짜와 항차를 고르고 공개하세요. 기존 공개 목록이 교체됩니다. 결항·마감 시 해당 항차를 빼고 다시 공개하거나 전체를 내리세요.</small>
<button data-put031>선택 항차 공개</button> <button data-hide031>선택일 전체 내리기</button>
<p data-result031 role="status"></p>
<b>기존 단톡방 · 카톡 예약용 문구</b>
<small>카톡 채팅방에서 예약 메시지에 붙여넣고 각 방의 날짜와 시간을 직접 지정하세요. 아래 시간은 등록용 참고값입니다. 링크에는 직원이 공개한 정보만 반영됩니다.</small>
<label>발송일<input type="date" data-sendday></label>
<select data-kind031><option>금일 항차</option><option>금일 시야</option><option>명일 항차</option></select>
<p data-when031></p><textarea data-text031 readonly rows="4"></textarea><button data-copy031>예약용 문구와 링크 복사</button>
<small data-copied031></small></details>
<div class="cols"><div>
<div class="group"><div class="line"><b>안내 기준일</b><button data-reload>자료 새로고침</button></div>
<div class="days"><button></button><button></button></div>
<div class="sub"><button data-book>예약 가능한 시간</button><button data-sight>시야 및 추가 전달사항</button></div>
<div data-booking><small data-autosave></small><div class="slots"></div><div class="line"><small data-count></small><div><button data-all>전체 선택</button> <button data-none>해제</button></div></div>
<small>잔여 좌석을 확인한 뒤 가능한 시간만 선택해 주세요.</small></div></div>
<div class="group" data-forbook><b>성산읍 날씨와 해상 예보</b>
<label data-citybox>성산읍 날씨 · 직접 입력 (필수)<input autocomplete="off" data-land placeholder="예시　오전 맑음, 오후 흐림"></label>
<label><input type="checkbox" data-weather>제주도동부앞바다 예보 포함</label>
<div data-weatherbox><small>카톡에는 시간대별 날씨만 표시됩니다. 풍향과 파고는 직원 확인용입니다.</small><div class="sky"></div><small data-issued></small>
</div></div>
<div class="group" data-sightbox><b>수중 시야와 너울</b>
<label><input type="checkbox" data-water>선택일의 관측 기록 포함</label><small data-vis></small>
<div data-wavebox><label>너울 · 카톡 문구용 (공개 페이지는 수중 환경 관측에서 저장)<select data-swell><option value="">미확인 · 문구 생략</option><option>약함</option><option>보통</option><option>심함</option></select></label>
<small>파고와 너울은 별개입니다. ‘심함’ 선택 시에만 멀미약 안내가 추가됩니다.</small></div>
<label>어종 및 추가 전달사항<textarea rows="2" data-fish placeholder="직접 입력한 내용만 표시됩니다."></textarea></label>
<label>현장 촬영 사진<input type="file" data-file accept="image/jpeg,image/png,image/webp"></label>
<div class="line"><small data-filename></small><button data-remove>사진 삭제</button></div><small data-imgstatus></small>
<small>사진은 이 화면에서만 미리 봅니다. 카톡에는 원본 사진을 따로 첨부해 주세요.</small>
<label>마무리 인사<input data-sign></label></div>
<div class="group" data-notice><b>운항 변동 안내</b>
<label>안내 종류<select data-kind><option>결항</option><option>상가</option></select></label>
<div data-cancel>
<label>결항 범위<select data-scope><option>전 항차</option><option>오전 항차</option><option>오후 항차</option><option>일부 항차</option></select></label>
<div class="slots" data-cslots></div></div>
<div class="period" data-period><label>상가 시작일<input type="date" data-from></label><label>종료일 포함<input type="date" data-to></label></div>
<label>사유<input data-cause placeholder="예시　기상 악화, 선박 정기 점검"></label>
<label>추가 전달사항<textarea data-extra rows="3" placeholder="예약 변경 방법, 운항 재개 일정 등"></textarea></label>
<label>마무리 인사<input data-sorry></label>
<small>직원이 확인한 내용을 입력해 주세요. 실제 예약과 운항 상태는 변경되지 않습니다.</small></div>
<div class="group" data-forbook><b>현장 이벤트</b><div data-events></div><small data-eventnote></small></div>
<details class="group" data-forbook><summary>인사와 안내 문구 편집</summary>
<label>첫 문장 · {날짜}는 선택일로 바뀝니다<textarea data-intro rows="2">{날짜} 우도잠수함 예약 가능 시간입니다.</textarea></label>
<label>마무리 인사<input data-bye value="오늘도 기분 좋은 하루 보내세요 🌊"></label>
<label>시야 안내<textarea data-end rows="2">수중 시야는 운항부에서 업데이트하는 대로 안내드리겠습니다.</textarea></label>
<button data-future>자동 발송 예정 문구 보기</button><small data-futuretext hidden>시야는 운항부에서 업데이트하는 대로 자동 발송해 드리겠습니다.</small><small>자동 발송 연동 전에는 직접 복사해서 전달해 주세요.</small></details>
</div>
<div class="side"><div class="line"><b>카카오톡 미리보기</b><small>직원 선택 발송 · 자동 전송 없음</small></div>
<div class="chat"><div class="chatrow"><div class="avatar">UDO</div><div><b>씨월드 우도잠수함</b><img hidden data-pic alt="현장 촬영 사진"><div class="bubble"></div></div></div></div>
<div class="line"><small data-length></small><small data-date></small></div>
<button data-kakao disabled style="background:#fee500;color:#191919;width:100%;font-size:16px;padding:13px">카카오톡 공유 창 열기</button>
<small data-shareinfo></small>
<button data-native hidden>기기 공유 · 텍스트</button>
<button class="copy">안내문 복사</button><small role="status"></small><textarea hidden readonly data-fallback rows="6"></textarea>
<small role="status" data-sharemsg></small>
<details data-settings class="group"><summary>카카오 공유 설정</summary>
<small>현재 브라우저에 저장합니다. 앱의 JavaScript 키만 사용하세요. Admin 키 및 앱 시크릿 입력 금지.</small>
<label>JavaScript 키<input type="text" style="-webkit-text-security:disc" autocomplete="off" data-jskey></label>
<label>가이드 안내 페이지 · 공유 시점 기준<input readonly data-public type="url" placeholder="https://…"></label>
<button data-enable>설정 저장 및 SDK 준비</button> <button data-clearset>설정 지우기</button></details></div></div>`
const q=s=>app.querySelector(s),all=s=>[...app.querySelectorAll(s)]
const el=k=>q('[data-'+k+']')
let mode='book',normal='book'
let n=0,busy=false,w=null,water=[],events=[],failed={},rendered=''
const blank=()=>({slots:new Set(),weather:true,water:true,land:'',swell:'',fish:'',off:new Set(),photo:null,sign:'즐거운 바다 여행 되세요 🌊',kind:'결항',scope:'전 항차',cancel:new Set(),notice:{결항:{cause:'',extra:'',sorry:'이용에 불편을 드려 죄송합니다.'},상가:{cause:'',extra:'',sorry:'더 좋은 모습으로 찾아뵙겠습니다. 감사합니다.'}}})
const drafts=[blank(),blank()]
const draft=()=>drafts[n]
drafts.forEach((d,i)=>{d.from=d.to=date(i)})
const storagePrefix='udo.guide.slots.v1.'
function restoreSlots(d,day){
 d.slotDay=day
 if(example)return
 try{
 const item=localStorage.getItem(storagePrefix+day)
 if(item!==null){
 const saved=JSON.parse(item)
 if(Array.isArray(saved)){d.slots=new Set(slots.filter(t=>saved.includes(t)));d.source='이 브라우저에서 복원'}
 }
 }catch{d.source='저장 공간을 확인하세요'}
}
function saveSlots(){
 const d=draft()
 if(!example)try{
 localStorage.setItem(storagePrefix+d.slotDay,JSON.stringify([...d.slots]))
 d.source='이 브라우저에 자동 저장됨'
 }catch{d.source='자동 저장 실패 · 브라우저 저장 설정 확인'}
 draw()
}
drafts.forEach((d,i)=>restoreSlots(d,date(i)))
function rollover(){
 if(base===date(0)||!app.isConnected)return false
 const old=drafts.slice()
 base=date(0)
 for(let i=0;i<2;i++){
 const key=date(i)
 drafts[i]=old.find(x=>x.slotDay===key)||blank()
 if(!drafts[i].slotDay){drafts[i].from=drafts[i].to=key;restoreSlots(drafts[i],key)}
 days[i].textContent=dayLabel(i)
 }
 old.filter(x=>!drafts.includes(x)).forEach(clearPhoto)
 n=0;sendDay.value=sendDay.min=base;prepare()
 el('report').textContent='날짜 변경 · 기록 확인을 눌러 주세요.'
 el('result031').textContent=''
 water=[];events=[];w=null;sync();load()
 return true
}
const cancelButtons=[]
for(const t of slots){
 const b=document.createElement('button');b.textContent=t
 b.onclick=()=>{const set=draft().cancel;set.has(t)?set.delete(t):set.add(t);draw()}
 el('cslots').append(b);cancelButtons.push(b)
}
function switchMode(v){mode=v;if(v!=='alert')normal=v;sync()}
el('normal').onclick=()=>switchMode(normal)
for(const v of ['book','sight','alert'])el(v).onclick=()=>switchMode(v)
const noticeFields=['cause','extra','sorry']
for(const k of ['sign','kind','scope','from','to',...noticeFields]){
 el(k).oninput=()=>{const d=draft();(noticeFields.includes(k)?d.notice[d.kind]:d)[k]=el(k).value
 if(k==='kind')sync();else draw()}
}
function clearPhoto(d){if(d.photo)URL.revokeObjectURL(d.photo.url);d.photo=null;d.serial=(d.serial||0)+1}
el('remove').onclick=()=>{clearPhoto(draft());el('imgstatus').textContent='';draw()}
el('file').onchange=async()=>{
 const d=draft(),file=el('file').files[0];if(!file)return
 el('file').value=''
 const id=d.serial=(d.serial||0)+1
 let url=''
 try{
 if(!['image/png','image/jpeg','image/webp'].includes(file.type))throw Error()
 url=URL.createObjectURL(file);const img=new Image();img.src=url;await img.decode()
 if(!app.isConnected||id!==d.serial){URL.revokeObjectURL(url);return}
 clearPhoto(d);d.photo={url,name:file.name}
 if(d===draft()){el('imgstatus').textContent='';draw()}
 }catch{if(url)URL.revokeObjectURL(url);if(d===draft()&&id===d.serial)el('imgstatus').textContent='사진을 열 수 없습니다. JPG, PNG, WebP 파일을 확인해 주세요.'}
}
if(example){draft().slots=new Set(slots.slice(8,11));drafts[1].slots=new Set(slots.slice(1,5))}
el('future').onclick=()=>{el('futuretext').hidden=!el('futuretext').hidden}
const days=all('.days button')
days.forEach((b,i)=>{b.textContent=dayLabel(i);b.onclick=()=>{n=i;sync()}})
for(const t of slots){const b=document.createElement('button');b.textContent=t;b.onclick=()=>{if(rollover())return;const a=draft().slots;a.has(t)?a.delete(t):a.add(t);saveSlots()};el('booking').querySelector('.slots').append(b)}
el('all').onclick=()=>{if(rollover())return;draft().slots=new Set(slots);saveSlots()}
el('none').onclick=()=>{if(rollover())return;draft().slots.clear();saveSlots()}
for(const k of ['weather','water','land','swell','fish','intro','bye','end'])el(k).oninput=()=>{if(k in draft())draft()[k]=el(k).type==='checkbox'?el(k).checked:el(k).value;draw()}
function sync(){
const d=draft()
for(const k of ['sign','kind','scope','from','to'])el(k).value=d[k]
for(const k of noticeFields)el(k).value=d.notice[d.kind][k]
el('imgstatus').textContent=''
for(const k of ['weather','water','land','swell','fish'])el(k)[el(k).type==='checkbox'?'checked':'value']=draft()[k]
const host=el('events');host.replaceChildren()
for(const x of events.filter(e=>e.begins<=date(n)&&e.ends>=date(n))){
const l=document.createElement('label'),c=document.createElement('input');c.type='checkbox';c.checked=!draft().off.has(x.id)
c.onchange=()=>{c.checked?draft().off.delete(x.id):draft().off.add(x.id);draw()}
l.append(c,x.title);host.append(l)}
el('eventnote').textContent=busy?'조회 중…':failed.events?'이벤트 조회 실패 · 본문에서 제외했습니다.':host.children.length?'체크한 행사명만 포함합니다.':'해당 날짜에 등록된 현장 이벤트가 없습니다.'
draw()
}
function draw(){
const d=draft(),day=date(n),times=slots.filter(t=>d.slots.has(t))
const booking=mode==='book',sight=mode==='sight',alert=mode==='alert',dock=alert&&d.kind==='상가'
for(const k of ['book','sight','alert','normal'])el(k).setAttribute('aria-pressed',String(k==='normal'?!alert:k===mode))
q('.sub').hidden=alert
el('booking').hidden=!booking
all('[data-forbook]').forEach(e=>e.hidden=!booking)
el('sightbox').hidden=!sight;el('notice').hidden=!alert
el('period').hidden=!dock;el('cancel').hidden=dock
el('cslots').hidden=d.scope!=='일부 항차'
cancelButtons.forEach(b=>b.setAttribute('aria-pressed',String(d.cancel.has(b.textContent))))
const pic=el('pic')
pic.hidden=!sight||!d.photo
if(!pic.hidden){if(pic.src!==d.photo.url)pic.src=d.photo.url}else pic.removeAttribute('src')
el('filename').textContent=d.photo?.name||'선택한 사진 없음';el('remove').hidden=!d.photo
days.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===n)))
all('[data-booking] .slots button').forEach(b=>b.setAttribute('aria-pressed',String(d.slots.has(b.textContent))))
el('autosave').textContent=d.slotDay+' · '+(d.source||'선택하면 이 브라우저에 자동 저장')+' · 항차 공개는 별도'
el('count').textContent=times.length+'개 항차 선택'
const f=w?.forecast,stamp=Date.parse(f?.issued_at),ms=now()
const valid=f?.region==='12B10301'&&stamp<=ms&&ms-stamp<=43200000&&w?.forecast_log?.success===true&&Date.parse(f.collected_at)<=ms&&ms-Date.parse(f.collected_at)<=5400000
const rows=valid?f.periods.filter(p=>local(Date.parse(p.at)).startsWith(day)&&Date.parse(p.at)+p.hours*3600000>ms):[]
const brief=rows.map(p=>(p.hours===24?'종일':local(Date.parse(p.at)).slice(11,13)<'12'?'오전':'오후')+' '+p.text)
const lines=rows.map((p,i)=>brief[i]+' · '+p.wind+'풍 · 파고 '+p.min+'~'+p.max+'m')

el('weatherbox').hidden=!d.weather
q('.sky').textContent=busy?'예보 조회 중…':lines.length?'제주도동부앞바다\n'+lines.join('\n'):'예보 미확인 · 자동 문구 제외'
el('issued').textContent=failed.weather?'조회 실패 · 기상 자료를 확인해 주세요.':f&&Number.isFinite(stamp)?'발표 '+local(stamp).replace('T',' ')+' KST'+(!valid?' · 오류 또는 갱신 지연':''):'선택일 예보 없음'
const obs=water.find(r=>r.kind==='water'&&r.day===day)?.doc
const seen=[obs?.distance!=null?'수중 시야 '+obs.distance+'m':'',obs?.fish?'물고기 '+obs.fish:''].filter(Boolean).join(' · ')
el('vis').textContent=failed.water?'관측 조회 실패':seen||'선택일 관측 기록 없음'
const title=el('intro').value.trim(),label=dayLabel(n)
const parts=[(title.includes('{날짜}')?title.replaceAll('{날짜}',label):label+' '+title)+'\n'+(times.length?times.reduce((a,t,i)=>a+(i?(i%4?'  ·  ':'\n'):'')+t,''):'[예약 가능 항차를 선택해 주세요]')]
const badLand=d.land.includes('@')
{
const info=[!badLand&&d.land.trim()?'성산읍 날씨 · '+d.land.trim():'',d.weather&&brief.length?'제주도동부앞바다\n'+brief.join('\n'):''].filter(Boolean)
if(info.length)parts.push(info.join('\n'))
}
const notes=[d.water?seen:'',d.swell?'너울 '+d.swell:'',d.swell==='심함'?'멀미가 걱정되시는 분은 멀미약을 미리 챙겨 주세요.':'',d.fish.trim()].filter(Boolean)

const chosen=events.filter(e=>e.begins<=day&&e.ends>=day&&!d.off.has(e.id))
if(chosen.length)parts.push('🎁 현장 이벤트\n'+chosen.map(e=>'• '+e.title).join('\n'))
parts.push([el('bye').value.trim(),el('end').value.trim()].filter(Boolean).join('\n'))
rendered=parts.filter(Boolean).join('\n\n')
let block=!d.land.trim()?'성산읍 날씨를 입력해 주세요.':badLand?'성산읍 날씨에 이메일이 있습니다. 지우고 다시 확인해 주세요.':!times.length?'예약 가능 항차를 선택해 주세요.':''
if(sight){
 block=!notes.length&&!d.photo?'관측값, 전달사항 또는 사진을 추가해 주세요.':''
 rendered=[label+' 우도잠수함 '+(seen&&d.water?'수중 시야 안내':'추가 안내'),notes.join('\n'),d.sign.trim()].filter(Boolean).join('\n\n')
}
if(alert){
 const a=d.notice[d.kind],selected=slots.filter(t=>d.cancel.has(t))
 const scope=d.scope==='일부 항차'?selected.join(' · '):d.scope
 block=dock?(!d.from||!d.to||d.from>d.to?'상가 기간을 확인해 주세요.':''):!scope?'결항 항차를 선택해 주세요.':''
 const when=d.from===d.to?d.from:d.from+' ~ '+d.to
 rendered=['[우도잠수함 '+d.kind+' 안내]',dock?'선박 상가로 아래 기간 동안 운항을 쉽니다.\n'+when:label+' '+(scope||'[항차 선택]')+' 결항을 안내드립니다.',a.cause.trim()?'사유 · '+a.cause.trim():'',a.extra.trim(),a.sorry.trim()].filter(Boolean).join('\n\n')
}
q('.copy').textContent=sight&&d.photo?'문구만 복사 · 사진 별도 첨부':alert?d.kind+' 안내 복사':'안내문 복사'
q('.bubble').textContent=rendered
el('date').textContent=dock?'상가 기간 안내':label
el('length').textContent=rendered.length+'자'
q('.copy').disabled=busy||!!block||base!==date(0)
syncShare()
if(block)el('shareinfo').textContent=block
el('fallback').hidden=true
q('[role=status]').textContent=base!==date(0)?'날짜가 바뀌었습니다. 페이지를 다시 열어 주세요.':block?block:busy?'조회 중…':booking&&d.weather&&!lines.length?'해상예보가 빠졌습니다. 내용을 확인해 주세요.':'복사 전 날짜와 내용을 확인해 주세요.'
}
q('.copy').onclick=async()=>{
const prior=rendered;draw();if(q('.copy').disabled||prior!==rendered){q('[role=status]').textContent='내용이 바뀌었습니다. 확인 후 다시 복사해 주세요.';return}
const msg=q('[role=status]')
try{await navigator.clipboard.writeText(rendered);msg.textContent='복사 완료 · 카카오톡에 붙여넣어 주세요.'}
catch{const t=el('fallback');t.hidden=false;t.value=rendered;t.focus();t.select();msg.textContent='선택된 내용을 Ctrl+C 또는 길게 눌러 복사해 주세요.'}
}
async function load(){
if(busy||!app.isConnected)return
const requestDay=base;busy=true;el('reload').disabled=true;sync()
const results=await Promise.allSettled([
db.rpc('udo_weather_home_025'),
... [0,1].map(i=>db.rpc('udo_workspace_action',{p_action:'list',p_day:date(i),p_kind:null,p_doc:null})),
db.from('udo_ops_feed03').select('id,title,begins,ends').eq('kind','event').lte('begins',date(1)).gte('ends',date(0)).order('begins'),drafts.some(d=>!d.source)&&!example?db.rpc('udo_plan031_staff',{op:'read'}):null])
if(!app.isConnected)return
const get=i=>results[i].value?.error?null:results[i].value?.data
if(requestDay!==base){busy=false;load();return}
const planData=get(4)
drafts.forEach((d,i)=>{
 const published=planData?.[i?'tomorrow':'today']
 if(!d.source&&Array.isArray(published)){d.slots=new Set(slots.filter(t=>published.includes(t)));d.source='공개 목록에서 불러옴'}
})
w=get(0);water=[...(get(1)||[]),...(get(2)||[])]
drafts.forEach((d,i)=>{d.swell=water.find(r=>r.kind==='water'&&r.day===date(i))?.doc?.swell||''})
events=(get(3)||[]).filter(x=>/^\[현장\]\s*\S/.test(x.title)).map(x=>({...x,title:x.title.replace(/^\[현장\]\s*/, '')}))
failed={weather:!w,water:!get(1),events:!get(3)}
busy=false;el('reload').disabled=false;sync()
}
let state='미설정',ready=false,publicUrl='',key='',pending=false
const msg=k=>el('sharemsg').textContent=k
const shareBtn=el('kakao')
function syncShare(){
 const len=rendered.length
 shareBtn.disabled=q('.copy').disabled||!ready||len>200
 el('native').hidden=!navigator.share
 el('native').disabled=q('.copy').disabled
 el('shareinfo').textContent=state+' · '+len+'/200'+(len>200?' · '+(len-200)+'자 줄이거나 전체 문구를 복사해 주세요.':'')+(mode==='sight'&&draft().photo?' · 사진 별도 첨부':'')
}
function storeSettings(){
 if(pending)return
 const raw=el('public').value='https://udo-seaworld.github.io/udo-data-center/guide.html',candidate=el('jskey').value.trim()
 if(!/^[0-9a-f]{32}$/i.test(candidate)){msg('카카오 앱의 JavaScript 키를 확인해 주세요.');return}
 let url
 try{url=new URL(raw);if(url.protocol!=='https:'||url.username||url.password||url.search||url.hash||/dashboard|admin|supabase\.co/i.test(url.href))throw Error()}catch{msg('계정 정보나 쿼리 없는 공개 HTTPS 안내 주소를 입력해 주세요.');return}
 if(window.Kakao?.isInitialized()&&candidate!==key){msg('키를 변경하려면 설정을 지우고 새로고침해 주세요.');return}
 key=candidate;publicUrl=url.href;ready=false;pending=true;state='SDK 로드 중';syncShare()
 const fail=()=>{pending=false;state='연결 확인 필요';syncShare();msg('SDK를 불러오지 못했습니다. 네트워크와 키를 확인해 주세요.')}
 const init=()=>{try{
 const api=window.Kakao
 if(!api.isInitialized())api.init(key)
 if(!api.isInitialized()||!api.Share?.sendDefault)throw Error()
 pending=false;ready=true;state='공유 창 열기 준비'
 try{localStorage.setItem('udo.kakao.share',JSON.stringify([key,publicUrl]))}catch{}
 el('settings').open=false;msg('첫 시험은 나와의 채팅을 선택하세요.');syncShare()
 }catch{fail()}}
 if(window.Kakao)return init()
 const script=document.createElement('script')
 script.src='https://t1.kakaocdn.net/kakao_js_sdk/2.8.5/kakao.min.js'
 script.crossOrigin='anonymous';script.onload=init;script.onerror=fail;document.head.append(script)
}
el('enable').onclick=storeSettings
el('clearset').onclick=()=>{if(pending)return;try{localStorage.removeItem('udo.kakao.share')}catch{}el('jskey').value='';ready=false;state='미설정';syncShare();msg('저장 설정을 지웠습니다. 다른 앱 키 사용 전 새로고침해 주세요.')}
function checkShare(){
 const before=rendered;draw()
 if(q('.copy').disabled||before!==rendered){msg('변경된 안내문을 다시 확인해 주세요.');return false}
 return true
}
shareBtn.onclick=async()=>{
 if(!checkShare()||shareBtn.disabled)return
 try{
 const u=new URL(publicUrl),d=draft(),day=date(n)
 const sight=mode==='sight'
 u.searchParams.set('tab',sight?'sight':'service')
 if(sight||mode==='book'){
 u.searchParams.set('day',day)
 u.searchParams.set('sent',local(now()).slice(0,16))
 }
 if(mode==='book')u.searchParams.set('times',[...d.slots].sort().join(','))
 await window.Kakao.Share.sendDefault({objectType:'text',text:rendered,buttonTitle:sight?'오늘 시야 보기':'운항 안내 보기',link:{webUrl:u.href,mobileWebUrl:u.href}})
 msg('카카오톡에서 대상과 전송 결과를 확인해 주세요. 창이 안 열리면 팝업 설정을 확인하세요.')
 }catch{msg('공유 요청 실패 · 앱 키와 도메인 등록 상태를 확인해 주세요.')}
}
el('native').onclick=async()=>{
 if(!checkShare())return
 try{await navigator.share({text:rendered});msg('선택한 앱에서 전송 여부를 확인해 주세요.')}catch(e){msg(e.name==='AbortError'?'공유를 취소했습니다.':'기기 공유를 열 수 없습니다. 문구를 복사해 주세요.')}
}
el('public').value='https://udo-seaworld.github.io/udo-data-center/guide.html';try{const pair=JSON.parse(localStorage.getItem('udo.kakao.share'));if(pair){[el('jskey').value,el('public').value]=pair;key=pair[0];storeSettings()}}catch{}

el('reload').onclick=load
const labels034={newyear:'☀️ 1월 1일',seol:'🧧 설날',moon:'🌕 추석',xmas:'🎄 크리스마스'}
async function cards034(){
 const host=el('cards')
 if(host.children.length)return
 el('hmsg').textContent='불러오는 중…'
 try{
 const {data,error}=await db.rpc('udo_greetings034',{})
 if(error||!Array.isArray(data))throw Error()
 el('hmsg').textContent=''
 for(const item of data){
 const card=document.createElement('div')
 card.className='group'
 card.innerHTML='<div class="line"><b></b><label><input type="checkbox"><span></span></label></div><small></small><textarea rows="6" maxlength="200"></textarea><button>설정 저장</button> <button>문구 복사</button><small role="status"></small>'
 const [on,body]=card.querySelectorAll('input,textarea'),[save,copy]=card.querySelectorAll('button'),note=card.lastChild
 card.querySelector('b').textContent=labels034[item.code]
 card.querySelector('small').textContent=(item.day?'다음 기념일 '+item.day:'달력 갱신 필요')+(item.last?' · 최근 시험 '+item.last:'')
 body.value=item.body;on.checked=item.enabled
 function show(){card.querySelector('span').textContent=on.checked?'ON':'OFF'}
 show()
 body.oninput=on.onchange=()=>{show();note.textContent='변경 내용 미저장'}
 copy.onclick=async()=>{try{await navigator.clipboard.writeText(body.value);note.textContent='문구 복사 완료 · 전송되지 않음'}catch{body.select();note.textContent='선택한 문구를 직접 복사하세요.'}}
 save.onclick=async()=>{
 if(!body.value.trim()){note.textContent='문구를 입력하세요.';return}
 save.disabled=on.disabled=body.disabled=true
 try{
 const r=await db.rpc('udo_greetings034',{p_code:item.code,p_on:on.checked,p_body:body.value.trim()})
 if(r.error)throw r.error
 note.textContent=on.checked?'ON 저장 · 기념일 공개 및 자정 시험 기록':'OFF 저장 · 시험 중지'
 }catch{note.textContent='저장 실패 · 다시 확인하세요.'}
 finally{save.disabled=on.disabled=body.disabled=false}
 }
 host.append(card)
 }
 }catch{el('hmsg').textContent='034 SQL 적용과 직원 권한을 확인하고 다시 열어 주세요.'}
}
el('holidays').ontoggle=()=>{if(el('holidays').open)cards034()}
const clock=all('[data-plan] input[type=time]')
const sendDay=el('sendday'),pick=el('kind031'),out=el('text031')
sendDay.value=sendDay.min=base
function prepare(){
 const k=pick.selectedIndex,dt=sendDay.value,tm=clock[[0,2,1][k]].value
 el('copied031').textContent=''
 if(!dt||dt<date(0)||!tm){out.value='';el('when031').textContent='발송 날짜와 시간을 확인하세요.';return}
 const target=new Date(Date.parse(dt+'T00:00:00Z')+(k===2?86400000:0)).toISOString().slice(0,10)
 el('when031').textContent=k===1?'시야는 관측 완료 후 직접 공유하세요. 카톡 자체 예약은 관측값을 기다리지 않습니다.':dt+' '+tm+' KST'+(dt+'T'+tm<=local(now())?' · 이미 지난 시간입니다':'')
 out.value=target.slice(5).replace('-','월 ')+'일 우도잠수함 '+(k===1?'수중 시야와 너울을 확인해 주세요. 미등록 시 관측 대기로 표시됩니다.':'예약 가능 항차를 확인해 주세요. 예약은 필수입니다. 064-784-2333')+'\nhttps://udo-seaworld.github.io/udo-data-center/guide.html?tab='+(k===1?'sight&for=':'service&for=')+target
}
for(const field of [...clock,sendDay,pick])field.addEventListener('input',prepare)
el('copy031').onclick=async()=>{prepare();if(!out.value||el('when031').textContent.includes('지난'))return;try{await navigator.clipboard.writeText(out.value);el('copied031').textContent='복사 완료 · 카톡에서 예약을 완료하세요.'}catch{out.select();el('copied031').textContent='선택된 문구를 복사하세요.'}}
let working=false
async function plan(op,args=null,target=null){
 if(working)return
 working=true
 const status=el('result031')
 try{
 const {data:r,error}=await db.rpc('udo_plan031_staff',{op,args,target})
 if(error||!r?.times)throw error||Error('031 SQL 적용 확인 필요')
 if(op==='read'||op==='save')clock.forEach((c,i)=>c.value=r.times[[0,3,1][i]])
 el('report').textContent=[r.active?'시험 실행 중 · 카톡 미발송':'시험 중지 · 카톡 미발송','금일 공개  '+(r.today?.join(' · ')||'없음'),'명일 공개  '+(r.tomorrow?.join(' · ')||'없음'),...(r.runs||[]).map(x=>x.at_kst.slice(5,16).replace('T',' ')+' '+x.body)].join('\n')
 status.textContent=op==='publish'?target+' 공개 내용 변경 완료':op==='save'?'시간 저장 완료 · 실제 전송 없음':'설정 확인 완료'
 prepare()
 }catch(e){status.textContent='설정 확인 필요 · '+e.message}finally{working=false}
}
el('plan').ontoggle=()=>{if(el('plan').open){prepare();plan('read')}}
el('start031').onclick=()=>plan('save',[clock[0].value,clock[2].value,'23:59',clock[1].value])
el('stop031').onclick=()=>plan('stop')
el('read031').onclick=()=>plan('read')
for(const hide of [true,false])el(hide?'hide031':'put031').onclick=()=>{
 const list=hide?[]:[...draft().slots].sort()
 if(base!==date(0)||mode!=='book'||(!hide&&!list.length)){el('result031').textContent='오늘 화면에서 예약 가능한 시간 탭과 항차를 확인하세요.';return}
 if(confirm(date(n)+' '+(hide?'전체 항차를 내릴까요?':list.join(' · ')+' 로 공개 목록을 교체할까요?')))plan('publish',list,date(n))
}
load()
const timer=setInterval(()=>{if(!document.hidden&&!rollover())load()},60000)
const midnight=setInterval(rollover,1000)
document.addEventListener('visibilitychange',rollover)
app.addEventListener('click',e=>{if(rollover()){e.preventDefault();e.stopImmediatePropagation()}},true)
const observer=new MutationObserver(()=>{if(!app.isConnected){clearInterval(timer);clearInterval(midnight);document.removeEventListener("visibilitychange",rollover);drafts.forEach(clearPhoto);observer.disconnect()}})
observer.observe(document.body,{childList:true,subtree:true})
}