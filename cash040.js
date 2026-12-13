import {normalize} from './scan-normalize.js'
const won=n=>n.toLocaleString('ko-KR')+'원'
const when=t=>new Date(t).toLocaleString('ko-KR',{timeZone:'Asia/Seoul'})
export function cash(root,db){
 root.innerHTML=`<style>.cash40{max-width:760px;line-height:1.7}.cash40 input,.cash40 button{font:inherit;padding:12px;border:1px solid #427187;border-radius:9px;max-width:100%}.cash40 input{display:block;width:100%;margin:6px 0 14px}.cash40 .row{display:flex;gap:12px}.cash40 label{flex:1;min-width:0}.cash40 pre{font:inherit;white-space:pre-wrap;overflow-wrap:anywhere}.cash40 [hidden]{display:none}.cash40 .bill{font-size:19px;padding:15px;border:1px solid #65d8ce;border-radius:12px;margin:15px 0}.cash40 button:disabled{opacity:.5}</style>
<div class=cash40><h2>할인권 확인 및 사용</h2><p>바코드를 읽은 뒤 실제 적용 인원을 입력하세요. 사용 확정은 할인권만 처리하며 결제는 별도입니다.</p>
<form class=lookup><label>할인권 번호<input required autocomplete=off inputmode=numeric maxlength=30 placeholder="바코드 스캔 또는 20자리 입력"></label><button>할인권 확인</button></form>
<pre role=status></pre><form class=quote hidden><div class=row></div><button>금액 계산</button></form>
<div class=bill hidden><pre></pre><button type=button class=primary>사용 확정</button></div>
<hr><button class=history>최근 사용 내역</button><pre class=log></pre></div>`
 const q=s=>root.querySelector(s),bar=q('input'),msg=q('[role=status]'),form=q('.quote'),bill=q('.bill')
 const counts=['성인','청소년','소인'].map(n=>{const l=document.createElement('label');l.textContent=n;const i=document.createElement('input');i.type='number';i.min=0;i.max=54;i.required=true;i.value=0;l.append(i);q('.row').append(l);return i})
 let code='',amount=null,working=false,summary=''
 const reset=()=>{bill.hidden=true;amount=null}
 bar.oninput=()=>{reset();code='';form.hidden=true;msg.textContent=''}
 form.oninput=reset
 const price=r=>'성인 / 청소년 / 소인　'+r.people.join(' / ')+'명\n정요금　'+won(r.gross)+'\n할인　−'+won(r.discount)+'\n도립공원료　+'+won(r.park)+'\n최종 수납액　'+won(r.total)
 async function run(op){
 if(working)return
 const people=counts.map(i=>+i.value)
 if(op==='redeem'&&(!amount||people.join()!=amount.people.join()||!confirm(code+'\n'+price(amount)+'\n이 할인권을 사용 완료로 처리할까요?')))return
 working=true;root.querySelectorAll('button,input').forEach(e=>e.disabled=true)
 try{
 const {data:r,error}=await db.rpc('udo_scan040',{bar:code,op,people:op==='quote'||op==='redeem'?people:null,expected:op==='redeem'?amount.total:null})
 if(error)throw Error(error.message)
 if(op==='recent'){q('.log').textContent=r.map(h=>when(h.used)+' · '+h.title+' · 끝 '+h.ending+' · '+won(h.receipt.total)).join('\n')||'사용 내역이 없습니다.';return}
 reset()
 if(r.state==='used'||r.state==='done'){form.hidden=true;msg.textContent=(r.state==='done'?'사용 완료':'이미 사용된 할인권입니다. 중복 처리하지 마세요.')+'\n'+r.title+' · '+when(r.used)+'\n'+price(r.receipt||r);return}
 if(op==='check'){summary=r.title+' · '+r.expires+'까지 · 최대 '+r.offer.limitN+'명';msg.textContent=summary;form.hidden=false;counts.forEach(i=>i.value=0)}
 if(op==='quote'){msg.textContent=summary;amount=r;bill.hidden=false;q('.bill pre').textContent=price(r)}
 }catch(e){if(op!=='recent'){reset();if(op==='redeem')form.hidden=true}msg.textContent=op==='redeem'?'승인 결과를 확인하지 못했습니다. 같은 번호를 다시 조회하세요. '+e.message:e.message}
 finally{working=false;root.querySelectorAll('input,button').forEach(x=>x.disabled=false)}
 }
 q('.lookup').onsubmit=e=>{e.preventDefault();if(working)return;reset();form.hidden=true;code=normalize(bar.value).replace(/[\s-]/g,'');if(!/^40\d{18}$/.test(code)){msg.textContent='행사 할인권 번호 20자리를 확인하세요.';return}run('check')}
 form.onsubmit=e=>{e.preventDefault();run('quote')}
 q('.bill button').onclick=()=>run('redeem');q('.history').onclick=()=>run('recent');bar.focus()
}
