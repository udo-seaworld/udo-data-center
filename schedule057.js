export function schedule(root,db,viewer,legacy=false){
 let data,i=0,dirty=false,busy=false
 const q=s=>root.querySelector(s),url='https://udo-seaworld.github.io/udo-data-center/guide.html'
 const defaults='09:00 09:45 10:30 11:15 12:00 12:45 13:30 14:15 15:00 15:45 16:30'.split(' ')
 root.innerHTML='<div class=box>항차 불러오는 중…</div>'
 async function read(a={},quiet=false){
 if(busy)return
 busy=true
 try{
 const {data:r,error}=await db.rpc('udo_schedule057',{a})
 if(error||!r)throw error||Error('일정 없음')
 if(quiet&&(dirty||JSON.stringify([r.today,r.plans,r.drafts])===JSON.stringify([data?.today,data?.plans,data?.drafts])))return
 if(data&&data.today!==r.today)i=0
 data=r;dirty=false;paint()
 if(a.d)q('output').textContent='저장 완료 · 공유 전 날짜와 잔여 좌석을 확인하세요.'
 }catch(e){if(q('output'))q('output').textContent=e.message;else root.textContent='057 일정 조회 실패 · '+e.message}
 finally{busy=false}
 }
 function pick(j){if(busy||dirty&&!confirm('저장하지 않은 변경사항을 버릴까요?'))return;i=j;dirty=false;paint()}
 root.addEventListener('pick',e=>{if(data)pick(e.detail);root.scrollIntoView()})
 function paint(){
 const p=data.plans[i],times=[...new Set([...defaults,...p.slots,p.first].filter(Boolean))].sort(),saved=data.drafts.filter(x=>x.d===p.d)
 const selected=new Set(p.slots)
 root.innerHTML=`<style>[data-schedule] button[aria-pressed=true]{background:#66dfcf;color:#092738}[data-schedule] fieldset{padding:0;border:0;min-width:0}[data-schedule] pre{white-space:pre-wrap;overflow-wrap:anywhere;background:#0a2034;color:white;padding:16px;border-radius:12px;font:inherit}[data-schedule] output{display:block;color:#fabf72}[data-schedule] input{max-width:145px}</style>
 <div class=box><b>${legacy?'기존 일정 예외 설정':'가이드 항차 일정'}</b>　<small>${legacy?'기존 보류 상태 확인 / 해제용':'한국 시간 · 초안 자동 작성 / 발송은 직원 확인'}</small>
 <p>${legacy?'자동 안내문은 위의 068 화면을 사용하세요. 명일 초안은 16:50에 작성됩니다.':'07:00 금일 안내　·　16:00 명일 안내　·　16:50 변경 시 정정'}</p>
 <div class=line56><button data-day aria-pressed="${!i}">금일 ${data.today}</button><button data-day aria-pressed="${!!i}">명일 ${data.tomorrow}</button><button data-refresh>최신 일정 조회</button></div>
 <fieldset ${viewer?'disabled':''}><p><b>첫항차</b>　<input type=time aria-label="첫항차" value="${p.first||''}">　<small>매진이어도 첫 출항 시각은 유지하세요.</small></p>
 <b>예약 가능한 시간</b><div class=line56 data-slots style="margin:10px 0"></div>
 <div class=line56><input type=time aria-label="시간 추가"><button data-add>시간 추가</button><button data-zero>전체 해제</button></div>
 <p><label><input type=checkbox ${p.held?'checked':''}> 결항·미확정 보류 (공개 중지)</label></p>
 <div class=line56><button data-save>일정 저장 및 항차 공개</button>${!legacy&&i&&!saved.length&&data.clock<'16:00'?'<button data-early>조기 확정 · 초안 작성</button>':''}</div></fieldset>
 <output role=status></output><div data-preview><h3>최신 안내문</h3><pre></pre><div class=line56></div><small></small></div>
 <details><summary>오늘 자동 작성 이력 · ${saved.length}건</summary></details></div>`
 const [first,extra,hold]=root.querySelectorAll('input')
 function change(){dirty=true;q('[data-preview]').hidden=true;q('output').textContent='변경 중 · 저장 후 최신 문구가 표시됩니다.'}
 first.oninput=hold.onchange=change
 function slots(){
 q('[data-slots]').replaceChildren()
 for(const t of times){const b=document.createElement('button');b.textContent=t;b.setAttribute('aria-pressed',selected.has(t));b.onclick=()=>{selected.has(t)?selected.delete(t):selected.add(t);change();slots()};q('[data-slots]').append(b)}
 }
 slots()
 q('[data-add]').onclick=()=>{if(extra.value){if(!times.includes(extra.value))times.push(extra.value);times.sort();selected.add(extra.value);extra.value='';change();slots()}}
 q('[data-zero]').onclick=()=>{selected.clear();change();slots()}
 root.querySelectorAll('[data-day]').forEach((b,j)=>b.onclick=()=>pick(j))
 q('[data-refresh]').onclick=()=>{if(!dirty||confirm('수정 중인 내용을 버리고 다시 조회할까요?'))read()}
 function save(early){
 const list=[...selected].sort()
 if(!first.value||list.some(x=>x<first.value))return q('output').textContent='첫항차를 지정하고 그보다 이른 예약 시간을 해제하세요.'
 if(early&&hold.checked)return q('output').textContent='보류 중에는 조기 확정할 수 없습니다.'
 if(confirm(p.d+' 첫항차 '+first.value+'\n'+(hold.checked?'보류 및 공개 중지':(list.join(' / ')||'예약 가능 시간 없음'))+'\n'+(early?'조기 확정하면 16시 초안은 생략됩니다. ':'')+'저장할까요?'))read({d:p.d,first:first.value,slots:list,held:hold.checked,rev:p.rev,early})
 }
 q('[data-save]').onclick=()=>save(false)
 if(q('[data-early]'))q('[data-early]').onclick=()=>save(true)
 q('pre').textContent=p.body||(p.held?'보류 중 · 기존 초안은 사용하지 마세요.':'첫항차와 예약 가능 시간을 확인하고 저장하세요.')
 for(const x of saved){const pre=document.createElement('pre');pre.textContent=x.created.slice(11,16)+' · '+({am:'금일',pm:'명일',fix:'정정'}[x.k])+'\n'+x.body;q('details').append(pre)}
 if(legacy){q('[data-preview]').hidden=true;q('details').hidden=true;return}
 if(!p.body||viewer)return
 const status=q('[data-preview] small')
 function action(title,run){const b=document.createElement('button');b.textContent=title;b.onclick=async()=>{try{
 const {data:r,error}=await db.rpc('udo_schedule057',{a:{}})
 if(error||dirty||r.today!==data.today||p.rev!==r.plans[i].rev)throw Error('일정 확인 필요 · 최신 일정을 다시 조회하세요.')
 await run()
 }catch(e){status.textContent=e.message||'공유 실패 · 안내문을 복사해 주세요.'}};q('[data-preview] .line56').append(b)}
 action(i?'명일 문구 복사 · 링크 없음':'문구와 가이드 링크 복사',async()=>{await navigator.clipboard.writeText(p.body+(i?'':'\n[가이드 전용 페이지]\n'+url));status.textContent='복사 완료 · 채팅방에 붙여넣어 주세요.'})
 if(!i){
 let text=p.body
 if(text.length>200)text='금일 '+p.d+' 첫항차 '+p.first+'\n시야는 첫 출항 40분 후 확인되는 대로 안내드립니다.\n예약 가능 '+p.slots.join(' / ')+'\n아래에서 사진과 시야를 확인해 주세요.\n명일은 16시 이후 또는 조기 확정 시 안내드립니다. 감사합니다!'
 if(text.length<=200){
 if(text!==p.body){const detail=document.createElement('details'),summary=document.createElement('summary'),pre=document.createElement('pre');summary.textContent='카카오 공유용 축약문 확인';pre.textContent=text;detail.append(summary,pre);q('[data-preview]').append(detail)}
 action(text===p.body?'카카오톡 공유 창 열기':'축약문 카카오톡 공유',async()=>{if(!window.Kakao?.isInitialized())throw Error('아래 카카오 공유 설정을 확인하거나 문구를 복사하세요.')
 await window.Kakao.Share.sendDefault({objectType:'text',text,buttonTitle:'가이드 전용 페이지',link:{webUrl:url,mobileWebUrl:url}})})
 }else status.textContent='공유 길이 초과 · 문구와 링크를 복사하세요.'
 }else status.textContent='카카오톡 대화방에 직접 붙여넣어 주세요. 가이드 페이지 버튼은 포함되지 않습니다.'
 }
 read()
 const timer=setInterval(()=>{if(!root.isConnected)return clearInterval(timer);if(!dirty&&!document.hidden)read({},true)},30000)
}
