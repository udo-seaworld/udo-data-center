import {studio} from './studio059b.js'
import {renderExtra} from './extra.js?v=0101';
import {feedPage,renderWorkspace,renderHome,workspaceMenus} from './workspace.js?v=050';
import {renderTourism} from './tourism059b.js';
import {renderMemo} from './memo059b.js';
import {renderBuilder} from "./page-builder.js?v=091";
import {db,profile} from './auth.js';
const $=s=>document.querySelector(s);const customer=['인지 경로','전광판 QR 유입','고객 리뷰 관리','갤러리 관리','희망 항차 선호도','고객불만','QR 유입 및 탑승 전환']
const pages={
 office:['예약실 전용 페이지','금일 예약 톡','명일 예약 톡','태블릿 FAQ','전산 인원 확인','실시간 운항 현황','시야 기록','운항부 입력',...customer,'고객 콘텐츠','통계 및 보고서','개발요청'],
 crew:['운항부 전용 페이지','시야 기록','운항부 입력','개발요청'],
 sales:['영업부 전용 페이지','희망 항차 선호도','인지 경로','전광판 QR 유입','고객불만','고객 리뷰 관리','고객 콘텐츠','제주관광데이터','통계 및 보고서','개발요청'],
 ticket:['매표실 전용 페이지','바코드 인증','전산 인원 확인','실시간 운항 현황','태블릿 FAQ']
}
const keyB=new URLSearchParams(location.search).get('dept'),dept=Object.hasOwn(pages,keyB)?keyB:''
const menus=dept?[...pages[dept].slice(1),'통합 대시보드로']:['통합 대시보드','금일 예약 톡','명일 예약 톡','전용 페이지','　예약실 전용 페이지','　운항부 전용 페이지','　영업부 전용 페이지','　발권 고객 안내 열기','　태블릿 FAQ','　매표실 전용 페이지','　개발요청','발권 고객 안내','운영 기록','　일일 운영 기록','　이용객 및 예약 경로 기록','　기상 및 해상 환경','　전산 인원 확인','　실시간 운항 현황','　시야 기록','　운항부 입력','디지털 유입','　디지털 유입 분석','고객 데이터 및 의견 수집',...customer.map(x=>'　'+x),'고객 콘텐츠','제주관광데이터','통계 및 보고서']
let private631=false,uid631=null,ownerB=false
let viewer037=false;const navButtons=new Map(), navGroups=[];
function openGroup(group){for(const g of navGroups){const open=g===group;g.body.hidden=!open;g.button.setAttribute('aria-expanded',String(open));}}
function markActive(name){for(const [key,b] of navButtons){const active=key===name.trim();b.classList.toggle('nav-active',active);if(active)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current');}const group=navGroups.find(g=>g.names.includes(name.trim()));if(group)openGroup(group);}
function buildNav(){const nav=$('#nav');nav.replaceChildren();for(let i=0;i<menus.length;i++){const name=menus[i];const b=document.createElement('button');b.type='button';b.textContent=name.trim();if(menus[i+1]?.startsWith('　')){const body=document.createElement('div');body.className='nav-children';body.id='nav-group-'+i;body.hidden=true;b.className='nav-group';b.setAttribute('aria-expanded','false');b.setAttribute('aria-controls',body.id);const group={button:b,body,names:[]};navGroups.push(group);b.onclick=()=>openGroup(body.hidden?group:null);nav.append(b,body);while(menus[i+1]?.startsWith('　')){const child=menus[++i].trim();const c=document.createElement('button');c.type='button';c.textContent=child;if(child==='디지털 유입 분석'){c.disabled=true;c.textContent+=' · 중지'}c.onclick=()=>show(child);group.names.push(child);navButtons.set(child,c);body.append(c);}}else{b.onclick=()=>show(name);navButtons.set(name.trim(),b);nav.append(b);}}}
let closeWeather;
function show(name){
name=name.trim();if(name==='전산 인원 확인'&&!private631)return
const selected=Object.keys(pages).find(k=>pages[k][0]===name)
if(selected){location.assign('dashboard.html?dept='+selected);return}
if(name==='통합 대시보드로'){location.assign('dashboard.html');return}
if(name==='발권 고객 안내 열기')name='발권 고객 안내'
if(name==='디지털 유입 분석')return

closeWeather?.(); closeWeather=null;
markActive(name);$('#detail').replaceChildren();$('#heading').textContent=name.trim();$('#tiles').replaceChildren();const isGuide=['금일 예약 톡','명일 예약 톡','ai승인전/수동 항차 공유'].includes(name.trim());
$('#subtitle').textContent=isGuide?'전산 자료 조회 · 항차 선택 · 직원 수동 발송':'수중 관측 · 해상 예보 · 제주 관광데이터';
if(dept)$('#subtitle').textContent=pages[dept][0]
if(name==='태블릿 FAQ'){
 $('#subtitle').textContent='고객용 다국어 질문·답변 · 태블릿 전용 화면';
 const panel=$('#detail'),toolbar=document.createElement('div');
 toolbar.style.cssText='display:flex;gap:12px;flex-wrap:wrap;align-items:center;margin-bottom:12px';
 const a=document.createElement('a');a.href='faq.html?kiosk=1';a.target='_blank';a.rel='noopener';a.textContent='태블릿용 FAQ 새 창에서 열기 ↗';
 a.style.cssText='display:inline-block;padding:12px 16px;border-radius:10px;background:#12717b;color:#fff;font-weight:700;text-decoration:none';
 const note=document.createElement('span');note.textContent='태블릿 전용 주소는 로그인 없이 열립니다. 90초 동안 조작이 없으면 초기 화면으로 복귀합니다.';
 toolbar.append(a,note);
 const frame=document.createElement('iframe');frame.src='faq.html';frame.title='고객용 다국어 FAQ 미리보기';frame.style.cssText='width:100%;height:80vh;border:0;border-radius:12px;background:#eef6f8;display:block';
 panel.append(toolbar,frame);return;
}
if(name==='전산 인원 확인'){const h=document.createElement('div');$('#detail').append(h);$('#subtitle').textContent='개인 전용 · 예약 기준';import('./counts063.js?v=631').then(m=>m.mount(h,db));return}
if(name==='실시간 운항 현황'){const h=document.createElement('div');$('#detail').append(h);import('./board065.js').then(m=>m.board(h,db));return}
if(name==='전광판 QR 유입'){panel64($('#detail'));return}
if(name==='인지 경로'){panel60($('#detail'));return}
if(name==='개발요청'){renderMemo($('#detail')).catch(e=>$('#detail').textContent=e.message);return}
if(name==='바코드 인증')name='할인권 확인·사용'
if(['시야 기록','운항부 입력'].includes(name.trim())){
 const desk=name.trim()==='시야 기록';$('#subtitle').textContent='운항부 데이터 · 오전 1회 / 오후 선택';
 const path='crew050.html'+(desk?'#desk':'');const a=document.createElement('a');a.href=path;a.target='_blank';a.rel='noopener';a.textContent='새 창에서 열기 ↗';a.style.color='inherit'
 const frame=document.createElement('iframe');frame.src=path;frame.title=name.trim();frame.style.cssText='border:0;width:100%;height:80vh;border-radius:16px;margin-top:12px';$('#detail').append(a,frame);return}
if(name.trim()==='QR 유입 및 탑승 전환'){
 $('#subtitle').textContent='한국 시간 · 날짜별 브라우저 기준 · 고객 자가 응답';
 const host=document.createElement('div');$('#detail').append(host);
 import('./flow055.js?v=070').then(m=>m.flow(host,db)).catch(()=>host.textContent='flow055.js 파일을 확인하세요.');return}
if(name.trim()==='고객불만'){const h=document.createElement('div');document.querySelector('#detail').append(h);document.querySelector('#subtitle').textContent='직원 전용 · 불만 및 개선 요청';import('./desk043.js?v=045').then(m=>m.complaints(h,db));return}
if(name==='발권 고객 안내'){const h=document.createElement('div');document.querySelector('#detail').append(h);document.querySelector('#subtitle').textContent='매표실 · 운항 신호와 고객 응답';import('./desk043.js?v=045').then(m=>m.desk(h,db)).catch(()=>h.textContent='고객 관리 파일을 확인하세요.');return}
if(name==='스캐너 점검'){
 $('#subtitle').textContent='스캐너 읽기 전용 · 할인권이 사용되지 않습니다.'
 const panel=$('#detail')
 panel.innerHTML='<form><label>스캐너로 할인권을 읽어 주세요.<input autocomplete="off" inputmode="numeric" maxlength="30"></label><button>읽은 번호 확인</button></form><p role="status"></p>'
 const input=panel.querySelector('input')
 panel.querySelector('form').onsubmit=e=>{e.preventDefault();const n=input.value.replace(/[\s-]/g,'');panel.querySelector('p').textContent=/^40\d{18}$/.test(n)?'인식 번호 '+n+' · 화면의 번호와 대조하세요. 실제 사용 가능 여부는 할인권 확인·사용에서 조회합니다.':'행사 할인권 20자리를 다시 읽어 주세요.';input.select()}
 input.focus();return}
if(name==='할인권 확인·사용'){const host=document.createElement('div');$('#detail').append(host);$('#subtitle').textContent='직원 전용 · 행사 할인권';import('./cash040.js').then(m=>m.cash(host,db)).catch(()=>host.textContent='인증 화면을 다시 열어 주세요.');return}
if(['고객 콘텐츠','이벤트 페이지·QR'].includes(name)){
 $('#subtitle').textContent='행사와 고객 체험, 혜택 설정, 현장 처리'
 const host=document.createElement('div');$('#detail').append(host)
 if(name==='고객 콘텐츠'){
 studio(host,db,show)
 }else import('./events059b.js').then(m=>m.events(host,db)).catch(()=>host.textContent='행사 화면을 열 수 없습니다. 다시 접속해 주세요.')
 return
}
if(['모바일 해저 탐험증','희망 항차 선호도'].includes(name.trim())){
 const top=document.createElement('div'),body=document.createElement('div');$('#detail').append(top,body)
 const pref=name.trim()==='희망 항차 선호도'
 if(pref)renderWorkspace(body,'preference')
 import('./votes038.js?v=043').then(m=>m.view(top,db,pref)).catch(()=>top.textContent='월간 집계를 불러오지 못했습니다.');return}
if(name==='예약실 전용 페이지'||name==='통계 및 보고서'||isGuide){
 const reports=name==='통계 및 보고서';const h=document.createElement('div');$('#detail').append(h)
 $('#subtitle').textContent=reports?'운항 · 리뷰 · 기상 · 고객 유입 / 한국 시간 기준':'전산 자료 조회 · 항차 선택 · 직원 수동 발송'
 const mod=reports?import('./reports059b.js'):import('./office056.js?v=20261230black072')
 mod.then(m=>{if(h.isConnected)return reports?m.reports(h,db,viewer037||dept==='sales'):m.office(h,db,viewer037||dept==='sales',{offset:name==='명일 예약 톡'?1:0,privateCounts:private631,bridge:private631,onMode:i=>{const title=i===1?'명일 예약 톡':'금일 예약 톡';markActive(title);$('#heading').textContent=title}})}).catch(e=>h.textContent='화면 로딩 실패 · '+e.message);return}
if(['갤러리 관리','고객 리뷰 관리'].includes(name.trim())&&!(name.trim()==='고객 리뷰 관리'&&viewer037)){const host=document.createElement('div');$('#detail').append(host);import('./content059b.js').then(m=>{if(host.isConnected)m.mount(host,db,name.trim()==='갤러리 관리'?'gallery':'review')}).catch(()=>host.textContent='목록을 불러오지 못했습니다. 다시 접속해 주세요.');return;}
if(['고객 리뷰 관리' ,'콘텐츠 제작 현황'].includes(name.trim())){feedPage($('#detail'),name.trim());return;}if(name==='통합 대시보드'){const detail=$("#detail");renderHome(detail,show);const shortcuts=document.createElement("div");shortcuts.className="airport-actions";for(const name of ["금일 예약 톡","명일 예약 톡"]){const b=document.createElement("button");b.type="button";b.textContent=name;b.onclick=()=>show(name);shortcuts.append(b)}$("#tiles").append(shortcuts);const home=detail.querySelector("#seaHome");import("./weather-home.js?v=010254").then(m=>{if(home.isConnected)closeWeather=m.start(home,db,show)}).catch(()=>{home.textContent="관측 요약을 열 수 없습니다."});return;}if(['고객 리뷰 관리','콘텐츠 제작 현황','통계 및 보고서','이용객 및 예약 경로 기록'].includes(name)){renderExtra($('#detail'),name).catch(e=>$('#detail').textContent=e.message);return;}if(name.trim()==='기상 및 해상 환경'){
 const host=document.createElement('div');
 $('#detail').append(host);
 const manual=(target=host)=>renderWorkspace(target,'weather').catch(()=>target.textContent='기록 화면 조회 실패');
 host.textContent='관측 자료를 불러오는 중…';
 import('./weather.js?v=010254').then(m=>{
 if(host.isConnected)closeWeather=m.openWeather(host,db,manual);
 }).catch(()=>{if(host.isConnected)manual()});
 return;
}
if(workspaceMenus[name.trim()]){renderWorkspace($('#detail'),workspaceMenus[name.trim()]).catch(e=>$('#detail').textContent=e.message);return;}if(name.trim()==='제주관광데이터'){renderTourism($('#detail'),ownerB&&!dept).catch(e=>$('#detail').textContent=e.message);return;}if(name.trim()==='업무 메모 및 피드백'){renderMemo($('#detail'));return;}if(name.trim()==='웹페이지 제작기'){renderBuilder($('#detail'));return;}$('#detail').textContent='왼쪽 메뉴에서 업무를 선택하세요.';}
try{const p=await profile();if(!p){location.replace('index.html');}else{ownerB=p.role==='owner';
if(ownerB){try{
 const session=(await db.auth.getSession()).data.session
 uid631=session?.user?.id
 private631=!!uid631&&(await db.rpc('udo_access631')).data===true
}catch{private631=false}}
if(!private631){const idx=menus.findIndex(x=>x.trim()==='전산 인원 확인');if(idx>=0)menus.splice(idx,1)}
viewer037=p.role==='viewer';if(dept)document.querySelector('header strong').textContent=pages[dept][0];$('#who').textContent=(p.display_name||'직원')+' / '+p.role;$('#loading').hidden=true;$('#app').hidden=false;buildNav();show(menus[0]);}}catch(e){$('#loading').textContent='권한 확인 실패: '+e.message;}
$('#menu').onclick=()=>$('#nav').classList.toggle('closed');$('#theme').onclick=()=>{document.body.classList.toggle('light');localStorage.setItem('udo-theme072',document.body.classList.contains('light')?'light':'dark');};if(localStorage.getItem('udo-theme072')==='light')document.body.classList.add('light');$('#logout').onclick=async()=>{const {error}=await db.auth.signOut();if(error){alert(error.message);return;}location.replace('index.html');};db.auth.onAuthStateChange((event,session)=>{if(event==='SIGNED_OUT'||(private631&&session?.user?.id!==uid631)){private631=false;$('#app').replaceChildren();location.replace('index.html')}});window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()});

