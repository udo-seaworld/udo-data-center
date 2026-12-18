import {office068} from './office068.js?v=0682'
export async function office(root,db,viewer=false){
 root.innerHTML=`<style>.o56{line-height:1.65}.o56 .box{border:1px solid #729bb24d;background:#339e9b0a;border-radius:16px;padding:18px;margin:12px 0}.o56 .line56{display:flex;flex-wrap:wrap;gap:8px;align-items:center}.o56 button,.o56 a{background:#153a50;color:white;border:1px solid #52738a66;border-radius:12px;font-weight:bold;text-decoration:none;padding:10px 14px}.o56 button[aria-pressed=true]{background:#72dfd0;color:#062439}.o56 small{color:inherit;opacity:.8}.o56 input{width:auto;display:inline;margin:0}.o56 .boxes label{margin:0}.o56 button{width:auto;cursor:pointer}.o56 details{margin-top:14px}.o56 summary{cursor:pointer}.o56 .boxes label{padding:9px 14px;border-radius:10px;border:1px solid #769caa66;cursor:pointer}.o56 .boxes label:has(:checked){background:#2eab9440}.o56 p{margin:9px 0}.o56 textarea{width:100%;padding:10px}</style>
 <div class=o56><div class=line56><a href="office056.html" target="_blank">예약실 전용 화면 ↗</a><a href="guide.html" target="_blank">가이드 화면 ↗</a><a href="crew050.html#desk" target="_blank">시야 기록 ↗</a>${viewer?'':'<button data-clock>안내문 확인</button>'}<button data-sync>다시 조회</button></div>
 <div data-schedule></div></div>`
 const q=s=>root.querySelector(s)
 const host=q('[data-schedule]')
 office068(host,db,viewer)
 q('[data-sync]').onclick=()=>host.querySelector('[data-o68-refresh]')?.click()
 if(!viewer)q('[data-clock]').onclick=()=>host.scrollIntoView({behavior:'smooth'})
}
