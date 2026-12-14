export function desk(h,db){
 const day=new Date(Date.now()+32400000).toISOString().slice(0,10)
 const time=d=>new Date(+new Date(d)+32400000).toISOString().slice(11,19)
 h.innerHTML=`<style>.deck43{display:grid;gap:16px;min-width:0}.deck43 button{margin:4px;padding:12px}.deck43 article{min-width:0;overflow:auto}.deck43 td{white-space:pre-wrap;min-width:98px;max-width:290px;overflow-wrap:anywhere}.deck43 a{color:#69dbd0}.deck43 input{max-width:100%}.deck43 .fort{display:flex;margin:6px 0}.fort input{flex:1;min-width:80px}.deck43 output{position:sticky;top:0;background:#12314b;color:white;z-index:2}</style>
 <output role=status></output><article class=panel><h2>성산항 출항 · ${day}</h2><a href="guest043.html" target="_blank">고객 화면 열기 ↗</a>　<button id=refresh43>새로고침</button><p>예정 시각 5분 후 자동으로 고객 안내가 시작됩니다. 실제 출항 시 버튼을 누르면 그 시간이 우선합니다. 지연·결항은 미리 보류하세요. 자동 기준을 수동으로 변경하면 남은 시간이 다시 계산됩니다.</p><div id=sails></div><input type=time id=extra43><button id=add43>당일 항차 추가</button></article>
 <article class=panel><h2>고객 응답</h2><input type=date value="${day}" id=reportday><button id=load43>조회</button><button disabled id=export43>CSV 저장</button><p>탑승일 기준 · 사진은 고객 리뷰 관리에서 확인하세요.</p><div id=answers></div></article>
 <article class=panel><h2>보물상자 운세</h2><div class=fort><input maxlength=180 placeholder="새 운세" id=new43><button id=insert43>추가</button></div><div id=forts></div></article>`
 h.className='deck43'
 const q=id=>h.querySelector('#'+id),status=h.querySelector('output')
 const el=(p,n,s)=>{let x=document.createElement(n);p.append(x);if(s!=null)x.textContent=s;return x}
 let busy=false
 async function command(op,v='',ref=''){
 if(busy)return;busy=true;if(op!=='poll')status.textContent='처리 중…'
 try{
 const d=op==='report'?q('reportday').value:day
 const {data,error}=await db.rpc('desk043',{op,v,ref,d})
 if(error)throw error
 if(op!=='poll')status.textContent=op==='start'?v+' 출항 확정':''
 if(op==='report'){
 let area=q('answers');area.replaceChildren();el(area,'p',d+' · '+data.length+'건');q('export43').disabled=!data.length
 if(!data.length)return
 const keys=Object.keys(data[0]),rows=[keys,...data.map(x=>keys.map(k=>x[k]??''))]
 const table=el(area,'table')
 rows.forEach((row,i)=>{let tr=el(table,'tr');row.forEach(x=>el(tr,i?'td':'th',typeof x==='boolean'?(x?'예':'아니요'):x))})
 q('export43').onclick=()=>{const encode=x=>{let s=String(x);return '"'+(/^\s*[+=@-]/.test(s)?"'":"")+s.replaceAll('"','""')+'"'}
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+rows.map(r=>r.map(encode).join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'}));a.download='탑승응답-'+d+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)}
 return}
 if(['read','start','add','hold','resume','poll'].includes(op)){
 q('sails').replaceChildren()
 for(const [slot,t] of Object.entries(data.slots).sort()){
 const mode=data.modes[slot],row=el(q('sails'),'div')
 row.style='border-bottom:1px solid #64829755;padding:8px 0'
 const due=new Date(day+'T'+slot+':00+09:00').getTime()+300000
 el(row,'strong',slot+'　'+({manual:'출항 확정',auto:'자동 안내',hold:'보류 중',waiting:'자동 시작 '+time(due).slice(0,5)})[mode])
 if(t)el(row,'div','기준 '+time(t)+' → 후기 '+time(+new Date(t)+3000000)+' → 입항 예정 '+time(+new Date(t)+4800000))
 const b=el(row,'button',mode==='auto'?'지금 실제 출항':mode==='manual'?'출항 완료':'출항')
 b.disabled=mode==='manual'
 b.onclick=()=>{if(confirm(slot+' 실제 출항을 지금으로 확정할까요? 확정 후 변경할 수 없습니다.'))command('start',slot)}
 if(mode!=='manual')el(row,'button',mode==='hold'?'자동 재개':'지연·결항 보류').onclick=()=>{if(confirm(slot+(mode==='hold'?' 자동 안내를 재개합니까? 기준 시각이 지나면 즉시 시작됩니다.':' 자동 안내를 보류할까요?')))command(mode==='hold'?'resume':'hold',slot)}
 }}
 if(['read','edit','new','delete'].includes(op)){
 if(op==='new')q('new43').value=''
 q('forts').replaceChildren()
 for(const {id,body} of data.fortune){
 const row=el(q('forts'),'div');row.className='fort';const x=el(row,'input');x.value=body;x.maxLength=180
 el(row,'button','저장').onclick=()=>command('edit',x.value.trim(),id)
 el(row,'button','삭제').onclick=()=>confirm('이 운세를 삭제할까요?')&&command('delete','',id)
 }}
 }catch(e){status.textContent=(e.message||'연결 오류')+' · 새로고침 후 처리 결과를 확인하세요.'}finally{busy=false}
 }
 q('refresh43').onclick=()=>command('read');q('load43').onclick=()=>command('report')
 q('add43').onclick=()=>q('extra43').value&&command('add',q('extra43').value)
 q('insert43').onclick=()=>q('new43').value.trim()&&command('new',q('new43').value.trim())
 command('read')
 const timer=setInterval(()=>{if(!h.isConnected)clearInterval(timer);else if(!document.hidden&&!q('sails').contains(document.activeElement))command('poll')},12000)
}
export function complaints(h,db){
 h.innerHTML='<label>탑승일 <input type=date></label> <button>조회</button><p>날짜를 비우면 전체 기간을 조회합니다.</p><div></div>'
 const box=h.querySelector('div')
 async function load(){
 box.textContent='조회 중…'
 const {data,error}=await db.rpc('desk043',{op:'complaints',d:h.querySelector('input').value||null})
 if(error){box.textContent=error.message;return}
 box.textContent=data.length+'건'
 for(const x of data){const a=document.createElement('article');a.className='panel';a.style='white-space:pre-wrap;overflow-wrap:anywhere;margin-top:12px';a.textContent=x.day+'　'+x.slot+'　★ '+x.rating+' / 5　·　'+x.code+'\n'+x.body;box.append(a)}
 }
 h.querySelector('button').onclick=load;load()
}
