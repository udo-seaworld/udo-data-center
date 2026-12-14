export function view(host,db,pref){
 const now=new Date(Date.now()+9*3600000).toISOString().slice(0,7)
 host.innerHTML='<h2>디지털 해저탐험증</h2><a href="guest043.html" target="_blank" rel="noopener" style="color:var(--accent)">탐험 일지 열기 ↗</a><p>탑승일 기준 · 서버에 접수된 후기만 집계합니다. 수동 기록과는 별도입니다.</p><input type="month" aria-label="집계 월"><button>새로고침</button><article></article>'
 const m=host.querySelector('input'),list=host.querySelector('article')
 m.value=now;let seq=0
 async function load(){
 const n=++seq
 if(!m.value){list.textContent='월을 선택해 주세요.';return}
 try{let {data,error}=await db.rpc('udo_votes038',{month_start:m.value+'-01'})
 if(n!==seq)return
 if(error||!data)throw Error()
 list.replaceChildren()
 const h=document.createElement('h3');h.textContent='후기 '+data.total+'건　·　평균 '+(data.avg??'—')+'점　·　희망 항차 '+data.votes+'표';list.append(h)
 for(let [t,count] of Object.entries(data.slots||{}).sort()){
 let row=document.createElement('p'),bar=document.createElement('progress');bar.max=data.votes;bar.value=count;bar.style='width:42%;accent-color:#69e4d0'
 row.append(t+'　',bar,'　'+count+'표');list.append(row)}
 list.append(document.createTextNode('다른 잠수함 희망 '+(data.other||0)+'명 · 재탑승 의향 없음 '+(data.no||0)+'명'));if(pref)list.append(document.createElement('hr'))
 }catch{list.textContent='집계를 불러오지 못했습니다. 로그인 상태와 권한을 확인하세요.'}
 }
 m.onchange=host.querySelector('button').onclick=load;load()
 const timer=setInterval(()=>{if(!host.isConnected)clearInterval(timer);else if(!document.hidden)load()},15000)
}