function panel60(h){
 const now=new Date(Date.now()+32400000).toISOString().slice(0,10)
 h.innerHTML='<section class=box><h3>우도잠수함을 알게 된 경로</h3><input type=date aria-label="시작일"> ~ <input type=date aria-label="종료일"><button>조회</button><p>발권 후 대기 중 선택 응답 · 브라우저별 하루 1회 기준 · 실제 구매처·예약 및 탑승 인원과 별도</p><div aria-live="polite"></div></section>'
 const [f,t]=h.querySelectorAll('input'),out=h.querySelector('div'),btn=h.querySelector('button')
 f.value=now.slice(0,8)+'01';t.value=now
 const groups=[
  ['온라인 예약·구매 사이트',{official:'공식 홈페이지',naver_booking:'네이버 예약',coupang:'쿠팡','11st':'11번가',yanolja:'야놀자',tourpass:'투어패스',tamnao:'탐나오',ls:'엘에스(LS)',vpass:'브이패스',tripcom:'트립닷컴',online_other:'기타 온라인 예약처'}],
  ['인터넷·SNS 검색',{naver_search:'네이버 검색',naver_cafe:'네이버 카페',google:'구글',sns:'인스타그램·SNS',search_other:'기타 인터넷·SNS'}],
  ['렌터카',{car:'렌터카'}],['숙소',{stay:'숙소'}],['현장에서',{onsite:'현장'}],['지인 추천',{referral:'지인 추천'}],['기타',{other:'기타'}]
 ]
 btn.onclick=async()=>{
 btn.disabled=true;out.textContent='조회 중…'
 try{
 if(!f.value||!t.value||t.value<f.value||t.valueAsNumber-f.valueAsNumber>365*86400000){out.textContent='시작일부터 최대 366일까지 선택해 주세요.';return}
 const params={first_day:f.value,last_day:t.value}
 const [prev,next]=await Promise.allSettled([db.rpc('udo_source_stats060',params),db.rpc('udo_engagement_stats070',params)])
 const read=r=>r.status==='fulfilled'&&!r.value.error&&Array.isArray(r.value.data)?r.value.data:null
 const old=read(prev),newRows=read(next),data=newRows?.filter(r=>r.kind==='source')
 out.replaceChildren()
 function row(tag,s){let x=document.createElement(tag);x.textContent=s;out.append(x);return x}
 const sum=list=>(list||[]).reduce((a,r)=>a+Number(r.n||0),0)
 if(old===null&&data==null){row('p','집계 조회 실패 · 직원 권한과 SQL 설치 상태를 확인해 주세요.');return}
 const total=sum(old)+sum(data),pct=n=>total?(100*n/total).toFixed(1)+'%':'—'
 row('h3','총 '+total.toLocaleString()+'건'+(old===null||data==null?' (일부 자료)':''))
 if(data==null)row('p','신규 응답 조회 불가 · 070 SQL 설치 상태를 확인해 주세요.')
 else{
 row('h3','신규 응답 · '+sum(data).toLocaleString()+'건')
 const counts=k=>sum(data.filter(r=>r.detail===k))
 for(const [group,items] of groups){
 const n=Object.keys(items).reduce((v,k)=>v+counts(k),0)
 const title=row('p',group+'　'+n.toLocaleString()+'건 · '+pct(n));title.style.fontWeight='700'
 if(Object.keys(items).length>1){const details=document.createElement('details');const summary=document.createElement('summary');summary.textContent='상세 보기';details.append(summary)
 for(const [k,label] of Object.entries(items)){const d=document.createElement('div');d.textContent=label+'　'+counts(k).toLocaleString()+'건';d.style.cssText='padding:6px 14px;border-bottom:1px solid #7893a633';details.append(d)}out.append(details)}
 }
 }
 if(old===null)row('p','기존 060 응답 조회 불가 · 기존 집계 권한을 확인해 주세요.')
 else{
 row('h3','기존 응답(변경 전) · '+sum(old).toLocaleString()+'건')
 for(const [k,label] of Object.entries({naver:'네이버',site:'다른 사이트',cafe:'네이버 카페',car:'렌터카 회사',stay:'숙박업체',google:'구글',onsite:'현장'})){
 const list=old.filter(r=>r.channel===k),n=sum(list)
 row('p',label+'　'+n.toLocaleString()+'건 · '+pct(n))
 if(k==='onsite'||k==='cafe')for(const r of list)row('div','　↳ '+(k==='cafe'?(r.detail||'이름 미입력'):(({desk:'매표소',banner:'배너',other:'기타'})[r.detail]||'기타'))+'　'+r.n+'건')
 }
 }
 row('small','비율은 조회된 기존·신규 응답 합계 기준입니다. 신규 항목은 패치 적용 이후부터 집계됩니다.')
 }catch{out.textContent='집계를 불러오지 못했습니다. 직원 권한과 SQL 설치 상태를 확인해 주세요.'}finally{btn.disabled=false}}
 btn.click()
}

