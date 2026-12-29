import {event} from './udi-event-config.js?v=3';
import {questions,types,classify} from './udi-types.js?v=2';
import {URL as DB_URL, KEY as DB_KEY} from './config.js';
const $=s=>document.querySelector(s), screen=$('#screen');
const kst=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Seoul',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
const active=()=>event.live&&kst()>=event.start&&kst()<=event.end;
const fmt=d=>d.replace(/^(\d{4})-(\d{2})-(\d{2})$/,(_,y,m,n)=>y+'. '+Number(m)+'. '+Number(n)+'.');
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const asset=name=>'udi-assets/udi-'+name+'-poses.png';
// Bounds measured from the original transparent sheets; include all pose artwork and accents.
const bounds={
 office:[[29,47,378,347],[418,36,736,346],[783,52,1083,333],[1130,51,1512,331],[47,373,352,666],[418,361,691,675],[769,374,1100,657],[1188,377,1472,667],[36,696,334,991],[379,698,719,986],[757,696,1106,975],[1125,717,1503,987]],
 travel:[[48,20,372,319],[429,54,733,312],[810,49,1090,322],[1199,48,1448,329],[60,352,326,661],[429,374,748,649],[796,389,1091,636],[1169,381,1476,645],[62,696,362,983],[412,712,713,986],[795,698,1066,993],[1145,704,1500,983]]
};
function crop(pose){const [x,y,r,b]=bounds[pose[0]][pose[1]];return [x,y,r-x,b-y]}
function sprite(pose,cls='hero',alt='우디'){
 const [x,y,w,h]=crop(pose);
 return `<svg class="sprite ${cls}" role="img" aria-label="${esc(alt)}" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid meet"><svg width="${w}" height="${h}" viewBox="${x} ${y} ${w} ${h}" overflow="hidden"><image href="${asset(pose[0])}" width="1536" height="1024"/></svg></svg>`;
}
const companion=()=>['family','friends_partner','solo'][answers[2]];
const uuid=()=>crypto.randomUUID?.()??'10000000-1000-4000-8000-100000000000'.replace(/[018]/g,c=>(Number(c)^crypto.getRandomValues(new Uint8Array(1))[0]&15>>Number(c)/4).toString(16));
let session;try{session=localStorage.getItem(event.id);if(!session){session=uuid();localStorage.setItem(event.id,session)}}catch{session=uuid()}
let answers=[],index=0,currentType=null,queue=Promise.resolve(),lastBlobUrl=null;
function record(kind,type=null){if(!active())return Promise.resolve();const payload={p_event:event.id,p_session:session,p_kind:kind,p_type:type,p_companion:kind==='complete'?companion():null};queue=queue.catch(()=>{}).then(async()=>{try{const controller=new AbortController();const timer=setTimeout(()=>controller.abort(),5000);try{const res=await fetch(DB_URL+'/rest/v1/rpc/udi_event_track02',{method:'POST',headers:{apikey:DB_KEY,'Content-Type':'application/json'},body:JSON.stringify(payload),signal:controller.signal,keepalive:true});if(!res.ok||await res.json()!==true)console.warn('UDI analytics not recorded');}finally{clearTimeout(timer)}}catch(e){console.warn('UDI analytics unavailable')}});return queue;}
function goTop(){window.scrollTo({top:0,behavior:'instant'})}
function eventInfo(){return `<div class="eventBox"><h3>🫧 우디가 쏜다! (총 10명)</h3><p>이벤트 기간: ${fmt(event.start)} ~ ${fmt(event.end)}</p><p>당첨자 발표: ${fmt(event.announce)} · 게시물 댓글 및 개별 DM</p><ol><li>우디 여행 유형 테스트 참여</li><li>결과 이미지를 저장하고 인스타그램 스토리에 공유</li><li><strong>@${esc(event.instagram)} 언급 태그 필수!</strong></li></ol><ul>${event.prizes.map(([n,a])=>'<li>'+esc(n)+' · '+esc(a)+'</li>').join('')}</ul><small>1인 1회 응모 · 추첨으로 선정. 비공개 계정은 확인을 위해 DM으로 스토리 캡처를 보내 주세요. 언급이 확인되지 않으면 응모 확인이 어려울 수 있습니다.</small></div>`}
function stateBanner(){return event.live&&!active()?'<p class="eventStatus">현재 이벤트 참여 기간이 아닙니다. 테스트는 계속 즐길 수 있어요!</p>':''}
function home(){document.body.dataset.view="home";currentType=null;screen.innerHTML=`${stateBanner()}<div class="center"><div class="kicker">우디의 첫 번째 테스트</div><h1>나의 제주 여행<br>성향은?</h1>${sprite(["travel",0],"hero","여행 유형을 질문하는 우디")}<p class="lead">제주에서 뭐 하고 놀 거예요?<br>저랑 같이 알아봐요! ㅇ.ㅇ</p><button class="btn" id="start">테스트 시작하기</button><p class="privacy">10문항 · 약 1분<br>이벤트 통계는 브라우저별 익명 참여 기록이며 이름이나 연락처는 수집하지 않습니다.</p></div>${eventInfo()}`;$('#start').onclick=()=>{answers=[];index=0;record('start');question();goTop()}}
function question(){
 document.body.dataset.view="question";
 const q=questions[index], count=questions.length;
 screen.innerHTML=`<div class="progressHead"><span>UDI / 여행 성향 테스트</span><span>${index+1} / ${count}</span></div><div class="track" role="progressbar" aria-label="진행률" aria-valuemin="0" aria-valuemax="${count}" aria-valuenow="${index+1}"><div class="fill" style="width:${(index+1)*100/count}%"></div></div><div class="center"><h2>${esc(q.q)}</h2>${sprite(q.pose,"qpose","질문하는 우디")}</div><div class="stack">${q.a.map((v,i)=>`<button class="choice" data-choice="${i}" aria-pressed="${answers[index]===i}"><span class="choiceLetter">${"ABC"[i]}</span>${esc(v)}</button>`).join('')}</div><button id="back" class="back">← ${index?'이전 질문':'처음으로'}</button>`;
 screen.querySelectorAll('[data-choice]').forEach(b=>b.onclick=()=>{answers[index]=Number(b.dataset.choice);index++;if(index===questions.length){currentType=classify(answers);record('complete',currentType);result()}else question();goTop()});
 $('#back').onclick=()=>{if(index){index--;question()}else home();goTop()};
}
function result(){document.body.dataset.view="result";const t=types[currentType];screen.innerHTML=`${stateBanner()}<div class="resultCard"><div class="typeNumber">${currentType}</div><div class="kicker">나의 제주 여행 유형은</div><h1>${esc(t.name)}</h1>${sprite(t.pose,"hero","여행 성향을 재현하는 우디")}<strong>“${esc(t.tag)}”</strong><div class="tags">${t.traits.map(v=>'<span class="tag">#'+esc(v)+'</span>').join('')}</div><ul class="resultPoints">${t.points.map(v=>'<li>'+esc(v)+'</li>').join('')}</ul><div class="udiQuote"><b>우디의 한마디</b>${esc(t.quote)}</div></div><div class="resultActions stack"><button class="btn yellow" id="save">결과 이미지 만들기 / 저장</button><button class="btn alt" id="share">친구에게 테스트 공유</button><button class="btn alt" id="copy">인스타 언급 계정 복사</button></div><p class="notice" id="notice" role="status"></p><img id="rendered" class="resultPreview" hidden alt="저장할 스토리용 유형 결과"><button class="btn alt" id="fileShare" hidden>휴대폰 공유 메뉴 열기</button><button class="back" id="again">다시 테스트하기 ↻</button>${eventInfo()}`;
$('#save').onclick=saveResult;$('#share').onclick=shareTest;$('#copy').onclick=async()=>{try{await navigator.clipboard.writeText('@'+event.instagram);$('#notice').textContent='복사 완료! 스토리에서 계정을 직접 언급해 주세요.'}catch{$('#notice').textContent='직접 입력: @'+event.instagram}};$('#again').onclick=()=>{if(lastBlobUrl)URL.revokeObjectURL(lastBlobUrl);home();goTop()}}
function paintText(ctx,str,x,y,max,line){let lines=[],buf='';for(const c of str){if(ctx.measureText(buf+c).width>max&&buf){lines.push(buf);buf=c}else buf+=c}if(buf)lines.push(buf);lines.forEach((s,i)=>ctx.fillText(s,x,y+i*line));return y+lines.length*line}
async function makeImage(){
 const t=types[currentType],c=document.createElement('canvas');c.width=1080;c.height=1920;
 const ctx=c.getContext('2d');const navy='#10385e',blue='#1e7ba9', pale='#e3f4fa';
 ctx.fillStyle=pale;ctx.fillRect(0,0,1080,1920);
 const rounded=(x,y,w,h,r,fill,stroke)=>{ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fillStyle=fill;ctx.fill();if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=6;ctx.stroke()}};
 rounded(64,95,952,1730,44,'#ffffff','#9ac4d6');
 ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=blue;ctx.font='bold 32px system-ui,sans-serif';ctx.fillText('UDI / 제주 여행 성향 테스트',540,150);
 rounded(478,198,124,124,62,'#ffce38',navy);ctx.fillStyle=navy;ctx.font='bold 64px system-ui,sans-serif';ctx.fillText(currentType,540,260);
 ctx.font='bold 68px system-ui,sans-serif';ctx.fillText(t.name,540,380);
 const img=new Image();img.src=asset(t.pose[0]);await img.decode();const [sx,sy,sw,sh]=crop(t.pose),scale=Math.min(506/sw,450/sh),dw=sw*scale,dh=sh*scale;ctx.drawImage(img,sx,sy,sw,sh,540-dw/2,647-dh/2,dw,dh);
 ctx.fillStyle=navy;ctx.font='bold 43px system-ui,sans-serif';paintText(ctx,'“'+t.tag+'”',540,915,850,55);
 ctx.font='bold 31px system-ui,sans-serif';let tags=t.traits.map(v=>'#'+v), widths=tags.map(x=>ctx.measureText(x).width+34), total=widths.reduce((a,b)=>a+b,0)+14*(widths.length-1), x=(1080-total)/2;
 tags.forEach((tag,j)=>{rounded(x,999,widths[j],57,26,'#dff1f8');ctx.fillStyle=blue;ctx.fillText(tag,x+widths[j]/2,1028);x+=widths[j]+14});
 ctx.textAlign='left';ctx.font='37px system-ui,sans-serif';let y=1130;
 for(const point of t.points){ctx.fillStyle='#279ccc';ctx.beginPath();ctx.arc(150,y,7,0,2*Math.PI);ctx.fill();ctx.fillStyle=navy;y=paintText(ctx,point,179,y,742,53)+14}
 rounded(128,1570,824,154,24,'#e3f4fa');ctx.textAlign='center';ctx.fillStyle=blue;ctx.font='bold 28px system-ui,sans-serif';ctx.fillText('우디의 한마디',540,1608);ctx.fillStyle=navy;ctx.font='bold 35px system-ui,sans-serif';paintText(ctx,t.quote,540,1665,760,43);
 ctx.fillStyle=navy;ctx.font='bold 33px system-ui,sans-serif';ctx.fillText('@'+event.instagram,540,1777);
 ctx.fillStyle=blue;ctx.font='bold 29px system-ui,sans-serif';ctx.fillText('우디와 함께 알아보는 제주 여행 성향',540,1868);
 return new Promise((resolve,reject)=>c.toBlob(b=>b?resolve(b):reject(Error('image failed')),'image/png'));
}
async function saveResult(){const b=$('#save');b.disabled=true;try{const blob=await makeImage();if(lastBlobUrl)URL.revokeObjectURL(lastBlobUrl);lastBlobUrl=URL.createObjectURL(blob);const rendered=$('#rendered');rendered.src=lastBlobUrl;rendered.hidden=false;const a=document.createElement('a');a.href=lastBlobUrl;a.download='UDI-jeju-'+currentType+'.png';document.body.append(a);a.click();a.remove();record('image',currentType);$('#notice').textContent='이미지 다운로드를 요청했어요. 저장이 안 되면 아래 이미지를 길게 눌러 저장해 주세요!';const file=new File([blob],a.download,{type:'image/png'});const share=$('#fileShare');if(navigator.canShare?.({files:[file]})){share.hidden=false;share.onclick=async()=>{try{await navigator.share({files:[file]});$('#notice').textContent='공유 메뉴 완료. 인스타 스토리에서 언급 태그도 꼭 해 주세요!';record('share',currentType)}catch{}}}}catch{$('#notice').textContent='이미지를 만들지 못했어요. 다시 시도해 주세요.'}finally{b.disabled=false}}
async function shareTest(){const url='https://udo-seaworld.github.io/udo-data-center/udi-test.html';try{if(navigator.share){await navigator.share({title:'우디의 제주 여행 유형 테스트',text:'너의 제주 여행 성향은? ㅇ.ㅇ',url});record('share',currentType)}else{await navigator.clipboard.writeText(url);$('#notice').textContent='테스트 링크 복사 완료!';record('share',currentType)}}catch{$('#notice').textContent='공유를 취소했거나 링크를 복사하지 못했어요.'}}
home();
