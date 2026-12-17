export async function board(h,db){
h.innerHTML=`<div class="box"><h2>실시간 운항 현황</h2><p><a style="color:inherit" href="board.html" target="_blank">전광판 열기 ↗</a>　<a style="color:inherit" href="visit.html" target="_blank">발권 전 고객 안내 ↗</a></p>
<p>발권 고객 안내에서 출항을 누르면 15초 안에 반영됩니다. 입항 예정은 실제 출항 80분 후입니다. 출항한 항차는 자동으로 표시됩니다.</p>
<output></output><form hidden><label>특별 안내 <select name="special"><option value="0">모두 OFF</option><option value="1">전 항차 결항 ON</option><option value="2">정기 검사 ON · 2027.1.9 ~ 1.21</option></select></label><p>특별 안내는 해제 전까지 유지됩니다. 결항 사유는 비워두면 기본 너울 안내가 표시됩니다.</p>
<div id="texts"></div><h3>오늘 공개 항차</h3><p>미출항 항차는 체크한 시간만 공개합니다. 매일 자정에 초기화됩니다.</p>
<div style="overflow:auto"><table style="width:100%;white-space:nowrap;text-align:left"><thead><tr><th>공개</th><th>예약</th><th>출항 기록</th><th>입항 예정</th></tr></thead><tbody></tbody></table></div>
<p><label><input type="checkbox" name="meal" style="width:auto"> 12:00·12:45 모두 예약 0명 확인 · 점심 표시</label></p><button>전광판에 반영</button> <strong></strong></form></div>`
const q=s=>h.querySelector(s), form=q('form'),out=q('output'),note=q('strong')
const clock=t=>new Date(t+32400000).toISOString().slice(11,16)
let base,rows=[],texts=[]
async function load(){
 if(!h.isConnected)return
 try{
 const [{data:x,error},{data:y}]=await Promise.all([db.rpc('tv_read065'),db.rpc('board043',{d:new Date(Date.now()+32400000).toISOString().slice(0,10)})])
 if(error||!y?.slots)throw Error()
 if(!base){
 base=x;form.hidden=false;form.special.value=x.notice;form.meal.checked=x.meal
 texts=['한국어','中文','English'].map((l,i)=>{let el=document.createElement('input');el.maxLength=72;el.placeholder=l+' · 결항 사유';el.value=x.reasons[i];q('#texts').append(el);return el})
 for(const t of Object.keys(y.slots).sort()){
 const tr=q('tbody').insertRow()
 tr.innerHTML='<td><label><input type=checkbox style="width:auto"> '+t+'</label></td><td><select><option value=10>예약 가능</option><option value=11>마감 임박</option><option value=12>마감</option></select></td><td></td><td></td>'
 tr.querySelector('input').checked=!!x.slots[t];tr.querySelector('select').value=x.slots[t]||10;rows.push([t,tr])
 }
 }
 if(base.day!==x.day||base.rev!==x.rev){out.textContent='설정이 변경됐습니다. 메뉴를 다시 열어주세요.';form.hidden=true;return}
 for(const [t,tr] of rows){
 const ts=Date.parse(x.actual[t])
 tr.cells[2].textContent=ts?clock(ts)+' 출항':x.held.includes(t)?'보류':'출항 미확인'
 tr.cells[3].textContent=ts?clock(ts+4800000):'—'
 }
 out.textContent=x.day+' · '+clock(Date.parse(x.now))+' 기준'
 }catch{out.textContent='조회 실패 · 065 SQL 및 연결 상태 확인'}
 if(h.isConnected)setTimeout(load,15000)
}
form.onsubmit=async e=>{
 e.preventDefault()
 const plan=Object.fromEntries(rows.filter(([,r])=>r.querySelector('input').checked).map(([t,r])=>[t,+r.querySelector('select').value]))
 if(form.meal.checked&&(plan['12:00']||plan['12:45'])){note.textContent='점심 항차가 공개되어 있습니다.';return}
 if(!confirm('전광판에 현재 선택을 반영할까요? '+form.special.selectedOptions[0].text))return
 const {error}=await db.rpc('tv_write065',{d:base.day,plan,alertcode:+form.special.value,msg:texts.map(el=>el.value.trim()),lunch:form.meal.checked,ver:base.rev})
 if(error){note.textContent=error.message;return}
 base.rev++;note.textContent='저장 완료'
}
load()
}
