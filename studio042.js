import {makeQR} from './qr039.js?v=0421'
function add(p,t,s){const a=document.createElement(t);if(s!=null)a.textContent=s;p.append(a);return a}
function btn(p,t,f){const a=add(p,'button',t);a.type='button';a.onclick=f;return a}
const groups=['행사·제휴','고객 체험','혜택 설정','현장 처리']
const items=[
 ['행사 일정','콘텐츠 제작 현황'],['제휴처별 체험'],['이벤트 페이지·QR','이벤트 페이지·QR'],
 ['안내 페이지','웹페이지 제작기'],['탑승 안내'],['퀴즈와 미션'],['해저탐험증','모바일 해저 탐험증'],
 ['할인 조건·디자인'],['경품·재고'],['사용 후 안내'],['할인권 확인·사용','할인권 확인·사용'],['경품 지급'],['스캐너 점검','스캐너 점검']]
const ranges=[[0,1,2],[3,4,5,6],[7,8,9],[10,11,12]]
const fields={1:[['partners','제휴처 이름 · 한 줄에 한 곳','textarea']],4:[['boarding','탑승 안내','textarea']],5:[['question','퀴즈 문제'],['answer','정답'],['success','성공 메시지']],7:[['color','할인권 강조색','color'],['caption','할인권 상단 문구']],8:[['prize','경품명'],['stock','총수량 · 0이면 발급 안 함','number']],9:[['thanks','할인권 사용 후 안내','textarea'],['given','경품 지급 후 안내','textarea']]}
export function studio(h,db,show){
 const css=add(h,'style',`.studio42{display:grid;gap:14px}.studio42 button{margin:4px;padding:12px}.studio42 .grid42{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,340px),1fr));gap:14px}.studio42 article button{display:block;width:100%;text-align:left;margin:6px 0}.studio42 label{display:block;margin:16px 0}.studio42 :is(input,textarea,select){width:100%;display:block;margin-top:7px}.studio42 textarea{min-height:125px}.studio42 canvas{width:min(250px,95%);display:block}.studio42 h3,.studio42 output{color:#70dfd3}.studio42 a{overflow-wrap:anywhere}`)
 h.classList.add('studio42')
 const box=add(h,'div'),key='udo042.names'
 let names={}
 try{names=JSON.parse(localStorage.getItem(key))||{}}catch{}
 const title=i=>names[i]||items[i][0]
 function home(){
 box.replaceChildren()
 const top=add(box,'div')
 btn(top,'＋ 이벤트 만들기',()=>open(2))
 add(top,'strong',' 자주 하는 일　')
 for(const [i,s] of [[6,'탐험증 확인'],[7,'할인 금액 설정'],[10,'할인권 사용 처리'],[11,'경품 전달']])btn(top,s,()=>open(i))
 const grid=add(box,'div');grid.className='grid42'
 groups.forEach((name,j)=>{
 const p=add(grid,'article');p.className='panel';add(p,'h3','0'+(j+1)+'　'+name)
 for(const i of ranges[j])btn(p,title(i)+'　›',()=>open(i))
 })
 const edit=add(box,'details');add(edit,'summary','메뉴 이름 변경 · 기존 이름 비교')
 const ins=items.map(([s],i)=>{let a=add(add(edit,'label',s),'input');a.value=title(i);a.maxLength=32;return a})
 btn(edit,'이 기기에 저장',()=>{names=ins.map(a=>a.value.trim());localStorage.setItem(key,JSON.stringify(names));home()})
 btn(edit,'초기화',()=>{localStorage.removeItem(key);names={};home()})
 btn(box,'메뉴표 저장',()=>{let a=document.createElement('a');a.download='고객 콘텐츠.txt';a.href=URL.createObjectURL(new Blob([groups.map((s,j)=>s+'\n'+ranges[j].map(i=>' • '+title(i)).join('\n')).join('\n\n')]));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)})
 }
 async function open(i){
 const route=items[i][1]
 if(route){show(route);document.querySelector('#heading').textContent=title(i);let tiles=document.querySelector('#tiles');tiles.replaceChildren();btn(tiles,'← 고객 콘텐츠',()=>show('고객 콘텐츠'));return}
 box.replaceChildren();btn(box,'← 고객 콘텐츠',home);add(box,'h2',title(i))
 const notice=add(box,'output'),pane=add(box,'div')
 async function call(op,e,d={}){
 const {data,error}=await db.rpc('udo_staff042',{op,e,d});if(error)throw error;return data}
 const fail=e=>notice.textContent=e.message||'연결을 확인하세요.'
 if(i===11){
 const f=add(pane,'form'),scan=add(add(f,'label','경품권 바코드'),'input');scan.inputMode='numeric';scan.required=true
 add(f,'button','경품권 조회');const out=add(pane,'div');scan.focus()
 let seq=0
 scan.oninput=()=>{seq++;out.replaceChildren();notice.textContent=''}
 f.onsubmit=async ev=>{ev.preventDefault();const bar=scan.value.replace(/[ -]/g,''),id=++seq;out.replaceChildren();notice.textContent=''
 try{let g=await call('lookup',null,{bar});if(seq!==id)return
 add(out,'h3',g.event+' · '+g.prize)
 if(g.used||!g.valid)return void add(out,'p',g.used?'이미 지급 완료':'행사 기간 또는 공개 상태를 확인하세요')
 btn(out,'지급 확정',async ev=>{ev.target.disabled=true;try{await call('redeem',null,{bar});if(id===seq)out.textContent='지급 완료 · '+g.prize}catch(e){fail(e)}})
 }catch(e){fail(e)}};return}
 if(i===7){btn(pane,'행사별 할인 설정',()=>open(2));add(pane,'p','정액·정률·판매가는 행사별 할인 설정에서 변경하세요. 아래에서 할인권 디자인을 저장하세요.')}
 if(i===1)add(pane,'p','연결할 행사를 선택하고 제휴처를 저장하면 전용 QR이 생성됩니다. 링크를 가진 고객은 누구나 참여할 수 있습니다.')
 if(i===5)add(pane,'p','정답을 맞히면 성공 문구가 표시됩니다. 경품이 설정된 경우 경품권을 발급합니다. 할인권은 별도로 발급됩니다.')
 try{
 const {data,error}=await db.rpc('udo_manage039',{op:'list',d:{}});if(error)throw error
 if(!data.length){btn(pane,'첫 이벤트 만들기',()=>open(2));return}
 const sel=add(add(pane,'label','행사 선택'),'select');for(const x of data)add(sel,'option',x.name+' · '+x.begins).value=x.id
 const area=add(pane,'div')
 async function load(){
 const e=sel.value;area.replaceChildren();notice.textContent=''
 const r=await call('read',e);if(e!==sel.value)return
 const c=r.config
 if(i===8){add(area,'h3','남은 재고 '+((c.stock||0)-r.used)+'개 · 추가 발급 가능 '+((c.stock||0)-r.issued)+'개');add(area,'p','발급 '+r.issued+'장　지급 '+r.used+'개　미수령 '+(r.issued-r.used)+'장');add(area,'p','공개 행사에서 브라우저별로 발급합니다. 기기 변경이나 저장 기록 삭제 시 추가 발급이 가능합니다. 행사별 총수량을 확인하세요.')}
 const form=add(area,'form'),inputs={}
 for(const [k,t,type] of fields[i]){
 const a=inputs[k]=add(add(form,'label',t),type==='textarea'?'textarea':'input')
 if(type&&type!=='textarea')a.type=type
 a.value=c[k]??(k==='color'?'#65d6cd':k==='stock'?0:'');a.disabled=!r.owner;a.maxLength=1200
 if(k==='stock'){a.min=r.issued;a.max=100000;a.required=true}
 }
 if(r.owner)add(form,'button','설정 저장');else add(form,'p','행사 설정은 소유자만 변경할 수 있습니다.')
 form.onsubmit=async ev=>{ev.preventDefault();ev.submitter.disabled=true
 try{const d={...c,rev:r.rev};for(const [k,a] of Object.entries(inputs))d[k]=a.value.trim()
 await call('save',e,d);if(e===sel.value){await load();notice.textContent='저장 완료'}}catch(err){fail(err);ev.submitter.disabled=false}}
 if(i===1)for(const name of new Set((c.partners||'').split('\n').map(s=>s.trim()).filter(Boolean))){
 const url=new URL('event039.html',location.href);url.searchParams.set('e',e);url.searchParams.set('p',name)
 add(area,'h3',name);const a=add(area,'a',url.href);a.href=url;a.target='_blank'
 const qr=makeQR(url.href);area.append(qr);btn(area,'QR 이미지 저장',()=>{const b=document.createElement('a');b.download=name+'.png';b.href=qr.toDataURL();b.click()})}
 }
 sel.onchange=()=>load().catch(fail);await load()
 }catch(e){fail(e)}
 }
 home()
}
