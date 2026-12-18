import {office068} from './office068.js?v=0682'
export async function office(root,db,viewer=false){
 const def=['VIP','유운비','세인','화청','러다','엔조이','신치커','럭키투어']
 let rooms=def
 try{rooms=JSON.parse(localStorage.getItem('officeRooms56'))||def}catch{}
 root.innerHTML=`<style>.o56{line-height:1.65}.o56 .box{border:1px solid #729bb24d;background:#339e9b0a;border-radius:16px;padding:18px;margin:12px 0}.o56 .line56{display:flex;flex-wrap:wrap;gap:8px;align-items:center}.o56 button,.o56 a{background:#153a50;color:white;border:1px solid #52738a66;border-radius:12px;font-weight:bold;text-decoration:none;padding:10px 14px}.o56 button[aria-pressed=true]{background:#72dfd0;color:#062439}.o56 small{color:inherit;opacity:.8}.o56 input{width:auto;display:inline;margin:0}.o56 .boxes label{margin:0}.o56 button{width:auto;cursor:pointer}.o56 details{margin-top:14px}.o56 summary{cursor:pointer}.o56 .boxes label{padding:9px 14px;border-radius:10px;border:1px solid #769caa66;cursor:pointer}.o56 .boxes label:has(:checked){background:#2eab9440}.o56 p{margin:9px 0}.o56 textarea{width:100%;padding:10px}</style>
 <div class=o56><div class=line56><a href="office056.html" target="_blank">예약실 전용 화면 ↗</a><a href="guide.html" target="_blank">가이드 화면 ↗</a><a href="crew050.html#desk" target="_blank">시야 기록 ↗</a>${viewer?'':'<button data-clock>안내문 확인</button>'}<button data-sync>다시 조회</button></div>
 <div data-schedule></div><div class=box data-o68-rooms-panel><b>채팅방 수신 확인</b><p data-status>조회 중…</p><b data-count></b><p>실제 수신 확인 후 체크합니다.</p><div class="boxes line56"></div><small data-result role=status></small>
 <details><summary>이 기기의 대상 목록 편집</summary><p>한 줄에 한 방씩 입력하세요. 같은 이름으로 등록한 방끼리 확인 기록이 연결됩니다.</p><textarea rows=5></textarea><button data-list>목록 적용</button></details></div></div>`
 const q=s=>root.querySelector(s),names=['금일 항차(기존)','금일 항차·시야','명일 항차','결항·상가']
 let current='2',state,version=0
 async function call(op,args){const {data,error}=await db.rpc('udo_report056',{op,args});if(error)throw error;return data}
 function check(){
 const group=q('.boxes');group.replaceChildren()
 const key=current,day=state.today
 const set=new Set(state.checks.filter(x=>x.kind===key).map(x=>x.room))
 q('[data-count]').textContent=day+' · '+names[+key-1]+' 확인 '+rooms.filter(x=>set.has(x)).length+' / '+rooms.length
 for(const room of rooms){
 const label=document.createElement('label'),box=document.createElement('input');box.type='checkbox';box.checked=set.has(room);box.disabled=viewer
 label.append(box,document.createTextNode(' '+room));group.append(label)
 box.onchange=async()=>{box.disabled=true;try{await call('mark',{from:day,kind:key,room,done:box.checked});await read()}catch(e){box.checked=!box.checked;box.disabled=false;q('[data-result]').textContent=e.message}}}
 }
 function paint(){
 if(!state)return
 q('[data-status]').textContent=state.today+' · 채팅방 수신 확인용'
 check()
 }
 async function read(){const id=++version;try{const data=await call('office',{});if(id!==version||!root.isConnected)return;state=data;paint()}catch(e){q('[data-status]').textContent='조회 실패 · '+e.message}}
 q('[data-sync]').onclick=()=>{read();q('[data-schedule]').querySelector('[data-o68-refresh]')?.click()};q('details textarea').value=rooms.join('\n')
 q('[data-list]').onclick=()=>{const a=[...new Set(q('details textarea').value.split('\n').map(x=>x.trim()).filter(Boolean))];if(!a.length||a.some(x=>x.length>30))return alert('방 이름을 1~30자로 입력하세요.');localStorage.setItem('officeRooms56',JSON.stringify(a));rooms=a;paint()}
 if(!viewer)q('[data-clock]').onclick=()=>q('[data-schedule]').scrollIntoView({behavior:'smooth'})
 const scheduleHost=q('[data-schedule]');office068(scheduleHost,db,viewer);
 const leftExtra=scheduleHost.querySelector('[data-o68-extra]');
 for(const selector of ['[data-o68-rooms-panel]']){const panel=q(selector);if(panel)leftExtra.append(panel)}
 scheduleHost.addEventListener('click',e=>{const tab=e.target.closest('[data-o68-day]');if(tab){current=tab.dataset.o68Day==='1'?'3':'2';paint()}})
 scheduleHost.addEventListener('pick',e=>{current=e.detail===1?'3':'2';paint()})
 await read()
 const timer=setInterval(()=>{if(!root.isConnected)return clearInterval(timer);if(!document.hidden)read()},60000)
}
