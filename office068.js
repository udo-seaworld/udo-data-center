const labels={open:'예약 가능',recruit:'모객 중',near:'마감 임박',full:'예약 마감',unknown:'예약 확인 중'}
// UDO 068.4 — dashboard share text only; 2026-12-23 pre-observation manual share.
// Only the verified current public board may supply pre-observation departure times.
const validSlotTime=t=>typeof t==='string'&&/^([01]\d|2[0-3]):[0-5]\d$/.test(t)
function pendingSightDraft(data,board,target){
 if(data?.day!==target||data.ready!==false||!/^운항부 시야 입력 대기[.\s]*$/.test(String(data.reason||'').trim()))return data
 if(board?.day!==target||Number(board.notice)!==0||!Array.isArray(board.slots))return data
 const rows=board.slots.filter(x=>x&&validSlotTime(x.time)&&Object.hasOwn(labels,x.state)).sort((a,b)=>a.time.localeCompare(b.time))
 const groups=['open','recruit','near'].map(state=>[state,[...new Set(rows.filter(x=>x.state===state).map(x=>x.time))]]).filter(([,times])=>times.length)
 // Do not announce a bookable slot when only closed/unknown slots are published.
 if(!groups.length)return data
 const lines=groups.map(([state,times])=>labels[state]+' '+times.join(' / '))
 const date=Number(target.slice(5,7))+'월 '+Number(target.slice(8,10))+'일'
 const body=[date+' 금일 예약 가능 시간',...lines,...(groups.some(([state])=>state==='recruit')?['모객 중 항차는 추가 예약 상황에 따라 미운항될 수 있습니다.']:[]),'수중 시야 확인 중입니다. 관측 결과는 가이드에서 확인해 주세요.'].join('\n')
 return {...data,ready:true,body,slots:rows,preObservation:true}
}
const arrivalURL='https://udo-seaworld.github.io/udo-data-center/arrival-map.html'
const guideURL='https://udo-seaworld.github.io/udo-data-center/guide.html?tab=service'
const dayAt=(offset=0)=>new Date(Date.now()+32400000+offset*86400000).toISOString().slice(0,10)
const formatKST=value=>{const n=Date.parse(value);return Number.isFinite(n)?new Date(n+32400000).toISOString().slice(0,16).replace('T',' ')+' KST':'미확인'}
export function office068(root,db,viewer=false){
 let dayOffset=0,record=null,busy=false,seq=0,closed=false,lastPaint=0,kakaoBusy=false,activeKey='',requiresReload=false
 const defaults=[{hello:'',extra:'',bye:'즐거운 바다 여행 되세요 🌊'},{hello:'안녕하세요. 우도잠수함 예약실입니다.',extra:'',bye:'감사합니다.'}]
 const phrases=defaults.map(x=>({...x}))
 try{const stored=JSON.parse(localStorage.getItem('udo.office068.phrases'));if(Array.isArray(stored))for(let i=0;i<2;i++)for(const k of ['hello','extra','bye'])if(typeof stored[i]?.[k]==='string')phrases[i][k]=stored[i][k].slice(0,k==='extra'?160:100)}catch{}
 function composed(body=record?.body,mode=dayOffset){
   if(typeof body!=='string')return ''
   const d=defaults[mode],p=phrases[mode]
   let core=body.split(/\r?\n/).filter(line=>line.trim()!=='오전 중 추가 예약 없을 경우 미운항될 수 있습니다.').join('\n').trim()
   if(d.hello&&core.startsWith(d.hello+'\n\n'))core=core.slice(d.hello.length).trim()
   if(d.bye&&core.endsWith('\n\n'+d.bye))core=core.slice(0,-d.bye.length).trim()
   return [p.hello.trim(),core,p.extra.trim(),p.bye.trim()].filter(Boolean).join('\n\n')
 }
 root.innerHTML=`<style>.o68{line-height:1.5;container-type:inline-size}.o68grid{display:grid;grid-template-columns:minmax(0,1fr) minmax(285px,410px);gap:22px;align-items:start;margin-top:14px}.o68left,.o68right{min-width:0}.o68right{width:100%;max-width:410px;justify-self:end;position:sticky;top:12px}.o68left>.o68section{border:1px solid #729bb24d;border-radius:12px;padding:14px;margin:0 0 12px}.o68left .o68section h3{font-size:14px;margin:0 0 10px}.o68left [data-o68-extra]>.box{margin:12px 0;padding:14px}.o68left [data-o68-extra]>details{border:1px solid #729bb24d;border-radius:12px;padding:12px;margin:12px 0;overflow-wrap:anywhere}.o68right .o68meta{line-height:1.35}.o68right .o68actions{margin:5px 0}.o68right button{font-size:14px}.o68left [data-o68-source]{display:block;overflow-wrap:anywhere}.o68section [data-o68-scheduled]{font-size:13px;overflow-wrap:anywhere}.o68left .o68head{align-items:stretch}.o68left .o68head button{font-size:13px}.o68left [data-o68-settings]{margin-top:8px;font-size:13px}.o68left [data-o68-note]{display:block;margin-top:8px}.o68right [data-o68-date]{font-variant-numeric:tabular-nums}.o68right .o68error{font-size:12px}.o68edit label{display:block;font-size:13px;color:inherit;margin:9px 0 4px}.o68edit textarea{display:block;width:100%;min-height:39px;resize:vertical;border:1px solid #456479;background:#0c2232;color:#ecf6fc;border-radius:8px;padding:8px 10px;font:inherit;font-size:13px;box-sizing:border-box}.o68edit button{font-size:12px;margin-top:9px}.o68edit small{display:block;margin-top:6px}@container (max-width:700px){.o68grid{grid-template-columns:minmax(0,1fr);gap:14px}.o68right{justify-self:start;position:static}}.o68 .o68head,.o68 .o68actions{display:flex;align-items:center;gap:8px;flex-wrap:wrap}.o68 .o68head button[aria-pressed=true]{background:#70dfd0;color:#0b2938}.o68 .o68chat{background:#b2c7d9;color:#132e42;padding:12px;border-radius:14px;margin:10px 0}.o68 .o68sender{display:flex;align-items:center;gap:8px;font-weight:700;margin-bottom:8px;font-size:13px}.o68 .o68avatar{display:grid;place-items:center;background:#103a52;color:#72dfd0;font-weight:800;font-size:12px;width:33px;height:33px;border-radius:10px}.o68 .o68bubble{background:white;color:#182a36;padding:12px;border-radius:11px;margin-left:36px;white-space:pre-wrap;overflow-wrap:anywhere;font-size:14px;line-height:1.5}.o68 .o68meta{display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;font-size:12px;opacity:.85}.o68 .o68slots{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0}.o68 .o68slots span{border:1px solid #4c7184;border-radius:8px;padding:5px 9px;font-size:12px}.o68 .o68slots span[data-code=open]{color:#77dbc9}.o68 .o68slots span[data-code=recruit],.o68 .o68slots span[data-code=near]{color:#ffd17d}.o68 .o68slots span[data-code=full]{color:#ff9690}.o68 .o68yellow,.o68 .o68copy{width:100%;margin:6px 0;background:#fee500;color:#211b00;border:none;border-radius:9px;padding:11px;font-weight:700}.o68 .o68copy{background:#69d5ca;color:#122b35}.o68 button:disabled{opacity:.45;cursor:not-allowed}.o68 [hidden]{display:none!important}.o68 .o68guide{border-top:1px solid #dde5e9;text-align:center;margin-top:12px;padding-top:10px;font-weight:bold}.o68 .o68error{color:#ffd17d;min-height:1.4em}.o68 p{margin:8px 0}</style>
 <section class="box o68"><div class=o68head><b>카카오톡 항차 공유</b><small>AI봇 승인 전 · 수동 발송</small></div>
 <div class=o68grid><div class=o68left>
 <div class=o68section><h3>안내 대상</h3>
 <div class=o68head><button type=button data-o68-day="0" aria-pressed=true>금일 · 예약 및 시야</button><button type=button data-o68-day="1" aria-pressed=false>명일 · 예약 항차</button><button type=button data-o68-refresh>최신 자료 조회</button></div></div>
 <div class=o68section><h3>전산 인원 및 공개 항차</h3><small data-o68-source>전산 및 운항 자료 조회 중…</small><div class=o68slots data-o68-slots></div><p data-o68-scheduled></p>
 <button type=button data-o68-settings>카카오 공유 설정</button><div class=o68edit data-o68-kakao-config hidden><small>기존 연결은 유지됩니다. JavaScript 키만 입력하세요. Admin 키나 앱 시크릿은 사용하지 않습니다.</small><label>카카오 JavaScript 키<input type="password" data-o68-key autocomplete="off" maxlength="32" style="display:block;width:100%;padding:9px;border-radius:8px;box-sizing:border-box"></label><div class=o68head><button type=button data-o68-connect>설정 저장 및 연결</button><button type=button data-o68-clear>설정 지우기</button></div><small data-o68-connection role=status></small></div><small data-o68-note></small></div>
 <div class="o68section o68edit"><h3>안내 멘트 편집</h3><label>인사말<textarea data-o68-hello maxlength="100" rows="1" placeholder="생략 가능"></textarea></label><label>추가 전달사항<textarea data-o68-extra-text maxlength="160" rows="2" placeholder="추가 안내가 있을 때만 입력"></textarea></label><label>마무리 멘트<textarea data-o68-bye maxlength="100" rows="1"></textarea></label><button type="button" data-o68-reset>기본 문구 복원</button><small>이 기기에 자동 저장 · 항차와 시야는 자동 연동</small></div>
 <div data-o68-extra></div></div>
 <div class=o68right><div class=o68meta><b>카카오톡 발송 문구</b><span>보내기 전 미리보기</span></div>
 <div class=o68chat><div class=o68sender><span class=o68avatar>UDO</span>씨월드 우도잠수함</div><div class=o68bubble><div data-o68-text>자료 조회 중…</div><div class=o68guide data-o68-guide hidden>가이드 전용 페이지</div></div></div>
 <div class=o68meta><span data-o68-count></span><span data-o68-date></span></div>
 <button type=button class=o68yellow data-o68-kakao disabled>카카오톡 공유 창 열기</button>
 <div class=o68actions><button type=button data-o68-native disabled>기기 공유 · 텍스트</button></div>
 <button type=button class=o68copy data-o68-copy disabled>안내문 복사</button>
 <p class=o68error role=status data-o68-status></p></div></div></section>`
 const q=s=>root.querySelector(s)
 const el=name=>q('[data-o68-'+name+']')
 const status=(s='')=>el('status').textContent=s
 const active=()=>!closed&&root.isConnected
 const field={hello:el('hello'),extra:el('extra-text'),bye:el('bye')}
 function savePhrases(){try{localStorage.setItem('udo.office068.phrases',JSON.stringify(phrases))}catch{}}
 function editFields(){for(const k of Object.keys(field)){field[k].value=phrases[dayOffset][k];field[k].disabled=viewer}el('reset').disabled=viewer}
 function drawText(){
   if(record?.ready&&typeof record.body==='string'){
     const body=composed();el('text').textContent=body
     el('count').textContent=body.length+'자 / 200자'+(body.length>200?' · 카카오톡 공유 길이 초과':'')
   }
   buttons()
 }
 for(const k of Object.keys(field))field[k].oninput=()=>{if(viewer)return;phrases[dayOffset][k]=field[k].value;savePhrases();drawText()}
 el('reset').onclick=()=>{if(viewer)return;phrases[dayOffset]={...defaults[dayOffset]};editFields();savePhrases();drawText()}
 editFields()
 function invalidate(msg){record=null;el('text').textContent=msg;el('guide').hidden=true;el('slots').replaceChildren();el('count').textContent='';el('source').textContent=msg;el('scheduled').textContent='';buttons()}
 function buttons(){
   const can=!!record?.ready&&typeof record.body==='string'&&!viewer&&!busy
   el('copy').disabled=!can
   el('native').disabled=!can||typeof navigator.share!=='function'
   el('kakao').hidden=false
   el('settings').hidden=viewer
   if(viewer)el('kakao-config').hidden=true
   el('connection').textContent=requiresReload?'키 변경 전 새로고침이 필요합니다.':window.Kakao?.isInitialized?.()?'카카오톡 공유 연결됨':kakaoBusy?'연결 중…':'카카오톡 공유 미연결'
   el('kakao').disabled=!can||composed().length>200||requiresReload||!window.Kakao?.isInitialized?.()
   el('note').textContent=viewer?'조회 전용 계정':dayOffset===1?'명일 카카오톡 공유에는 고객용 매표소·승선신고서 안내맵이 포함됩니다. 텍스트 공유·복사는 링크 없이 유지됩니다.':'내용과 받는 대상을 확인한 뒤 발송해 주세요. 가이드 링크가 함께 공유됩니다.'
 }
 async function readShare(target,offset){
   const {data,error}=await db.rpc('udo_share068',{target})
   if(error||!data||data.day!==target||typeof data.ready!=='boolean'||!Array.isArray(data.slots))throw error||Error('날짜 또는 자료 검증 실패')
   if(offset!==0||data.ready||!/^운항부 시야 입력 대기[.\s]*$/.test(String(data.reason||'').trim()))return data
   const {data:board,error:boardError}=await db.rpc('udo_guide_board068')
   if(boardError)return data
   return pendingSightDraft(data,board,target)
 }
 function paint(x){
   record=x;lastPaint=Date.now()
   el('date').textContent=x.day
   el('source').textContent=(dayOffset?'명일':'금일')+' 전산 인원 '+(x.snapshot_ok?'저장 '+formatKST(x.snapshot_saved):'자료 없음·검증 필요')+(dayOffset?'':' · 공개 항차 및 시야 연동')
   el('slots').replaceChildren()
   for(const row of x.slots||[]){
     if(!labels[row.state]||!/^\d\d:\d\d$/.test(row.time))continue
     const e=document.createElement('span');e.dataset.code=row.state;e.textContent=row.time+' '+labels[row.state]
     el('slots').append(e)
   }
   if(dayOffset){
     const d=x.scheduled
     el('scheduled').textContent=d?'16:50 자동 초안 저장 · '+formatKST(d.created)+(d.body!==x.body?' · 최신 자료와 달라 현재 초안을 확인하세요.':' · 발송 대기'):x.clock<'16:50'?'매일 16:50 자동 초안 작성 예정 · 지금도 최신 문구 확인 가능':'16:50 이후 자동 초안 대기 · 저장 자료 및 서버 일정 확인'
   }else el('scheduled').textContent=x.sight?.saved?'운항부 시야 '+x.sight.saved+' 저장':x.preObservation?'운항부 시야 입력 대기 · 예약 가능 항차 먼저 공유 가능':'운항부 시야 입력 대기'
   el('text').textContent=x.ready&&x.body?composed(x.body):(x.reason||'안내문 생성 대기')
   el('guide').hidden=!x.ready
   el('guide').textContent=dayOffset?'매표소·승선신고서 안내':'운항 안내 · 매표소 위치'
   el('count').textContent=''
   drawText()
 }
 async function read(quiet=false){
   const target=dayAt(dayOffset),id=++seq
   busy=true;buttons()
   if(!quiet){status('');el('source').textContent='최신 자료 조회 중…'}
   try{
     const data=await readShare(target,dayOffset)
     if(id!==seq||!active())return
     if(dayAt(dayOffset)!==target)throw Error('날짜 또는 자료 검증 실패')
     paint(data);status('')
   }catch(e){if(id===seq&&active()){invalidate('조회 실패 · 전산 인원/068 SQL 확인');status(e?.message||'다시 조회해 주세요.')}}
   finally{if(id===seq&&active()){busy=false;buttons()}}
 }
 function pick(i){dayOffset=i===1?1:0;editFields();for(const b of root.querySelectorAll('[data-o68-day]'))b.setAttribute('aria-pressed',String(+b.dataset.o68Day===dayOffset));invalidate('날짜별 자료 조회 중…');read()}
 async function verified(){
   if(!record?.ready||viewer||busy)return null
   const before=record,offset=dayOffset,target=dayAt(offset)
   try{
     const data=await readShare(target,offset)
     if(!active()||dayOffset!==offset)return null
     if(data.day!==target)throw Error('날짜 확인 필요')
     if(!data.ready||before.body!==data.body||before.day!==data.day||before.snapshot_rev!==data.snapshot_rev){
       paint(data);status('자료가 변경되었습니다. 최신 안내문을 확인한 후 다시 눌러 주세요.');return null
     }
     return composed(data.body,offset)
   }catch(e){status('최신 자료 확인 실패 · 다시 조회해 주세요.');return null}
 }
 // 공유 동작을 사용자의 클릭으로만 수행. 네이티브 공유/팝업은 사용자 활성화 필요.
 // 확인 후 실제 클릭 시점의 사용자 제스처 유지: 최신 조회는 새 버튼을 눌러 수행.
 function freshness(){
   if(!record?.ready||busy||viewer||record.day!==dayAt(dayOffset)){status('최신 자료를 다시 조회해 주세요.');return false}
   return true
 }
 // 조회가 오래된 경우 공유 전에 새로 조회하도록 차단한다.
 function fresh(){if(!freshness())return false;if(Date.now()-lastPaint>45000){status('자료가 45초 이상 지났습니다. 최신 자료를 다시 조회해 주세요.');return false}return true}
 el('copy').onclick=async()=>{if(!fresh())return;const body=await verified();if(!body)return;const text=body+(dayOffset?'':'\n\n[가이드 전용 페이지]\n'+guideURL);try{await navigator.clipboard.writeText(text);status('복사 완료 · 카카오톡에서 붙여넣어 주세요.')}catch{status('복사 권한이 없습니다. 안내문을 직접 선택해 복사해 주세요.')}}
 el('native').onclick=async()=>{if(!fresh())return;try{await navigator.share({text:composed()+(dayOffset?'':'\n\n'+guideURL)});status('공유창에서 전송 여부를 확인해 주세요.')}catch(e){status(e.name==='AbortError'?'공유를 취소했습니다.':'기기 공유를 열 수 없습니다. 안내문 복사를 사용하세요.')}}
 el('kakao').onclick=async()=>{if(!fresh()||requiresReload||composed().length>200||!window.Kakao?.isInitialized?.())return;try{const url=dayOffset?arrivalURL:guideURL;await window.Kakao.Share.sendDefault({objectType:'text',text:composed(),buttonTitle:dayOffset?'매표소·승선신고서 안내':'운항 안내 · 매표소 위치',link:{webUrl:url,mobileWebUrl:url}});status('카카오톡에서 받는 분과 실제 발송 결과를 확인하세요.')}catch{status('공유창 연결 실패 · 카카오 설정 또는 팝업을 확인하세요.')}}
 function kakaoConnect(key,save=true){
   if(viewer||kakaoBusy)return
   if(requiresReload){el('connection').textContent='키 변경 전 페이지를 새로고침해 주세요.';return}
   if(!/^[0-9a-f]{32}$/i.test(key)){el('connection').textContent='카카오 앱 JavaScript 키 32자리를 확인하세요.';return}
   if(window.Kakao?.isInitialized?.()&&activeKey&&activeKey!==key){el('connection').textContent='키 변경 시 기존 설정을 지운 뒤 페이지를 새로고침해 주세요.';return}
   kakaoBusy=true;el('connect').disabled=true;el('connection').textContent='연결 중…'
   const finish=(ok,message)=>{kakaoBusy=false;el('connect').disabled=false;buttons();el('connection').textContent=message;if(ok){activeKey=key;if(save)try{localStorage.setItem('udo.kakao.share',JSON.stringify([key,guideURL.split('?')[0]]))}catch{}}}
   const init=()=>{try{const api=window.Kakao;if(!api?.isInitialized?.())api.init(key);if(!api.isInitialized()||!api.Share?.sendDefault)throw Error();finish(true,'카카오톡 공유 연결됨')}catch{finish(false,'연결 실패 · 앱 키와 도메인을 확인하세요.')}}
   if(window.Kakao){init();return}
   const script=document.createElement('script');script.src='https://t1.kakaocdn.net/kakao_js_sdk/2.8.5/kakao.min.js';script.crossOrigin='anonymous';script.onload=init;script.onerror=()=>{script.remove();finish(false,'SDK 연결 실패 · 인터넷을 확인하세요.')};document.head.append(script)
 }
 if(!viewer)try{const stored=JSON.parse(localStorage.getItem('udo.kakao.share'));if(Array.isArray(stored)&&typeof stored[0]==='string'&&/^[0-9a-f]{32}$/i.test(stored[0])){el('key').value=stored[0];activeKey=stored[0];kakaoConnect(stored[0],false)}}catch{}
 el('settings').onclick=()=>{el('kakao-config').hidden=!el('kakao-config').hidden}
 el('connect').onclick=()=>kakaoConnect(el('key').value.trim())
 el('clear').onclick=()=>{if(viewer||kakaoBusy)return;try{localStorage.removeItem('udo.kakao.share')}catch{}el('key').value='';if(window.Kakao?.isInitialized?.()&&window.Kakao.cleanup)try{window.Kakao.cleanup()}catch{}requiresReload=!!window.Kakao?.isInitialized?.();if(!requiresReload)activeKey='';buttons();el('connection').textContent='저장 설정을 지웠습니다. '+(requiresReload?'키 변경 전 새로고침하세요.':'다시 연결할 수 있습니다.')}
 el('refresh').onclick=()=>read()
 root.querySelectorAll('[data-o68-day]').forEach(b=>b.onclick=()=>pick(+b.dataset.o68Day))
 root.addEventListener('pick',e=>{pick(e.detail===1?1:0);root.scrollIntoView({behavior:'smooth'})})
 read();const timer=setInterval(()=>{if(!active()){closed=true;clearInterval(timer);return}if(!document.hidden)read(true)},15000)
 return {pick,read}
}
