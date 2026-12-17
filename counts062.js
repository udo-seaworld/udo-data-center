export function mount(h){
 h.className='box'
 h.innerHTML=`<style>#table62{width:100%;text-align:center;border-collapse:collapse}#table62 :is(th,td){padding:10px 3px;border-bottom:1px solid #426078}#table62 td:last-child,#sum62{color:#65dece;font-weight:bold}</style>
 <h3>항차별 예약 인원</h3><p>같은 창에서 <a style="color:#65dece" href="https://management.jejuseaworld.com/submarine/reservation" target="_blank" rel="noopener">예약등록 열기 ↗</a> → 날짜 조회 완료 후 여기서 불러오세요.</p>
 <input type=date aria-label="조회일"> <button id=get062 class=primary>전산에서 불러오기</button>
 <p role=status>조회 대기 · 실제 탑승 인원은 별도 확인</p>
 <details><summary>직접 붙여넣기</summary><p>날짜를 확인하고 항차 줄만 복사하세요. 예시　1항 (09:45) 54 (0)　2항 (10:30) 54 (42)</p><textarea placeholder="항차 줄만 붙여넣기" maxlength=1500></textarea><button>직접 계산</button></details>
 <h3 id=sum62></h3><table id=table62><thead><tr><th>항차</th><th>시간</th><th>정원</th><th>예약</th><th>계산상 잔여</th></tr></thead><tbody></tbody></table>
 <p>예약 0명은 개설 여부를 확인하세요. 잔여는 정원에서 예약 인원을 뺀 값으로 톡 예약과 보류석은 별도 확인이 필요합니다.</p>`
 const q=s=>h.querySelector(s),date=q('input'),btn=q('#get062'),status=q('[role=status]'),body=q('tbody'),sum=q('h3#sum62'),raw=q('textarea')
 date.value=new Date(Date.now()+32400000).toISOString().slice(0,10)
 let timer
 function clear(msg){body.replaceChildren();sum.textContent='';status.textContent=msg}
 date.onchange=()=>{raw.value='';clear('날짜가 변경됐습니다. 다시 조회하세요.')}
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
 btn.onclick=()=>{clear('조회 중…');btn.disabled=true;timer=setTimeout(()=>{btn.disabled=false;clear('연결 응답 없음 · 확장 프로그램 설치 후 새로고침하거나 직접 붙여넣으세요.')},5000)}
 btn.addEventListener('response062',e=>{clearTimeout(timer);btn.disabled=false;render(JSON.parse(e.detail),'전산 화면')})
 q('details button').onclick=()=>{
 const s=raw.value;raw.value=''
 const re=/(\d{1,2})\s*항\s*\(\s*([012]?\d:[0-5]\d)\s*\)\s*(\d{1,3})\s*\(\s*(\d{1,3})\s*\)/g
 if(s.replace(re,'').trim())return clear('항차 줄만 복사하세요. 입력값을 지웠습니다.')
 render({date:date.value,data:[...s.matchAll(re)].map(m=>[+m[1],m[2].padStart(5,'0'),+m[3],+m[4]])},'직접 입력')
 }
}