function panel64(h){
 $('#subtitle').textContent='고객 데이터 및 의견 수집 · 전광판 QR'
 const day=new Date(Date.now()+32400000).toISOString().slice(0,10)
 h.innerHTML='<div class="box"><h3>전광판 QR 유입</h3><input type=date value="'+day.slice(0,8)+'01"> ~ <input type=date value="'+day+'"> <button>조회</button><div id="stats64"></div><p>한국 시간 기준 같은 브라우저의 하루 방문은 1건입니다. 각 경로는 중복 선택할 수 있습니다. 희망 인원은 마지막 확인값이며 문의·상품 클릭은 예약이나 발권을 의미하지 않습니다.</p></div>'
 const [from,to]=h.querySelectorAll('input'),out=h.querySelector('#stats64'),btn=h.querySelector('button')
 btn.onclick=async()=>{
 if(!from.value||!to.value||from.value>to.value){out.textContent='조회 기간을 확인해 주세요.';return}
 btn.disabled=true;out.textContent='조회 중…'
 try{const {data,error}=await db.rpc('udo_stats064',{lo:from.value,hi:to.value})
 if(error||!Array.isArray(data))throw Error()
 out.innerHTML=['안내 페이지 방문','잠수함 선택','우도행 선택','인원 확인','탑승 희망 인원','성인','청소년','소인','전화 버튼 클릭','트립닷컴 클릭'].map((s,j)=>'<div style="display:flex;justify-content:space-between;padding:12px;border-bottom:1px solid #7893a644">'+s+'<strong>'+Number(data[j]).toLocaleString()+(j>=4&&j<=7?'명':'건')+'</strong></div>').join('')
 }catch{out.textContent='조회 실패 · 064 SQL 적용 여부와 직원 권한을 확인해 주세요.'}finally{btn.disabled=false}}
 btn.click()
}
