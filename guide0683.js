// 068.3 Public gallery/review carousel. Staff content038.js is unchanged.
const create=(tag,cls,text)=>{const el=document.createElement(tag);if(cls)el.className=cls;if(text!=null)el.textContent=text;return el}
const button=(text,label,fn)=>{const el=create('button','',text);el.type='button';el.setAttribute('aria-label',label);el.onclick=fn;return el}
const style=create('style','',`
section.guide-slide683{background:transparent;border:0;box-shadow:none;padding:15px 0 20px}
.guide-slide683>h2{margin:0 0 12px;padding:0 4px}
.slide683{position:relative;min-width:0;overflow-wrap:anywhere}
.slide683 .viewport683{overflow:hidden;touch-action:pan-y;outline-offset:4px}
.slide683 .track683{display:flex;align-items:flex-start;width:100%;will-change:transform}
.slide683 .item683{flex:0 0 100%;min-width:0;margin:0;padding:0;display:block;border:0;background:none;border-radius:0;white-space:normal;box-sizing:border-box;text-align:left;box-shadow:none}
.slide683 .photo683{width:100%;height:auto;aspect-ratio:4/3;max-height:440px;display:block;object-fit:contain;background:transparent;border:0;border-radius:0;cursor:zoom-in}
.slide683 .caption683{display:block;font-size:14px;margin:9px 4px 0;white-space:pre-line;color:#bed4e4}
.slide683 .meta683{display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin:0 0 14px;padding:0 0 9px;border-bottom:1px solid #45667970}
.slide683 .meta683 h3{font-size:17px;margin:0;line-height:1.35;color:var(--mint,#69d8cb)}
.slide683 .meta683 small{font-size:12px;color:var(--muted,#a4bed4)}
.slide683 .review683{padding:9px 5px 4px}
.slide683 .body683{margin:0;font-size:16px;line-height:1.85;white-space:pre-wrap;word-break:keep-all;color:#e2edf6}
.slide683 .rating683{color:#ffcf75;font-size:14px;margin:12px 0}
.slide683 .reviewImage683{display:block;width:100%;max-height:280px;object-fit:contain;margin-top:12px;cursor:zoom-in}
.slide683 .ctrl683{display:flex;align-items:center;justify-content:center;gap:12px;margin-top:12px}
.slide683 .ctrl683 button,.slide683 dialog button,.slide683 .retry683{flex:0 0 auto;width:auto;min-width:40px;min-height:40px;padding:6px 13px;background:transparent;color:#d3e5ef;border:1px solid #49687c;border-radius:9px;font:inherit;transform:none;box-shadow:none}
.slide683 .ctrl683 button:disabled{opacity:.35;cursor:default}
.slide683 .ctrl683 .position683{min-width:66px;text-align:center;font-variant-numeric:tabular-nums;color:#bed4e4;font-size:13px}
.slide683 .ctrl683 .pause683{font-size:12px}
.slide683 [hidden]{display:none!important}
.slide683 .msg683{color:#a4bed4;padding:12px 4px}
.slide683 dialog{border:0;border-radius:8px;background:#0b1929;color:white;max-width:min(95vw,900px);width:auto;padding:10px;max-height:95vh;overflow:auto}
.slide683 dialog img{display:block;max-width:100%;width:auto;height:auto;max-height:77vh;margin:auto;object-fit:contain}
.slide683 dialog::backdrop{background:#030a13e8}
.slide683 dialog button{display:block;margin:10px auto 0}
`)
document.head.append(style)
export function mount(root,db,k){
 const gal=k==='gallery',size=gal?6:10,what=gal?'사진':'리뷰'
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 let page=0,index=0,rows=[],extras={},hasNext=false,key='',busy=false,animating=false,paused=reduced.matches,drag=null,timer=0,refreshTimer=0,req=0,holdUntil=0
 const box=create('div','slide683'),vp=create('div','viewport683'),track=create('div','track683'),ctl=create('div','ctrl683'),msg=create('div','msg683'),position=create('span','position683')
 msg.setAttribute('role','status');box.setAttribute('role','region');box.setAttribute('aria-label',gal?'갤러리 슬라이드':'리뷰 슬라이드');vp.tabIndex=0;vp.setAttribute('aria-label','좌우 화살표 또는 밀어서 넘기기');vp.append(track)
 const prev=button('‹','이전 '+what,()=>move(-1,true)),next=button('›','다음 '+what,()=>move(1,true)),pause=button('일시정지','자동 넘기기 일시정지',()=>{paused=!paused;update();arm()})
 pause.className='pause683';ctl.append(prev,position,next,pause);const dlg=create('dialog');box.append(msg,vp,ctl,dlg);root.replaceChildren(box)
 root.closest('section')?.classList.add('guide-slide683')
 const visible=()=>box.isConnected&&!document.hidden&&!root.closest('section')?.hidden&&!!box.getClientRects().length&&!document.querySelector('main')?.inert
 const more=()=>rows.length>1||hasNext||page>0
 function update(){
   ctl.hidden=!rows.length||!more()
   next.disabled=busy||animating;prev.disabled=busy||animating||(page===0&&index===0&&hasNext)
   pause.textContent=paused?'자동 재생':'일시정지';pause.setAttribute('aria-label',paused?'자동 넘기기 시작':'자동 넘기기 일시정지')
   position.textContent=rows.length?String(page*size+index+1)+(hasNext?' / …':' / '+(page*size+rows.length)):''
 }
 function arm(){
   clearTimeout(timer)
   if(!rows.length||!more()||paused||busy||animating||dlg.open||drag||!visible())return
   const delay=gal?4200:Math.min(24000,Math.max(7500,rows[index]?.body?.length*55||0))
   timer=setTimeout(()=>{if(Date.now()<holdUntil||!visible()){arm();return}move(1)},delay)
 }
 function zoom(src,alt){
   clearTimeout(timer)
   const img=create('img');img.src=src;img.alt=alt
   dlg.replaceChildren(img,button('닫기','확대 사진 닫기',()=>dlg.close()));dlg.showModal()
 }
 dlg.addEventListener('close',()=>{holdUntil=Date.now()+3500;arm()})
 function image(src,alt,cls){
   const img=create('img',cls);img.src=src;img.alt=alt;img.draggable=false;img.tabIndex=0;img.setAttribute('role','button');img.setAttribute('aria-label',alt+' 확대');img.onclick=()=>{if(Date.now()>holdClickUntil)zoom(src,alt)};img.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();zoom(src,alt)}};return img
 }
 let holdClickUntil=0
 function render(r,extra){
   const item=create('div','item683')
   if(gal){
     item.append(image(r.photo,'우도잠수함 갤러리 사진','photo683'))
     const date=Date.parse(r.created_at);if(Number.isFinite(date))item.append(create('small','caption683',new Date(date+32400000).toISOString().slice(0,10).replaceAll('-','. ')+'.'))
     if(r.body)item.append(create('p','caption683',r.body))
   }else{
     const review=create('div','review683'),meta=create('div','meta683')
     let date=r.review_day058
     if(!date&&r.created_at){const n=Date.parse(r.created_at);if(Number.isFinite(n))date=new Date(n+32400000).toISOString().slice(0,10)}
     meta.append(create('h3','',r.title),create('small','',date?date.replaceAll('-','. ')+'.':''))
     review.append(meta,create('p','body683',r.body))
     if(extra?.rating!=null)review.append(create('p','rating683','★ '+extra.rating+' / 5'))
     if(extra?.photo)review.append(image(extra.photo,'탑승 후기 사진','reviewImage683'))
     item.append(review)
   }
   return item
 }
 async function fetchPage(p){
   const {data,error}=await db.rpc('udo_content037',{k,op:'public',doc:{},pg:p})
   if(error||!Array.isArray(data))throw Error('자료 조회 실패')
   const slice=data.slice(0,size)
   let detail={}
   if(!gal&&slice.length){
     const result=await db.rpc('udo_details038',{ids:slice.map(r=>r.id),staff_view:false})
     if(result.error)throw Error('리뷰 조회 실패')
     detail=result.data||{}
   }
   return {page:p,rows:slice,extras:detail,hasNext:data.length>size,key:JSON.stringify([p,data.map(r=>[r.id,r.rev037,r.review_day058]),detail])}
 }
 function setData(d,i=0){
   page=d.page;rows=d.rows;extras=d.extras;hasNext=d.hasNext;key=d.key;index=Math.max(0,Math.min(i,rows.length-1));msg.textContent=rows.length?'':'아직 공개된 '+what+'가 없습니다.';msg.hidden=!!rows.length
 }
 function showCurrent(){track.style.transition='none';track.style.transform='translateX(0)';track.replaceChildren(...(rows.length?[render(rows[index],extras[rows[index].id])]:[]));update()}
 function fail(){msg.hidden=false;msg.replaceChildren(create('span','','자료를 불러오지 못했습니다. '));const b=button('다시 시도','다시 시도',()=>load());b.className='retry683';msg.append(b);arm()}
 async function load(){
   if(busy||animating||dlg.open||drag)return
   busy=true;const id=++req
   try{
     let d=await fetchPage(page)
     while(!d.rows.length&&d.page>0)d=await fetchPage(d.page-1)
     if(id!==req||!box.isConnected)return
     const old=rows[index]?.id
     if(d.key!==key){const i=d.rows.findIndex(r=>r.id===old);setData(d,i<0?index:i);showCurrent()}else{msg.hidden=!!rows.length;msg.textContent=rows.length?'':'아직 공개된 '+what+'가 없습니다.'}
   }catch{if(box.isConnected)fail()}
   finally{busy=false;update();arm()}
 }
 function transition(incoming,dir){
   return new Promise(resolve=>{
     const old=track.firstElementChild
     if(!old||reduced.matches||!visible()){track.replaceChildren(incoming);resolve();return}
     animating=true;update();track.style.transition='none'
     if(dir>0){track.append(incoming);track.style.transform='translateX(0)'}
     else{track.prepend(incoming);track.style.transform='translateX(-100%)'}
     track.offsetWidth
     let done=false,fallback
     const finish=()=>{if(done)return;done=true;clearTimeout(fallback);track.removeEventListener('transitionend',end);track.style.transition='none';track.replaceChildren(incoming);track.style.transform='translateX(0)';animating=false;resolve()}
     const end=e=>{if(e.target===track&&e.propertyName==='transform')finish()}
     track.addEventListener('transitionend',end);track.style.transition='transform 520ms cubic-bezier(.25,.65,.25,1)';track.style.transform=dir>0?'translateX(-100%)':'translateX(0)';fallback=setTimeout(finish,650)
   })
 }
 async function move(dir,manual=false){
   if(busy||animating||!rows.length||!more())return
   clearTimeout(timer);if(manual)holdUntil=Date.now()+4000
   busy=true;update()
   try{
     let d=null,i=index+dir
     if(i>=rows.length){if(hasNext)d=await fetchPage(page+1);else if(page)d=await fetchPage(0);i=0}
     else if(i<0){if(page){d=await fetchPage(page-1);i=d.rows.length-1}else if(!hasNext)i=rows.length-1;else { // first page, no last page known: previous stays at first
       i=0
     }}
     if(d&&!d.rows.length){d=await fetchPage(0);i=0}
     if(!box.isConnected)return
     const r=d?d.rows[i]:rows[i],extra=d?d.extras[r?.id]:extras[r?.id]
     if(r&&(d||i!==index)){
       await transition(render(r,extra),dir)
       if(d)setData(d,i);else index=i
     }
   }catch{fail()}finally{busy=false;update();arm()}
 }
 vp.addEventListener('pointerdown',e=>{if(e.button!==0||busy||animating)return;drag={x:e.clientX,y:e.clientY,id:e.pointerId};clearTimeout(timer)})
 vp.addEventListener('pointerup',e=>{if(!drag||drag.id!==e.pointerId)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag=null;if(Math.abs(dx)>42&&Math.abs(dx)>Math.abs(dy)*1.3){holdClickUntil=Date.now()+500;move(dx<0?1:-1,true)}else arm()})
 vp.addEventListener('pointercancel',()=>{drag=null;arm()});vp.addEventListener('pointerleave',()=>{if(drag){drag=null;arm()}})
 vp.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();move(e.key==='ArrowRight'?1:-1,true)}})
 document.addEventListener('visibilitychange',()=>{if(visible()){load();arm()}else clearTimeout(timer)})
 const observer=typeof IntersectionObserver==='function'?new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting))arm();else clearTimeout(timer)}):null;observer?.observe(box)
 refreshTimer=setInterval(()=>{if(!box.isConnected){clearInterval(refreshTimer);clearTimeout(timer);observer?.disconnect()}else if(visible())load()},30000)
 load()
 return ()=>{if(visible())load()}
}
