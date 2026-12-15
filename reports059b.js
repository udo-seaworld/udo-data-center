import {extend} from './excel059b.js'
const iso=d=>d.toISOString().slice(0,10),today=()=>iso(new Date(Date.now()+32400000)),base='2026-12-01'
const esc=t=>String(t??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';')
function range(day,k){
 let x=new Date(day),y=new Date(day)
 if(k==='week'){x.setUTCDate(x.getUTCDate()-(x.getUTCDay()+6)%7);y=new Date(x);y.setUTCDate(y.getUTCDate()+6)}
 if(k==='month'){x.setUTCDate(1);y.setUTCMonth(y.getUTCMonth()+1,0)}
 if(k==='year'){x.setUTCMonth(0,1);y.setUTCMonth(11,31)}
 return {from:iso(x)<base?base:iso(x),to:iso(y)>today()?today():iso(y)}
}
const table=(h,rows)=>'<div style="overflow:auto"><table><thead><tr>'+h.split('|').map(t=>'<th>'+t+'</th>').join('')+'</tr></thead><tbody>'+rows.map(a=>'<tr>'+a.map(t=>'<td>'+esc(t)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'
const total=(days,key)=>days.reduce((v,x)=>v+(Number(x.v[key])||0),0), avg=(a,b)=>b?(a/b).toFixed(1):'0', pct=(a,b)=>b?(100*a/b).toFixed(1)+'%':'—'
const one=v=>v.summary||(!v.reviews&&!v.operated&&!v.cancelled&&!v.dock&&!v.visits&&!v.obs?'주요 활동 기록이 없습니다. 원본 입력을 확인하세요.':[
 v.dock?'상가 기록이 있습니다.':'',v.cancelled?'결항 '+v.cancelled+'항차.':'',
 v.rated?'별점 '+avg(v.stars,v.rated)+'점('+v.rated+'건).':'별점 미입력.',
 v.complaints?'개선 의견 '+v.complaints+'건을 고객불만 메뉴에서 확인하세요.':v.low?'낮은 별점의 후기 내용을 확인하세요.':v.operated&&!v.obs?'시야 기록을 확인하세요.':''
 ].filter(Boolean).join(' '))
export async function reports(root,db,viewer=false){
 root.innerHTML=`<style>.r56{line-height:1.65}.r56 .row56{display:flex;gap:9px;align-items:center;flex-wrap:wrap}.r56 button,.r56 input,.r56 select{border-radius:9px;background:#13344a;color:#f4fbff;padding:11px;border:1px solid #537385;min-width:0}.r56 button{cursor:pointer}.r56 button.active{background:#6fe2ce;color:#102538}.r56 .block{padding:16px;margin:16px 0;border:1px solid #789fa755;border-radius:14px}.r56 .cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(135px,1fr));gap:10px}.r56 .cards div{background:#57b7ae14;border-radius:13px;padding:13px}.r56 strong{font-size:24px;display:block}.r56 table{width:100%;white-space:nowrap;border-collapse:collapse}.r56 th,.r56 td{padding:11px;text-align:left;border-bottom:1px solid #799ba744}.r56 small{opacity:.85;color:inherit}.r56 summary{cursor:pointer;font-weight:bold}.r56 form input{max-width:150px;display:block}.r56 h3{margin:24px 0 8px}.r56 .accent{border-left:4px solid #52cab8}.r56 .warn{color:#d8813b}@media print{body *{visibility:hidden}.r56,.r56 *{visibility:visible}.r56{position:absolute;left:0;top:0;width:100%;color:#111}.r56 .tools,.r56 form{display:none}.r56 table{font-size:10px;white-space:normal}.r56 td,.r56 th{padding:3px}}</style>
 <div class=r56><div class="row56 tools"><select aria-label="집계 기간"><option value=day>일간</option><option value=week>주간 · 월~일</option><option value=month>월간</option><option value=year>연간</option></select>
 <input aria-label="기준일" type=date min="${base}" max="${today()}" value="${today()}"><button class=active data-read>조회</button><button data-refresh>원본 재집계</button><button data-print>인쇄</button></div><p data-state role=status></p><div data-body></div></div>`
 const q=s=>root.querySelector(s),out=q('[data-body]'),state=q('[data-state]'),day=q('input'),period=q('select')
 let id=0
 async function load(op='read',extra={}){
 const turn=++id,k=period.value
 if(!day.checkValidity()||!day.value)return day.reportValidity()
 const args=range(day.value,k)
 if(op==='refresh'&&(!confirm(args.from+' ~ '+args.to+'의 최신 집계를 원본으로 다시 계산할까요? 최초 저장본은 유지됩니다.')))return
 if(op==='refresh'&&k==='year')return alert('연간 자료는 월별로 재집계해 주세요.')
 state.textContent='집계 중…';out.replaceChildren()
 try{
 const {data,error}=await db.rpc('udo_report056',{op,args:{...args,...extra}})
 if(turn!==id)return
 if(error)throw error
 const rows=data.days,n=key=>total(rows,key),max=key=>Math.max(0,...rows.map(x=>Number(x.v[key])||0)),dayOnly=k==='day',v=rows[0].v
 state.textContent=args.from+' ~ '+args.to+'　·　'+rows.filter(x=>x.origin).length+' / '+rows.length+'일 저장　·　16:50 '+(data.timer?'예약됨':'타이머 확인 필요')+'　·　GPT '+(data.gpt?'작업 예약됨':'미연결')
 const wish={};for(const x of rows)for(const [t,c] of Object.entries(x.v.wishes||{}))wish[t]=(wish[t]||0)+Number(c)
 const ordered=Object.entries(wish).sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0]))
 const special=rows.filter(x=>x.v.cancelled||x.v.dock)
 const ai=data.ai.find(x=>x.period===k&&x.day===args.to)
 const stale=ai&&rows.some(r=>Date.parse(r.updated)>Date.parse(ai.at))
 const names=[['운항 항차',n('operated')],['결항 항차',n('cancelled')],['상가 일수',n('dock')],['전체 리뷰',n('reviews')],['평균 별점',avg(n('stars'),n('rated'))+' / 5'],['개선 의견',n('complaints')],['전용 QR 접속',n('qr')],['미발권 → 탑승',pct(n('completed'),n('before'))]]
 const brief=dayOnly?one(v):[n('reviews')?'후기 '+n('reviews')+'건 중 별점이 있는 '+n('rated')+'건에서 4~5점 '+n('high')+'건, 1~2점 '+n('low')+'건입니다.':'기간 내 접수된 리뷰가 없습니다.',n('complaints')?'개선 의견 '+n('complaints')+'건을 먼저 확인하세요.':'',ordered.length?'최다 희망 시간은 '+ordered.filter(x=>x[1]===ordered[0][1]).map(x=>x[0]).join(' · ')+'입니다.':'',n('cancelled')?'결항일의 풍속과 파고를 특이사항에서 확인하세요.':''].join(' ')
 const metrics=(title,items)=>'<h3>'+title+'</h3><div class=cards>'+items.map(([l,value])=>'<div><small>'+l+'</small><strong>'+esc(value)+'</strong></div>').join('')+'</div>'
 const group={}
 for(const row of rows)(group[row.d.slice(0,k==='year'?7:10)]??=[]).push(row)
 out.innerHTML='<h2>'+args.from+(dayOnly?'':' ~ '+args.to)+'</h2>'+
 (rows.some(x=>!x.origin)?'<p class=warn>저장 전 날짜가 있습니다. 0으로 표시하며 일간·월간 조회에서 원본 재집계가 가능합니다.</p>':'')+
 (n('workMissing')?'<p class=warn>기존 수동 기록표 연결 확인 필요 · 운항은 직원 출항 기록 기준입니다. 일간 보완 입력을 사용할 수 있습니다.</p>':'')+
 (n('flowMissing')?'<p class=warn>055 유입 통계 미연결 · 유입값을 0으로 표시합니다.</p>':'')+
 metrics('주요 기록',names)+
 '<div class="block accent"><b>'+(ai?.answer?'GPT 한마디 · 생성 당시 기준':'집계 한마디 · 규칙 기반')+'</b><p>'+esc(ai?.answer||brief)+'</p><small>'+esc(ai?.state||'GPT 결과가 없을 때는 집계 수치로만 요약합니다.')+(stale?' · 생성 후 재집계됨. 최신 수치를 우선하세요.':'')+'</small></div>'+
 '<small>미입력은 0으로 표시합니다. 관측·별점 평균에서 미입력은 제외합니다. 최초 16:50 기록과 이후 보정본은 구분됩니다.</small>'+
 metrics('운항과 수중 관측',[['직원 출항 기록',n('departed')],['출항 안내 보류',n('held')],['기존 코스',n('original')],['제2코스',n('second')],['코스 미확인',n('unknown')],['시야 관측',n('obs')],['평균 시야',avg(n('vis'),n('obs'))+' m'],['물고기 많음',n('good')],['너울 많음',n('rough')],['조류 있음',n('current')],['녹조류 있음',n('green')]])+
 '<p>운항 수는 보완 입력 → 일일 운영 기록 → 직원 출항 기록 순으로 적용합니다. 자동 안내와 보류는 실제 운항·결항에 더하지 않습니다. 코스는 직원 출항 시각표에 당시 마지막 코스를 적용합니다. 시야 6 이상은 6으로 계산합니다.</p>'+
 metrics('공연과 이벤트',[['해녀공연 횟수',n('shows')],['와인 공연 횟수',n('wine')],['해녀 진행 관측',n('showLog')],['와인 진행 관측',n('wineLog')],['이벤트 시작',n('events')],['미션 참여',n('missions')],['성공',n('success')],['할인권 사용',n('coupon')],['경품 지급',n('gift')]])+
 '<p>공연 횟수는 일간 보완 입력 기준이며 오전·오후 관측 횟수와 다릅니다. 이벤트는 공개 행사 시작일 기준이며 보완 입력을 우선합니다.</p>'+
 metrics('고객 반응과 희망 항차',[['사진 등록',n('photo')],['물고기·피딩 언급',n('fishText')],['시야 언급',n('viewText')],['대기 언급',n('waitText')],['친절 언급',n('kindText')]])+
 '<p>후기별 키워드는 중복될 수 있으며 긍정·불만 판정에 쓰지 않습니다. 승선 후기에는 탑승일을, 수동 후기는 등록일을 적용합니다.</p>'+table('희망 시간|응답 수',ordered.length?ordered:[['미입력',0]])+
 metrics('고객 유입과 안내',[['수기 예약 인원',n('reserved')],['수기 발권 인원',n('issued')],['수기 탑승 인원',n('passengers')],['접속 건수',n('visits')],['미발권 추정',n('before')],['이후 발권 응답',n('converted')],['이후 탑승 응답',n('completed')],['전환 일행 인원',n('heads')],['전체 탑승 응답 인원',n('boardedHeads')],['우도행 선택',n('ferry')],['잠수함 미이용',n('onlyFerry')],['입도 응답',n('landed')],['안내 초안',n('drafts')],['방별 수신 확인',n('checks')]])+
 '<small>고객 응답과 직원 체크 기준입니다. 같은 날 같은 브라우저 1건이며 실제 검표나 카카오 전송 성공 건수가 아닙니다.</small>'+
 metrics('성산 기상 · 우도 해상',[['평균 기온',avg(n('tempSum'),n('tempN'))+' ℃'],['최대 풍속',max('wind')+' m/s'],['최대 유의파고',max('wave')+' m'],['평균 수온',avg(n('waterSum'),n('waterN'))+' ℃']])+
 '<h3>결항·상가 기간의 날씨</h3>'+table('날짜|결항|상가|성산 최대 풍속|우도 최대 유의파고|사유',special.length?special.map(({d,v})=>[d,v.cancelled,v.dock?'상가':'—',v.windN?v.wind+' m/s':'0 · 미관측',v.waveN?v.wave+' m':'0 · 미관측',v.reason]):[['해당 없음',0,'—','—','—','—']])+
 '<p>검사 계획 참고 · 2027. 1. 9. 용궁51호, 11일 용궁3호, 12일 씨월드호 상가 예정. 19일 용궁3호·씨월드호, 21일 오전 9시 용궁51호 하가 예정입니다. 실제 상가일은 일간 기록에서 체크하세요.</p>'+
 '<h3>'+(k==='year'?'월별':'일별')+' 집계</h3>'+table('기간|운항|결항|리뷰|별점|개선|접속|해녀|와인|이벤트',Object.entries(group).map(([date,list])=>[date,...['operated','cancelled','reviews'].map(key=>total(list,key)),avg(total(list,'stars'),total(list,'rated')),...['complaints','visits','shows','wine','events'].map(key=>total(list,key))]))+
 '<details class=block><summary>날짜별 한마디 및 저장 이력</summary>'+rows.map(x=>'<p><b>'+x.d+' · '+esc(x.origin||'미저장')+'</b>　'+esc(data.ai.find(y=>y.day===x.d&&y.period==='day')?.text||one(x.v))+'</p>').join('')+'</details>'
 extend(out,db,args,rows,data.ai).catch(()=>{})
 if(dayOnly){
 const m=v.manual||{},r=rows[0]
 if(r.first)out.insertAdjacentHTML('beforeend','<div class=block>최초 저장 · '+esc(r.origin)+' / '+new Date(r.saved).toLocaleString('ko-KR',{timeZone:'Asia/Seoul'})+'<p>운항 '+r.first.operated+'항차 · 리뷰 '+r.first.reviews+'건 · 접속 '+r.first.visits+'건</p>최근 보정 · '+new Date(r.updated).toLocaleString('ko-KR',{timeZone:'Asia/Seoul'})+'</div>')
 if(!viewer){
 out.insertAdjacentHTML('beforeend','<form class=block><b>일간 보완 입력 · '+args.from+'</b><p>빈칸은 원본 우선, 수치 0은 명시적인 0으로 적용합니다. 원본 기록은 바뀌지 않습니다.</p><div class=row56>'+Object.entries({operated:'운항',cancelled:'결항',shows:'해녀공연',wine:'와인 공연',events:'행사 시작'}).map(([key,l])=>'<label>'+l+'<input name="'+key+'" type=number min=0 max=9999 value="'+esc(m[key])+'"></label>').join('')+'<label><input type=checkbox name=dock '+(m.dock?'checked':'')+'>상가일</label><input name=reason maxlength=140 placeholder="특이사항·결항 사유" value="'+esc(m.reason)+'"><button>보완 저장</button></div></form>')
 q('form').onsubmit=e=>{e.preventDefault();if(day.value!==args.from||period.value!=='day')return;const fields=Object.fromEntries(new FormData(e.target));load('save',{...fields,dock:!!fields.dock})}
 }}
 }catch(e){state.textContent='자료를 불러오지 못했습니다 · '+e.message}
 }
 q('[data-refresh]').hidden=viewer;q('[data-refresh]').onclick=()=>load('refresh');q('[data-read]').onclick=()=>load();q('[data-print]').onclick=()=>window.print()
 day.onchange=period.onchange=()=>load();await load()
}
