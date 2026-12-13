import {drawBarcode} from './barcode040.js'
import {URL,KEY} from './config.js'
export function play(e,area){
 const root=document.createElement('section');area.after(root)
 root.style='white-space:pre-line;overflow-wrap:anywhere;line-height:1.7'
 const ribbon=document.createElement("div");area.before(ribbon);let settings={}
 function sync(){ribbon.textContent=area.textContent.includes("사용 완료")?(settings.thanks||""):area.textContent?(settings.caption||""):"";ribbon.style.color=settings.color||"inherit";ribbon.style.whiteSpace="pre-line"}
 new MutationObserver(sync).observe(area,{childList:true,subtree:true})
 const key='gift042.'+e
 let serial=0,last='',win=false
 function add(t,s){const a=document.createElement(t);a.textContent=s;root.append(a);return a}
 async function refresh(active,op='view',ans=''){
 const id=++serial
 if(!active){root.replaceChildren();last='';return}
 try{
 let k=localStorage.getItem(key)
 if(op==='claim'&&!k){k=crypto.randomUUID();localStorage.setItem(key,k)}
 const res=await fetch(URL+'/rest/v1/rpc/udo_play042',{method:'POST',headers:{apikey:KEY,'Content-Type':'application/json'},body:JSON.stringify({e,k,op,ans}),cache:'no-store',signal:AbortSignal.timeout(12000)})
 const r=await res.json();if(id!==serial)return
 if(!res.ok)throw Error(r.message||'잠시 후 다시 시도해 주세요.')
 if(op==='claim')win=true
 const c=r.config,used=area.textContent.includes('사용 완료')
 area.style.borderTop=c.color?'4px solid '+c.color:''
 const state=JSON.stringify([r,used,win,!!area.textContent])
 if(last===state&&op==='view')return
 last=state;root.replaceChildren()
 settings=c;sync()
 if(c.boarding){add('h2','탑승 안내');add('div',c.boarding)}
 if(r.used){add('h2','경품 지급 완료');add('div',c.given||'참여해 주셔서 감사합니다.');return}
 if(r.bar){
 add('h2',c.prize+' · 경품권');add('div',c.success||'매표소에서 아래 경품권을 보여 주세요.')
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg')
 svg.style='width:100%;display:block;background:white;margin:12px 0'
 drawBarcode(svg,r.bar);root.append(svg);add('div',r.bar);return}
 if(win&&!r.gift){add('h2',c.success||'정답입니다!');return}
 if(!c.question&&!r.gift)return
 add('h2',c.question?'도전 퀴즈':'경품 받기')
 if(r.gift)add('div',c.prize+' · 선착순 지급')
 let input
 if(c.question){add('div',c.question);input=add('input','');input.placeholder='정답 입력';input.style='box-sizing:border-box;width:100%;padding:14px;font-size:16px;margin:12px 0;color:#123;background:white'}
 const b=add('button',r.gift?'경품권 받기':'정답 확인');b.hidden=false;b.style.display='block'
 b.onclick=async()=>{b.disabled=true;await refresh(true,'claim',input?.value||'');b.disabled=false}
 }catch(err){if(id!==serial)return;root.querySelector('output')?.remove();add('output',op==='claim'?err.message:'추가 행사 정보를 불러오지 못했습니다. 새로고침해 주세요.')}
 }
 return refresh
}
