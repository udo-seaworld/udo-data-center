export async function board(h,db){
h.innerHTML=`<div class="box"><h2>실시간 운항 현황</h2><p><a style="color:inherit" href="board.html" target="_blank">전광판 열기 ↗</a>　<a style="color:inherit" href="visit.html" target="_blank">발권 전 고객 안내 ↗</a></p>
<p>전산 인원 확인의 당일 마지막 저장 자료로 예약 상태가 자동 적용됩니다. 40~47명 마감 임박 / 48명 이상 예약 마감. 직원은 공개 여부만 선택합니다. 전광판은 예정 시각에 자동 출항 표시하며 실제 출항 기록이 들어오면 시간을 보정합니다.</p>
<div style="margin:16px 0;padding:14px;border:1px solid #658090;border-radius:12px">
<h3 style="margin:0 0 8px">🎄 크리스마스 테마</h3>
<p id="christmasStatus0663" role="status">테마 상태 조회 중…</p>
<button id="christmasEnd0663" type="button" disabled>크리스마스 테마 종료</button>
<small style="display:block;margin-top:8px">종료하면 모든 전광판이 일반 테마로 전환됩니다. 2026 시즌 재활성화 버튼은 없습니다. 미종료 시 12월 26일 자동 종료됩니다.</small>
</div>
<output></output><form hidden><label>특별 안내 <select name="special"><option value="0">모두 OFF</option><option value="1">전 항차 결항 ON</option><option value="2">정기 검사 ON · 2027.1.9 ~ 1.21</option></select></label><p>특별 안내는 해제 전까지 유지됩니다. 결항 사유는 비워두면 기본 너울 안내가 표시됩니다.</p>
<div id="texts"></div><h3>오늘 공개 항차</h3><p>체크한 항차만 공개합니다(실제 출항 기록이 있는 항차는 +85분까지 표시). 매일 자정에 초기화됩니다. 인원 자료가 없으면 예약 확인 중입니다.</p>
<p id="counts067" role="status">전산 인원 저장 시각 확인 중…</p><div style="overflow:auto"><table style="width:100%;white-space:nowrap;text-align:left"><thead><tr><th>공개</th><th>예약 상태 (자동)</th><th>출항 기록</th><th>입항 예정</th></tr></thead><tbody></tbody></table></div>
<p><label><input type="checkbox" name="meal" style="width:auto"> 12:00·12:45 모두 예약 0명 확인 · 점심 표시</label></p><button>전광판에 반영</button> <strong></strong></form></div>`
const q=s=>h.querySelector(s), form=q('form'),out=q('output'),note=q('strong')
const clock=t=>new Date(t+32400000).toISOString().slice(11,16)
let base,rows=[],texts=[]
const christmasBtn=q('#christmasEnd0663'),christmasStatus=q('#christmasStatus0663')
let christmasBusy=false,christmasEnded=false,christmasReadOK=false
function paintChristmas(x){
 if(typeof x?.christmas_active!=='boolean'||typeof x.christmas_ended!=='boolean'||typeof x.christmas_can_end!=='boolean')throw Error('테마 상태 미확인')
 christmasReadOK=true
 christmasEnded=christmasEnded||x.christmas_ended
 if(christmasBusy){christmasBtn.disabled=true;return}
 christmasBtn.disabled=christmasEnded||!x.christmas_active||!x.christmas_can_end
 christmasStatus.textContent=christmasEnded?'종료 완료 · 일반 테마':x.christmas_active?(x.christmas_can_end?'크리스마스 테마 적용 중 · 수동 종료 가능':'크리스마스 테마 적용 중 · 종료 권한 없음'):(x.day<'2026-12-18'?'시즌 시작 전':'시즌 자동 종료 · 일반 테마')
}
christmasBtn.onclick=async()=>{
 if(christmasBtn.disabled||christmasBusy||christmasEnded||!christmasReadOK)return
 if(!confirm('크리스마스 테마를 종료할까요? 모든 전광판이 일반 테마로 전환되며 이번 시즌은 다시 켤 수 없습니다.'))return
 christmasBusy=true;christmasBtn.disabled=true;christmasStatus.textContent='종료 반영 중…'
 try{
  const {data,error}=await db.rpc('tv_end_christmas0663')
  if(error||data!==true)throw Error(error?.message||'종료 결과 미확인')
  christmasEnded=true;christmasStatus.textContent='종료 완료 · TV에 다음 조회 시 반영'
 }catch{
  christmasReadOK=false;christmasStatus.textContent='종료 결과 미확인 · 다음 조회에서 상태를 확인합니다.'
 }finally{christmasBusy=false;christmasBtn.disabled=true}
}
async function load(){
 if(!h.isConnected)return
 try{
 const [{data:x,error},{data:y}]=await Promise.all([db.rpc('tv_read067'),db.rpc('board043',{d:new Date(Date.now()+32400000).toISOString().slice(0,10)})])
 if(error)throw Error()
 paintChristmas(x)
 if(!y?.slots||!x.availability||typeof x.availability!=='object')throw Error()
 if(!base){
 base=x;form.hidden=false;form.special.value=x.notice;form.meal.checked=x.meal
 texts=['한국어','中文','English'].map((l,i)=>{let el=document.createElement('input');el.maxLength=72;el.placeholder=l+' · 결항 사유';el.value=x.reasons[i];q('#texts').append(el);return el})
 for(const t of Object.keys(y.slots).sort()){
 const tr=q('tbody').insertRow()
 tr.innerHTML='<td><label><input type=checkbox style="width:auto"> '+t+'</label></td><td><span>예약 확인 중</span></td><td></td><td></td>'
 tr.querySelector('input').checked=!!x.slots[t];rows.push([t,tr])
 }
 }
 if(base.day!==x.day||base.rev!==x.rev){out.textContent='설정이 변경됐습니다. 메뉴를 다시 열어주세요.';form.hidden=true;return}
 for(const [t,tr] of rows){
 const code=+x.availability[t],status=tr.cells[1].querySelector('span')
 status.textContent=({10:'예약 가능',11:'마감 임박',12:'예약 마감',43:'예약 확인 중'})[code]||'예약 확인 중'
 status.style.color=code===12?'#ff9b93':code===11?'#ffcc77':code===10?'#65dece':'inherit'
 const ts=Date.parse(x.actual[t])
 tr.cells[2].textContent=ts?clock(ts)+' 출항':x.held.includes(t)?'보류':'출항 미확인'
 tr.cells[3].textContent=ts?clock(ts+4800000):'—'
 }
 const saved=Date.parse(x.counts_saved),age=Number.isFinite(saved)?Math.max(0,Math.floor((Date.parse(x.now)-saved)/60000)):null
 q('#counts067').textContent=age===null?'당일 저장 인원 자료 없음 또는 조회 권한 없음 · 전산 인원 확인 필요':'전산 인원 마지막 저장 '+clock(saved)+' · '+age+'분 전'+(age>=10?' · 최신 인원 재확인 필요':'')+' · 자동 전산 수집 아님'
 out.textContent=x.day+' · '+clock(Date.parse(x.now))+' 기준'
 }catch{out.textContent='조회 실패 · 067 SQL 및 연결 상태 확인';christmasReadOK=false;christmasBtn.disabled=true;if(!christmasBusy&&!christmasEnded)christmasStatus.textContent='테마 상태 조회 실패 · 자동 재시도 중'}
 if(h.isConnected)setTimeout(load,15000)
}
form.onsubmit=async e=>{
 e.preventDefault()
 const published=rows.filter(([,r])=>r.querySelector('input').checked).map(([t])=>t)
 if(form.meal.checked&&(published.includes('12:00')||published.includes('12:45'))){note.textContent='점심 항차가 공개되어 있습니다.';return}
 if(!confirm('전광판에 현재 선택을 반영할까요? '+form.special.selectedOptions[0].text))return
 const {error}=await db.rpc('tv_write067',{d:base.day,published,alertcode:+form.special.value,msg:texts.map(el=>el.value.trim()),lunch:form.meal.checked,ver:base.rev})
 if(error){note.textContent=error.message;return}
 base.rev++;note.textContent='저장 완료'
}
load()
}
