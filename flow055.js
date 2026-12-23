export function flow(host,db){
 const today=new Date(Date.now()+32400000).toISOString().slice(0,10)
 host.innerHTML=`<style>.u55{line-height:1.65}.u55 form,.u55 .stats{display:flex;gap:12px;flex-wrap:wrap;align-items:end}.u55 label,.u55 .stats div{flex:1 0 145px}.u55 label>*{display:block;width:100%}.u55 .stats div{border:1px solid #819baa55;padding:16px;border-radius:14px;background:#459b9910}.u55 strong{display:block;font-size:26px}.u55 table{white-space:nowrap;min-width:100%;border-collapse:collapse}.u55 td,.u55 th{padding:10px;text-align:right;border-bottom:1px solid #829eac44}.u55 tr>*:first-child{text-align:left}.u55 h3{margin-top:25px}.u55 p,.u55 small{font-size:14px;opacity:.85}</style><div class="u55"><form><label>시작일<input required type=date name="start" value="${today}"></label><label>종료일<input required type=date name="end" value="${today}"></label><label>최초 유입<select name="src"><option value="all">모든 경로</option><option value="qr">전용 QR 링크</option><option value="other">기존 주소 · 기타</option></select></label><button type="submit">조회</button></form><p>같은 날 같은 브라우저는 한 건입니다. QR 수치는 전용 링크로 처음 열린 건이며 인쇄물 스캔과 링크 공유를 구분하지 않습니다.</p><div aria-live="polite"></div></div>`
 const form=host.querySelector('form'),out=host.querySelector('[aria-live]')
 let rows=[],engagement=null,seq=0
 const table=(labels,list)=>'<div style="overflow:auto"><table><thead><tr>'+labels.split('|').map(x=>'<th>'+x+'</th>').join('')+'</tr></thead><tbody>'+list.map(row=>'<tr>'+row.map(x=>'<td>'+x+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'
 const sum=(list,k)=>list.reduce((a,r)=>a+Number(r[k]||0),0)
 const pct=(a,b)=>b?(100*a/b).toFixed(1)+'%':'—'
 function draw(){
 const filter=r=>form.elements.src.value==='all'||r.qr===(form.elements.src.value==='qr')
 const a=rows.filter(filter),n=k=>sum(a,k),eventRows=(engagement||[]).filter(filter)
 const count=(kind,day)=>eventRows.filter(r=>r.kind===kind&&(!day||r.day===day)).reduce((n,r)=>n+Number(r.n||0),0)
 const ecount=(kind,day)=>engagement===null?'—':count(kind,day)
 const stats=[['잠수함 관심·발권 인원',(n('sub_1')+n('sub_2')+n('sub_3'))+'명'],['미발권 → 탑승 인원',(n('completed_1')+n('completed_2')+n('completed_3'))+'명'],['최초 접속',n('visits')+'건'],['미발권 → 탑승률(건)',pct(n('completed'),n('beforeticket'))],['접속 → 입도',pct(n('landed'),n('visits'))],['우도행 → 입도',pct(n('landed'),n('ferry'))],['운세 버튼 누른 횟수',engagement===null?'—':ecount('fortune')+'회'],['물고기 피하기 플레이 횟수',engagement===null?'—':ecount('game_start')+'회']]
 const groups=[['잠수함 관심 또는 발권','sub'],['발권 응답','ticket'],['미발권 → 발권','converted'],['탑승 응답 전체','boarded'],['미발권 → 탑승','completed'],['우도행도 선택한 잠수함 관심 고객','crossinterest'],['우도행도 선택한 잠수함 탑승 고객','crossride']]
 out.innerHTML=(a.length?'':'<p>선택한 기간과 경로에 집계된 기록이 없습니다.</p>')+'<div class="stats">'+stats.map(([label,num])=>'<div>'+label+'<strong>'+num+'</strong></div>').join('')+'</div>'+
 '<h3>대기 중 고객 참여</h3>'+ (engagement===null?'<p role="status">체험 집계 조회 불가 · 070 SQL 설치와 직원 권한을 확인하세요.</p>':'<p>운세는 버튼을 실제 누른 횟수, 물고기 피하기는 시작·재도전 횟수입니다. 게임 창만 연 것은 제외합니다. 신규 집계가 시작된 이후의 기록만 나타납니다.</p>')+
 '<h3>미발권에서 잠수함 탑승까지</h3>'+table('단계|건수|미발권 대비',[['처음 미발권','beforeticket'],['이후 발권 응답','converted'],['이후 탑승 응답','completed']].map(([label,k])=>[label,n(k),pct(n(k),n('beforeticket'))]))+
 '<p>처음 미발권은 예약 없음 '+n('unbooked')+'건과 예약 후 발권 전 '+n('reserved')+'건을 합한 값입니다. 미예약을 미발권으로 간주합니다. 발권·탑승·입도는 자가 응답이며 검표 기록과 다를 수 있습니다.</p>'+
 '<h3>우도행 및 잠수함 선택</h3>'+table('항목|건수|접속 대비',[['우도행 선택','ferry'],['잠수함 미이용 선택','onlyferry'],['우도 도착 응답','landed'],['우도행 선택 및 잠수함 탑승 응답','crossride'],['잠수함 이용 의향','interest'],['항차 확정','slot'],['잠수함 선착장 도착','pier']].map(([label,k])=>[label,n(k),pct(n(k),n('visits'))]))+
 '<h3>잠수함 이용 인원 · 단계별</h3>'+table('단계|전체 건|입력 건|미입력 건|성인|청소년|소인|입력 합계(명)',groups.map(([label,k])=>{const v=[1,2,3].map(i=>n(k+'_'+i)),total=n(k==='sub'?'subgroups':k),known=n(k+'_known');return [label,total,known,total-known,...v,v.reduce((x,y)=>x+y,0)]}))+
 '<p>잠수함 이용 인원만 합산합니다. 우도행은 건수만 집계합니다. 인원을 적지 않은 건은 합계에서 제외합니다. 같은 일행이 여러 단계나 두 경로에 포함될 수 있으므로 행끼리 더하지 마세요. 탑승 인원은 응답한 일행 규모입니다.</p>'+
 '<h3>날짜별 기록</h3>'+table('날짜|접속|미발권|이후 발권|이후 탑승|우도행|미이용|입도|탑승 전체|운세(회)|물고기 피하기(회)',[...new Set([...a.map(r=>r.day),...eventRows.map(r=>r.day)])].sort().map(day=>[day,...['visits','beforeticket','converted','completed','ferry','onlyferry','landed','boarded'].map(k=>sum(a.filter(r=>r.day===day),k)),ecount('fortune',day),ecount('game_start',day)]))+
 '<p>전용 QR 주소 · https://udo-seaworld.github.io/udo-data-center/guest043.html?src=qr</p>'
 }
 form.onsubmit=async e=>{e?.preventDefault();const id=++seq;out.textContent='조회 중…';rows=[];engagement=null
 try{
 const first=form.elements.start.value,last=form.elements.end.value
 if(!first||!last||last<first||Date.parse(last)-Date.parse(first)>365*86400000){out.textContent='최대 366일 이내의 올바른 조회 기간을 선택해 주세요.';return}
 const [base,extra]=await Promise.allSettled([db.rpc('udo_report055',{start_day:first,end_day:last}),db.rpc('udo_engagement_stats070',{first_day:first,last_day:last})])
 if(id!==seq)return
 if(base.status!=='fulfilled'||base.value.error)throw Error(base.value?.error?.message||'기존 QR 집계 조회 실패')
 rows=base.value.data||[]
 if(extra.status==='fulfilled'&&!extra.value.error&&Array.isArray(extra.value.data))engagement=extra.value.data
 draw()}catch(e){if(id===seq)out.textContent='조회 실패 · '+e.message}}
 form.elements.src.onchange=()=>form.requestSubmit()
 form.requestSubmit()
}
