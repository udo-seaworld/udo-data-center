// UDO 072 — read-only reservation status, explicit staff selection, manual sharing.
import {mount as mountCounts} from './counts072.js?v=20261230black072'
export const labels={open:'예약 가능',recruit:'모객 중',near:'마감 임박',full:'예약 마감',unknown:'예약 확인 중',zero:'개설 확인',excluded:'안내 제외'}
export const guideURL='https://udo-seaworld.github.io/udo-data-center/guide.html?tab=service'
export const arrivalURL='https://udo-seaworld.github.io/udo-data-center/arrival-map.html'
export const dayAt=(offset=0)=>new Date(Date.now()+32400000+offset*86400000).toISOString().slice(0,10)
const validTime=t=>typeof t==='string'&&/^([01]\d|2[0-3]):[0-5]\d$/.test(t)
const allowed=new Set(['open','recruit','near'])
const sessionDrafts=new Map()
const fmt=value=>{const n=Date.parse(value);return Number.isFinite(n)?new Date(n+32400000).toISOString().slice(0,16).replace('T',' ')+' KST':'미확인'}
const defaults=[{hello:'',extra:'',bye:'감사합니다.'},{hello:'안녕하세요. 우도잠수함 예약실입니다.',extra:'',bye:'감사합니다.'}]
export function validate(data,target){
 if(!data||data.day!==target||typeof data.ready!=='boolean'||!Array.isArray(data.slots)||data.slots.length>30)throw Error('날짜 또는 자료 검증 실패')
 const seen=new Set()
 for(const row of data.slots){
  if(!row||!validTime(row.time)||!['open','recruit','near','full','unknown'].includes(row.state)||seen.has(row.time))throw Error('항차 자료 검증 실패')
  seen.add(row.time)
 }
 return data
}
export function canSelect(data){
 // Pending sight is not a blocker for a reservation-only message.
 return !!data&&data.snapshot_ok===true&&Number(data.notice??0)===0&&
 (data.ready===true||/^운항부 시야 입력 대기[.\s]*$/.test(String(data.reason||'').trim()))
}
export function normalizeCounts(data,record){
 // Never combine counts from a different revision or unverified snapshot.
 if(!record?.snapshot_ok||!data||data.rev!==record.snapshot_rev||!Array.isArray(data.rows)||data.rows.length!==10)return null
 const rows=data.rows
 if(rows.some((r,i)=>!Array.isArray(r)||r.length!==4||r[0]!==i+1||!validTime(r[1])||r[2]!==54||!Number.isInteger(r[3])||r[3]<0||r[3]>54||(i>0&&rows[i-1][1]>=r[1])))return null
 return rows
}
export function available(data){
 return canSelect(data)?data.slots.filter(x=>allowed.has(x.state)).sort((a,b)=>a.time.localeCompare(b.time)):[]
}
export function reconcile(data,choices){
 const keep=new Map()
 for(const x of available(data))if(choices.get(x.time)===x.state)keep.set(x.time,x.state)
 return keep
}
export function message(data,choices,offset=0,phrases=defaults[offset]){
 const selected=available(data).filter(x=>choices.get(x.time)===x.state)
 if(!selected.length)return ''
 const date=Number(data.day.slice(5,7))+'월 '+Number(data.day.slice(8,10))+'일'
 const groups=['open','recruit','near'].map(s=>[s,selected.filter(r=>r.state===s).map(r=>r.time)]).filter(([,a])=>a.length)
 const lines=groups.map(([s,a])=>labels[s]+' '+a.join(' / '))
 if(groups.some(([s])=>s==='recruit'))lines.push('모객 중 항차는 추가 예약 상황에 따라 미운항될 수 있습니다.')
 if(offset===1)lines.push('내일 오전 현장 확인 후 다시 안내드리겠습니다.')
 return [phrases.hello.trim(),date+' '+(offset?'명일':'금일')+' 예약 가능 시간 안내\n'+lines.join('\n'),phrases.extra.trim(),phrases.bye.trim()].filter(Boolean).join('\n\n')
}
export function office072(root,db,viewer=false,options={}){
 let offset=options.offset===1?1:0,record=null,counts=null,choices=new Map(),busy=false,seq=0,lastPaint=0,closed=false,kakaoBusy=false,keyInUse='',needsReload=false,countsHost=null
 const canPrivate=options.privateCounts===true&&!viewer
 const bridge=canPrivate&&options.bridge===true
 const phrases=defaults.map(x=>({...x}))
 try{const p=JSON.parse(localStorage.getItem('udo.office068.phrases'));if(Array.isArray(p))for(let i=0;i<2;i++)for(const k of ['hello','extra','bye'])if(typeof p[i]?.[k]==='string')phrases[i][k]=p[i][k].slice(0,k==='extra'?160:100)}catch{}
 if(phrases[0].bye==='즐거운 바다 여행 되세요 🌊')phrases[0].bye='감사합니다.'
 root.innerHTML=`<section class="o72">
 <div class="o72top"><div class="o72tabs"><button type="button" data-o72-day="0">금일 예약 톡</button><button type="button" data-o72-day="1">명일 예약 톡</button></div><button type="button" data-o72-refresh>전산 자료 다시 조회</button></div>
 <div class="o72layout"><div class="o72left">
 <section class="o72panel"><div class="o72heading"><h2>항차 선택</h2><b data-o72-date></b></div>
 <div class="o72source" data-o72-source role="status">전산 자료 조회 중…</div>
 <div class="o72bar"><span data-o72-selected>0개 선택</span><button data-o72-clear type="button">전체 OFF</button></div>
 <div class="o72slots" data-o72-slots></div><p data-o72-note>ON으로 선택한 항차만 발송 문구에 포함됩니다.</p>
 ${bridge?'<details class="o72bridge" data-o72-bridge><summary>전산에서 직접 불러오기</summary><div data-o72-counts-host></div></details>':''}
 </section>
 <details class="o72panel o72phrases"><summary>안내 멘트 편집</summary><label>인사말<textarea data-o72-hello maxlength="100" rows="1"></textarea></label><label>추가 전달사항<textarea data-o72-extra maxlength="160" rows="2"></textarea></label><label>마무리 멘트<textarea data-o72-bye maxlength="100" rows="1"></textarea></label><button type="button" data-o72-reset>기본 문구 복원</button></details>
 </div><div class="o72right"><section class="o72panel"><div class="o72heading"><h2>카카오톡 발송 문구</h2><small>미리보기</small></div>
 <div class="o72chat"><div class="o72sender"><b>UDO</b> 씨월드 우도잠수함</div><div class="o72bubble"><div data-o72-message>항차를 선택해 주세요.</div><div class="o72guide" data-o72-guide hidden></div></div></div>
 <div class="o72meta"><small data-o72-length></small><small data-o72-date2></small></div>
 <button type="button" class="o72kakao" data-o72-kakao disabled>카카오톡 공유 창 열기</button>
 <div class="o72actions"><button type="button" data-o72-copy disabled>안내문 복사</button><button type="button" data-o72-native disabled>기기 공유</button></div>
 <p data-o72-status role="status" class="o72status"></p><details data-o72-settings><summary>카카오 공유 설정</summary><label>JavaScript 키<input type="password" data-o72-key maxlength="32" autocomplete="off"></label><div class="o72actions"><button data-o72-connect type="button">설정 저장 및 연결</button><button data-o72-disconnect type="button">설정 지우기</button></div><small data-o72-connection role="status"></small></details>
 </section></div></div></section>`
 const el=n=>root.querySelector('[data-o72-'+n+']')
 const active=()=>!closed&&root.isConnected
 const status=(x='')=>el('status').textContent=x
 const link=()=>offset?arrivalURL:guideURL
 const linkName=()=>offset?'매표소·승선신고서 안내':'운항 안내 · 매표소 위치'
 const current=()=>message(record,choices,offset,phrases[offset])
 function remember(){if(record?.day)sessionDrafts.set(record.day,new Map(choices));for(const d of sessionDrafts.keys())if(d!==dayAt(0)&&d!==dayAt(1))sessionDrafts.delete(d)}
 function fields(){for(const k of ['hello','extra','bye']){el(k).value=phrases[offset][k];el(k).disabled=viewer}el('reset').disabled=viewer}
 function savePhrases(){try{localStorage.setItem('udo.office068.phrases',JSON.stringify(phrases))}catch{}}
 function controls(){
  const body=current(),can=!!body&&!viewer&&!busy
  el('copy').disabled=!can;el('native').disabled=!can||typeof navigator.share!=='function'
  el('kakao').disabled=!can||body.length>200||needsReload||!window.Kakao?.isInitialized?.()
  el('clear').disabled=viewer||!choices.size||busy
  el('settings').hidden=viewer
  el('connection').textContent=needsReload?'키 변경 전 새로고침 필요':kakaoBusy?'연결 중…':window.Kakao?.isInitialized?.()?'카카오톡 공유 연결됨':'카카오톡 공유 미연결'
  el('refresh').disabled=busy
 }
 function draw(){
  const body=current()
  el('message').textContent=body||(!record?'전산 자료를 조회해 주세요.':!canSelect(record)?(record.reason||'전산 자료 확인 필요'):'ON으로 안내할 항차를 선택해 주세요.')
  el('guide').hidden=!body;el('guide').textContent=linkName()
  el('length').textContent=body?body.length+' / 200자'+(body.length>200?' · 카카오 공유 길이 초과':''):''
  el('selected').textContent=choices.size+'개 선택'
  controls()
 }
 function paintRows(){
  const host=el('slots');host.replaceChildren()
  const published=new Map((record?.slots||[]).map(r=>[r.time,r]))
  const rows=counts?counts.map(r=>({...published.get(r[1]),time:r[1],state:published.get(r[1])?.state||(r[3]===0?'zero':'excluded'),count:r[3]})):[...published.values()]
  if(!rows.length){host.textContent='조회된 안내 항차가 없습니다.';return}
  for(const r of rows.sort((a,b)=>a.time.localeCompare(b.time))){
   const b=document.createElement('button'),on=choices.get(r.time)===r.state,enabled=canSelect(record)&&allowed.has(r.state)&&!viewer
   b.type='button';b.className='o72slot';b.dataset.code=r.state;b.setAttribute('aria-pressed',String(on));b.disabled=!enabled
   const t=document.createElement('strong');t.textContent=r.time
   const s=document.createElement('span');s.className='o72state';s.textContent=labels[r.state]
   const c=document.createElement('span');c.className='o72toggle';c.textContent=on?'ON':'OFF'
   b.append(t,s);if(Number.isInteger(r.count)){const n=document.createElement('small');n.textContent='전산 '+r.count+' / 54명';b.append(n)}b.append(c)
   b.onclick=()=>{if(busy||!enabled)return;if(choices.has(r.time))choices.delete(r.time);else choices.set(r.time,r.state);remember();paintRows();draw()}
   host.append(b)
  }
 }
 function paint(data,raw){
  record=data;counts=normalizeCounts(raw,data);lastPaint=Date.now()
  const old=sessionDrafts.get(data.day)||new Map()
  choices=reconcile(data,old);remember()
  el('date').textContent=data.day;el('date2').textContent=data.day
  el('source').textContent=data.snapshot_ok?'전산 저장 '+fmt(data.snapshot_saved)+(canSelect(data)?' · 항차별 수동 선택':' · '+(data.reason||'운항 상태 확인 필요')):'전산 자료 없음 · 해당 날짜를 불러와 저장하세요.'
  el('note').textContent=viewer?'조회 전용 계정입니다.':'선택한 항차만 공유됩니다. 마감·보류·미확인 항차는 선택할 수 없습니다.'+(old.size>choices.size?' 변경된 항차는 OFF 처리했습니다.':'')
  paintRows();draw()
 }
 async function read(quiet=false){
  if(busy&&quiet)return
  const target=dayAt(offset),id=++seq;busy=true;controls()
  if(!quiet){status('');el('source').textContent='전산 자료 조회 중…'}
  try{
   const {data,error}=await db.rpc('udo_share068',{target})
   if(error)throw error
   validate(data,target)
   let raw=null
   if(canPrivate&&data.snapshot_ok)try{const res=await db.rpc('udo_counts063',{p_day:target});if(!res.error)raw=res.data}catch{}
   if(id!==seq||!active()||target!==dayAt(offset))return
   paint(data,raw);if(!quiet)status('')
  }catch(e){if(id===seq&&active()){record=null;counts=null;choices=new Map();sessionDrafts.delete(target);el('slots').replaceChildren();el('source').textContent='전산 자료 조회 실패';draw();status('다시 조회해 주세요. '+(e?.message||''))}}
  finally{if(id===seq&&active()){busy=false;controls()}}
 }
 function mountBridge(){
  if(!bridge)return
  const host=el('counts-host');if(!host)return
  // Opening a new mode destroys the old mount and its event/timer handlers.
  const child=document.createElement('div');host.replaceChildren(child);countsHost=child
  mountCounts(child,db,{initialDay:dayAt(offset),onStored:()=>{if(active()&&child.isConnected){record=null;choices=new Map();paintRows();draw();read()}}})
 }
 function pick(i){
  offset=i===1?1:0;options.onMode?.(offset);seq++;busy=false;record=null;counts=null;choices=new Map();status('')
  for(const b of root.querySelectorAll('[data-o72-day]')){b.setAttribute('aria-pressed',String(+b.dataset.o72Day===offset))}
  el('date').textContent=dayAt(offset);el('date2').textContent=dayAt(offset);el('slots').replaceChildren();fields();draw()
  if(bridge){el('bridge').open=false;el('counts-host').replaceChildren()}
  read()
 }
 function fresh(){
  if(viewer||busy||!current()||record?.day!==dayAt(offset)||Date.now()-lastPaint>45000){status('최신 항차를 다시 조회하고 선택 내용을 확인해 주세요.');return false}
  return true
 }
 function copyText(body){return body+'\n\n['+linkName()+']\n'+link()}
 el('copy').onclick=async()=>{
  if(!fresh())return
  const body=current(),target=record.day,rev=record.snapshot_rev,mode=offset,fingerprint=JSON.stringify([...choices])
  try{
   const {data,error}=await db.rpc('udo_share068',{target});if(error)throw error;validate(data,target)
   if(!active()||mode!==offset||record?.day!==target)return
   const checked=reconcile(data,choices)
   if(data.snapshot_rev!==rev||JSON.stringify([...choices])!==fingerprint||checked.size!==choices.size||message(data,checked,offset,phrases[offset])!==body){await read();status('자료 또는 선택이 변경되었습니다. 최신 문구를 확인한 뒤 다시 눌러 주세요.');return}
   await navigator.clipboard.writeText(copyText(body));status('복사 완료 · 카카오톡에서 붙여넣어 주세요.')
  }catch{status('복사 또는 최신 자료 확인 실패 · 다시 조회해 주세요.')}
 }
 el('native').onclick=async()=>{if(!fresh())return;try{await navigator.share({text:copyText(current())});status('공유창에서 전송 여부를 확인해 주세요.')}catch(e){status(e.name==='AbortError'?'공유 취소':'기기 공유를 열 수 없습니다. 안내문 복사를 사용하세요.')}}
 el('kakao').onclick=async()=>{if(!fresh()||needsReload||current().length>200||!window.Kakao?.isInitialized?.())return;try{await window.Kakao.Share.sendDefault({objectType:'text',text:current(),buttonTitle:linkName(),link:{webUrl:link(),mobileWebUrl:link()}});status('카카오톡 공유창에서 받는 분과 발송 결과를 확인하세요.')}catch{status('공유창 연결 실패 · 카카오 설정 또는 팝업을 확인하세요.')}}
 function connect(key,save=true){
  if(viewer||kakaoBusy||needsReload)return
  if(!/^[0-9a-f]{32}$/i.test(key)){el('connection').textContent='JavaScript 키 32자리를 확인하세요.';return}
  if(window.Kakao?.isInitialized?.()&&keyInUse&&keyInUse!==key){el('connection').textContent='기존 설정을 지운 뒤 새로고침해 주세요.';return}
  kakaoBusy=true;el('connect').disabled=true;controls()
  const finish=(ok,msg)=>{kakaoBusy=false;if(!active())return;el('connect').disabled=false;controls();el('connection').textContent=msg;if(ok){keyInUse=key;if(save)try{localStorage.setItem('udo.kakao.share',JSON.stringify([key,guideURL.split('?')[0]]))}catch{}}}
  const init=()=>{try{const api=window.Kakao;if(!api?.isInitialized?.())api.init(key);if(!api.isInitialized()||!api.Share?.sendDefault)throw Error();finish(true,'카카오톡 공유 연결됨')}catch{finish(false,'연결 실패 · 앱 키와 도메인을 확인하세요.')}}
  if(window.Kakao){init();return}
  const script=document.createElement('script');script.src='https://t1.kakaocdn.net/kakao_js_sdk/2.8.5/kakao.min.js';script.crossOrigin='anonymous';script.onload=init;script.onerror=()=>{script.remove();finish(false,'SDK 연결 실패 · 인터넷을 확인하세요.')};document.head.append(script)
 }
 el('connect').onclick=()=>connect(el('key').value.trim())
 el('disconnect').onclick=()=>{if(viewer||kakaoBusy)return;try{localStorage.removeItem('udo.kakao.share')}catch{}el('key').value='';try{if(window.Kakao?.isInitialized?.())window.Kakao.cleanup?.()}catch{}needsReload=!!window.Kakao?.isInitialized?.();if(!needsReload)keyInUse='';controls()}
 if(!viewer)try{const s=JSON.parse(localStorage.getItem('udo.kakao.share'));if(Array.isArray(s)&&typeof s[0]==='string'&&/^[0-9a-f]{32}$/i.test(s[0])){el('key').value=s[0];keyInUse=s[0];connect(s[0],false)}}catch{}
 for(const k of ['hello','extra','bye'])el(k).oninput=()=>{if(viewer)return;phrases[offset][k]=el(k).value;savePhrases();draw()}
 el('reset').onclick=()=>{if(viewer)return;phrases[offset]={...defaults[offset]};fields();savePhrases();draw()}
 el('clear').onclick=()=>{if(viewer)return;choices.clear();remember();paintRows();draw()}
 el('refresh').onclick=()=>read()
 for(const b of root.querySelectorAll('[data-o72-day]'))b.onclick=()=>pick(+b.dataset.o72Day)
 if(bridge)el('bridge').ontoggle=()=>{if(el('bridge').open&&!el('counts-host').firstChild)mountBridge()}
 pick(offset)
 const timer=setInterval(()=>{if(!active()){closed=true;clearInterval(timer);return}if(!document.hidden)read(true)},15000)
 return {pick,read}
}
