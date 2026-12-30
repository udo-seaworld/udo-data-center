export function mount(h,db,opts={}){
 h.className='box'
 h.innerHTML=`<style>#table62{width:100%;text-align:center;border-collapse:collapse}#table62 :is(th,td){padding:10px 3px;border-bottom:1px solid #426078}#table62 td:last-child,#sum62{color:#65dece;font-weight:bold}</style>
 <h3>항차별 예약 인원</h3><p>같은 창에서 <a style="color:#65dece" href="https://management.jejuseaworld.com/submarine/reservation" target="_blank" rel="noopener">예약등록 열기 ↗</a> → 날짜 조회 완료 후 여기서 불러오세요.</p>
 <input type=date aria-label="조회일"> <button id=get062 class=primary>전산에서 불러오기</button>
 <button id=load63>저장 자료 새로고침</button><p id=info63></p><p role=status>조회 대기 · 실제 탑승 인원은 별도 확인</p>
 <details><summary>직접 붙여넣기 · 이 화면에서만 계산</summary><p>날짜를 확인하고 항차 줄만 복사하세요. 예시　1항 (09:45) 54 (0)　2항 (10:30) 54 (42)</p><textarea placeholder="항차 줄만 붙여넣기" maxlength=1500></textarea><button>직접 계산</button></details>
 <h3 id=sum62></h3><table id=table62><thead><tr><th>항차</th><th>시간</th><th>정원</th><th>예약</th><th>계산상 잔여</th></tr></thead><tbody></tbody></table>
 <p>예약 0명은 개설 여부를 확인하세요. 잔여는 정원에서 예약 인원을 뺀 값으로 톡 예약과 보류석은 별도 확인이 필요합니다.</p>`
 const q=s=>h.querySelector(s),date=q('input'),btn=q('#get062'),status=q('[role=status]'),body=q('tbody'),sum=q('h3#sum62'),raw=q('textarea')
 date.value=opts.initialDay||new Date(Date.now()+32400000).toISOString().slice(0,10)
 const info=q('#info63'),refresh=q('#load63'),manual=q('details button')
 let timer,waiting=false,busy=false,base=null,stamp=null,at=0,clockOffset=0,seq=0,local=false
 function controls(){btn.disabled=busy||waiting||base===false;date.disabled=!!opts.initialDay||busy||waiting;manual.disabled=refresh.disabled=busy||waiting}
 function age(){
 if(!stamp)return
 const min=Math.max(0,Math.floor((Date.now()+clockOffset-at)/60000))
 info.textContent='마지막 개인 저장 '+new Date(at).toLocaleString('ko-KR',{timeZone:'Asia/Seoul'})+' · '+(min?min+'분 전':'방금')+(min>=10?' · 최신 인원 재확인 필요':'')+' / 전산 자동 갱신 안 됨'
 info.style.color=min>=10?'#ffbd75':'#65dece'
 }
 async function sync(rows=null,quiet=false){
 if(!date.value||busy||waiting)return
 const id=++seq,d=date.value,rev=base
 if(!quiet){busy=true;controls()}
 if(rows)status.textContent='개인 저장 중…'
 try{
 const args={p_day:d}
 if(rows)Object.assign(args,{p_rows:rows,p_base:rev})
 const {data,error}=await db.rpc('udo_counts063',args)
 if(id!==seq||!h.isConnected||date.value!==d)return
 if(error||!data||typeof data.rev!=='number')throw error||Error()
 if(quiet)btn.disabled=!data.write
 base=data.write?data.rev:false
 clockOffset=Date.parse(data.now)-Date.now()
 stamp=data.saved;at=Date.parse(stamp)
 if(!stamp){info.style.color='';info.textContent='이 날짜의 공유 기록이 없습니다.';clear('예약 0명과 구분해 주세요.');return}
 age()
 render({data:data.rows,date:d},rows?'개인 저장 완료':'저장 자료')
 status.textContent=(rows?'개인 저장 완료':'저장 자료')+' · '+d+' · 저장 '+data.rev+'회'+(data.write?'':' · 읽기 전용')
 if(rows&&opts.onStored)opts.onStored(d)
  }catch(e){
 if(e?.code==='42501'||e?.message?.includes('private631')){h.replaceChildren();location.reload();return}
 if(id!==seq)return
 info.textContent=rows?'개인 저장 미확인 · 새로고침 후 확인하세요.':'저장 자료 조회 실패 · 연결과 063.1 설치 상태를 확인하세요.'
 if(e?.message?.includes('conflict063'))info.textContent='다른 화면에서 먼저 저장했습니다. 저장 자료를 새로고침하세요.'
 info.style.color='#ffbd75';stamp=null;base=null;local=true
 status.textContent=rows?'현재 표는 이 기기에서 읽은 값입니다.':'최신 자료 미확인'
 }finally{if(!quiet){busy=false;controls()}}
 }
 function load(){if(busy||waiting)return;seq++;local=false;stamp=null;base=null;raw.value='';info.textContent='';clear('저장 자료 조회 중…');sync()}
 refresh.onclick=load
 const interval=setInterval(()=>{if(!h.isConnected){clearInterval(interval);return}age();if(!document.hidden&&!local&&!busy&&!waiting)sync(null,true)},30000)
 
 function clear(msg){body.replaceChildren();sum.textContent='';status.textContent=msg}
 date.onchange=load
 function render(x,source){
 clear('항차를 읽지 못했습니다. 조회 완료 후 항차 줄만 붙여넣어 주세요.')
 if(x.error)return clear(x.error)
 if(!date.value||x.date!==date.value)return clear('전산과 대시보드 날짜를 일치시켜 주세요.')
 const a=x.data
 if(!Array.isArray(a)||!a.length||a.length>30||a.some(([i,t,c,n],j)=>i!==j+1||!/^([01]\d|2[0-3]):[0-5]\d$/.test(t)||c!==54||!Number.isInteger(n)||n<0||n>c||j&&a[j-1][1]>=t))return
 for(const [i,t,c,n] of a){const r=body.insertRow();for(const v of [i+'항',t,c,n,n?c-n:'개설 확인'])r.insertCell().textContent=v}
 sum.textContent='읽은 항차 기준 예약 합계 '+a.reduce((s,r)=>s+r[3],0)+'명 · 읽은 항차 '+a.length+'개'+(a.length<10?' · 일부 항차 누락 확인':'')
 status.textContent=source+' · '+date.value+' · '+new Date().toLocaleTimeString('ko-KR',{timeZone:'Asia/Seoul'})+' 조회 · 마지막 항차까지 대조하세요. 변경 시 다시 불러오세요.'
 }
 btn.onclick=()=>{seq++;stamp=null;info.textContent='';waiting=true;local=true;controls();clear('전산 조회 중…');timer=setTimeout(()=>{waiting=false;controls();clear('확장 프로그램 응답 없음 · 저장 자료 새로고침으로 복귀하세요.')},5000)}
 btn.addEventListener('response062',e=>{
 clearTimeout(timer);waiting=false;controls()
 const x=JSON.parse(e.detail)
 render(x,'전산 화면')
 if(!body.rows.length)return
 if(body.rows.length!==10||!Number.isInteger(base)){status.textContent='이 기기에서만 표시 · 10개 항차 전체와 연결 상태를 확인 후 다시 불러오세요.';return}
 if(x.data.every(r=>!r[3])&&!confirm('10개 항차 모두 0명입니다. 전산 검색이 끝났고 모두 0명이 맞나요?')){load();return}
 local=false;sync(x.data)
 })
 load()
  q('details button').onclick=()=>{
 seq++;stamp=null;info.textContent='직접 계산 · 공유하지 않음';local=true;const s=raw.value;raw.value=''
 const re=/(\d{1,2})\s*항\s*\(\s*([012]?\d:[0-5]\d)\s*\)\s*(\d{1,3})\s*\(\s*(\d{1,3})\s*\)/g
 if(s.replace(re,'').trim())return clear('항차 줄만 복사하세요. 입력값을 지웠습니다.')
 render({date:date.value,data:[...s.matchAll(re)].map(m=>[+m[1],m[2].padStart(5,'0'),+m[3],+m[4]])},'직접 입력')
 }
}
