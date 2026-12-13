import {renderExtra} from './extra.js?v=0101';
import {feedPage,renderWorkspace,renderHome,workspaceMenus} from './workspace.js?v=010360';
import {renderTourism} from './tourism.js?v=0100';
import {renderMemo} from './memo.js?v=0101';
import {renderCompletion} from './completion-admin.js?v=097';
import {renderGift} from "./gift-admin.js?v=097";
import {renderMissions} from "./mission-builder.js?v=0941";
import {renderBuilder} from "./page-builder.js?v=091";
import {renderDesign} from './coupon-design.js?v=062';
import {renderCoupon} from './coupon-test.js?v=062';
import {renderTest} from './barcode-test.js';
import {db,profile} from './auth.js';
const $=s=>document.querySelector(s);const menus=["통합 대시보드", "가이드 시야 및 성산날씨 안내문", "운영 기록", "　일일 운영 기록", "　이용객 및 예약 경로 기록", "　수중 환경 관측", "　기상 및 해상 환경", "디지털 유입", "　디지털 유입 분석", "고객 데이터 및 의견 수집", "　고객 리뷰 관리", "　갤러리 관리", "　희망 항차 선호도", "디지털 콘텐츠 제작 및 관리", "　콘텐츠 제작 현황", "　제휴 SECRET DIVE", "　모바일 해저 탐험증", "　모바일 해저 탐험 가이드", "　시즌별 이벤트 QR", "　웹페이지 제작기", "　미션 제작기", "　할인권 통합 관리", "　경품 관리 테스트", "　보상 완료 화면 편집", "　할인권 인증 테스트", "　바코드 테스트", "제주관광데이터", "통계 및 보고서", "업무 협업", "　업무 메모 및 피드백", "　프로젝트 관리", "시스템 설정"];
let viewer037=false;const navButtons=new Map(), navGroups=[];
function openGroup(group){for(const g of navGroups){const open=g===group;g.body.hidden=!open;g.button.setAttribute('aria-expanded',String(open));}}
function markActive(name){for(const [key,b] of navButtons){const active=key===name.trim();b.classList.toggle('nav-active',active);if(active)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current');}const group=navGroups.find(g=>g.names.includes(name.trim()));if(group)openGroup(group);}
function buildNav(){const nav=$('#nav');nav.replaceChildren();for(let i=0;i<menus.length;i++){const name=menus[i];const b=document.createElement('button');b.type='button';b.textContent=name.trim();if(menus[i+1]?.startsWith('　')){const body=document.createElement('div');body.className='nav-children';body.id='nav-group-'+i;body.hidden=true;b.className='nav-group';b.setAttribute('aria-expanded','false');b.setAttribute('aria-controls',body.id);const group={button:b,body,names:[]};navGroups.push(group);b.onclick=()=>openGroup(body.hidden?group:null);nav.append(b,body);while(menus[i+1]?.startsWith('　')){const child=menus[++i].trim();const c=document.createElement('button');c.type='button';c.textContent=child;c.onclick=()=>show(child);group.names.push(child);navButtons.set(child,c);body.append(c);}}else{b.onclick=()=>show(name);navButtons.set(name.trim(),b);nav.append(b);}}}
let closeWeather;
function show(name){
closeWeather?.(); closeWeather=null;
markActive(name);$('#detail').replaceChildren();$('#heading').textContent=name.trim();$('#tiles').replaceChildren();const isGuide=name.trim()==='가이드 시야 및 성산날씨 안내문';
$('#subtitle').textContent=isGuide?'가이드 안내 · 카카오톡 문구 작성 및 복사':'수중 관측 · 해상 예보 · 제주 관광데이터';
if(['모바일 해저 탐험증','희망 항차 선호도'].includes(name.trim())){
 const top=document.createElement('div'),body=document.createElement('div');$('#detail').append(top,body)
 const pref=name.trim()==='희망 항차 선호도'
 if(pref)renderWorkspace(body,'preference')
 import('./votes038.js').then(m=>m.view(top,db,pref)).catch(()=>top.textContent='월간 집계를 불러오지 못했습니다.');return}
if(isGuide){const host=document.createElement('div');$('#detail').append(host);import('./guide.js?v=010360').then(m=>{if(host.isConnected)m.guide(host,db)}).catch(()=>host.textContent='안내문 화면을 열 수 없습니다.');return;}
if(['갤러리 관리','고객 리뷰 관리'].includes(name.trim())&&!(name.trim()==='고객 리뷰 관리'&&viewer037)){const host=document.createElement('div');$('#detail').append(host);import('./content038.js').then(m=>{if(host.isConnected)m.mount(host,db,name.trim()==='갤러리 관리'?'gallery':'review')}).catch(()=>host.textContent='037 파일을 확인하세요.');return;}
if(['고객 리뷰 관리' ,'콘텐츠 제작 현황'].includes(name.trim())){feedPage($('#detail'),name.trim());return;}if(name===menus[0]){const detail=$("#detail");renderHome(detail,show);const home=detail.querySelector("#seaHome");import("./weather-home.js?v=010254").then(m=>{if(home.isConnected)closeWeather=m.start(home,db,show)}).catch(()=>{home.textContent="관측 요약을 열 수 없습니다."});return;}if(['고객 리뷰 관리','콘텐츠 제작 현황','통계 및 보고서','이용객 및 예약 경로 기록'].includes(name)){renderExtra($('#detail'),name).catch(e=>$('#detail').textContent=e.message);return;}if(name.trim()==='기상 및 해상 환경'){
 const host=document.createElement('div');
 $('#detail').append(host);
 const manual=(target=host)=>renderWorkspace(target,'weather').catch(()=>target.textContent='기록 화면 조회 실패');
 host.textContent='관측 화면 준비 중…';
 import('./weather.js?v=010254').then(m=>{
 if(host.isConnected)closeWeather=m.openWeather(host,db,manual);
 }).catch(()=>{if(host.isConnected)manual()});
 return;
}
if(workspaceMenus[name.trim()]){renderWorkspace($('#detail'),workspaceMenus[name.trim()]).catch(e=>$('#detail').textContent=e.message);return;}if(name.trim()==='제주관광데이터'){renderTourism($('#detail')).catch(e=>$('#detail').textContent=e.message);return;}if(name.trim()==='업무 메모 및 피드백'){renderMemo($('#detail'));return;}if(name.trim()==='보상 완료 화면 편집'){renderCompletion($('#detail')).catch(e=>$('#detail').textContent=e.message);return;}if(name.trim()==='경품 관리 테스트'){renderGift($('#detail'));return;}if(name.trim()==='미션 제작기'){renderMissions($('#detail')).catch(e=>$('#detail').textContent=e.message);return;}if(name.trim()==='웹페이지 제작기'){renderBuilder($('#detail'));return;}if(name.trim()==='할인권 통합 관리'){renderDesign($('#detail'));return;}if(name.trim()==='할인권 인증 테스트'){renderCoupon($('#detail'));return;}if(name.trim()==='바코드 테스트'){renderTest($('#detail'));return;}$('#detail').textContent=name===menus[0]?'직원 인증 연결 완료 후 각 운영 모듈을 순차적으로 연결합니다.':'이 메뉴는 준비 중입니다. 아직 조회·수정 기능이 연결되지 않았습니다.';if(name===menus[0])for(const label of ['오늘의 QR 유입','오늘의 할인권 발급','제주 관광객 현황','고객 리뷰 현황']){const box=document.createElement('article');box.className='panel';const a=document.createElement('small');a.textContent=label;const b=document.createElement('h2');b.textContent='—';const c=document.createElement('small');c.textContent='데이터 연결 예정';box.append(a,b,c);$('#tiles').append(box);}if(name===menus[0]){const b=document.createElement('button');b.textContent='업무 메모 및 피드백 열기';b.onclick=()=>show('업무 메모 및 피드백');$('#detail').append(document.createElement('br'),b);}}
try{const p=await profile();if(!p){location.replace('index.html');}else{viewer037=p.role==='viewer';$('#who').textContent=(p.display_name||'직원')+' / '+p.role;$('#loading').hidden=true;$('#app').hidden=false;buildNav();show(menus[0]);}}catch(e){$('#loading').textContent='권한 확인 실패: '+e.message;}
$('#menu').onclick=()=>$('#nav').classList.toggle('closed');$('#theme').onclick=()=>{document.body.classList.toggle('light');localStorage.setItem('udo-theme',document.body.classList.contains('light')?'light':'dark');};if(localStorage.getItem('udo-theme')==='light')document.body.classList.add('light');$('#logout').onclick=async()=>{const {error}=await db.auth.signOut();if(error){alert(error.message);return;}location.replace('index.html');};db.auth.onAuthStateChange((event)=>{if(event==='SIGNED_OUT')location.replace('index.html');});
