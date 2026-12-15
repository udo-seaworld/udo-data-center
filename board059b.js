export function board(h,db){
 h.style.overflow='auto'
 h.innerHTML='<b>성산항 · 항차별 현황</b><p>발권 고객 안내 기록과 15초마다 동기화합니다. 자동 안내는 실제 출항 확인과 구분됩니다.</p><output></output><table style="width:100%;white-space:nowrap;text-align:left"><thead><tr><th>항차</th><th>상태</th><th>실제 출항</th><th>안내 시작</th><th>입항 예정</th></tr></thead><tbody></tbody></table>'
 const time=t=>new Date(+t+32400000).toISOString().slice(11,16)
 async function load(){
 if(!h.isConnected)return
 const d=new Date(Date.now()+32400000).toISOString().slice(0,10)
 const body=h.querySelector('tbody'),out=h.querySelector('output')
 try{
 const {data,error}=await db.rpc('board043',{d})
 if(error||!data?.slots)throw Error()
 body.replaceChildren()
 for(const [slot,t] of Object.entries(data.slots).sort()){
 const m=data.modes[slot],r=body.insertRow(),ts=Date.parse(t)
 for(const v of [slot,({manual:'출항 확인',auto:'자동 안내',hold:'안내 보류',waiting:'대기'})[m]||'미확인',m==='manual'&&t?time(ts):'—',t?time(ts):'—',t?time(ts+4800000):'—']){
 const cell=r.insertCell();cell.textContent=v;cell.style.cssText='padding:14px 8px;border-bottom:1px solid var(--line)'
 }
 }
 out.textContent=d+' · '+time(Date.parse(data.now))+' 기준'
 }catch{body.replaceChildren();out.textContent='조회 실패 · 발권 고객 안내에서 확인하세요.'}
 if(h.isConnected)setTimeout(load,15000)
 }
 load()
}
