import {makeQR} from './qr039.js?v=0421'
const el=(tag,s)=>{const x=document.createElement(tag);if(s!=null)x.textContent=s;return x}
function button(s,f){const b=el('button',s);b.type='button';b.onclick=f;return b}
const today=()=>new Date(Date.now()+32400000).toISOString().slice(0,10)
const status=d=>!d.published?'비공개':d.begins>today()?'공개 예정':d.ends<today()?'종료':'공개 중'
async function resize(f){
 if(!/^image\/(jpeg|png|webp)$/.test(f.type)||f.size>12000000)throw Error('12MB 이하 JPG, PNG, WebP 사진을 선택하세요.')
 const im=await createImageBitmap(f),c=el('canvas')
 try{for(let w of [1500,1200,900,640]){
 const s=Math.min(1,w/Math.max(im.width,im.height));c.width=Math.max(1,im.width*s);c.height=Math.max(1,im.height*s)
 c.getContext('2d').drawImage(im,0,0,c.width,c.height);let data=c.toDataURL('image/jpeg',.8);if(data.length<480000)return data
 }throw Error('사진 크기를 줄여 주세요.')}finally{im.close()}
}
export async function events(root,db,){
 const wrap=el('div');wrap.className='ev39';root.replaceChildren(wrap)
 wrap.innerHTML=`<style>
.ev39{color:var(--text,#effaff);font:15px/1.6 system-ui,sans-serif;word-break:keep-all}.ev39 *{box-sizing:border-box}.ev39 [hidden]{display:none!important}.ev39 .flex{display:flex;gap:10px;align-items:center;flex-wrap:wrap}.ev39 button,.ev39 a{background:#163149;color:#e8fbff;border:1px solid #416078;border-radius:10px;padding:10px 14px;cursor:pointer;font:inherit;text-decoration:none}.ev39 button:hover{filter:brightness(1.15)}.ev39 .primary{background:#70e0ce;color:#092937;font-weight:700}.ev39 .split{display:grid;grid-template-columns:1.25fr 1fr;gap:20px}.ev39 .frame{border:1px solid #32516a;border-radius:17px;padding:18px;margin-top:15px;min-width:0}.ev39 label{display:block;margin:10px 0;font-weight:600}.ev39 input:not([type=checkbox]),.ev39 textarea{width:100%;display:block;border:1px solid #34536c;border-radius:9px;background:#091b2d;color:white;font:normal 15px system-ui;padding:11px;margin-top:5px;color-scheme:dark;min-width:0}.ev39 input[type=checkbox]{width:19px;vertical-align:middle;height:19px;accent-color:#70e0ce;display:inline}.ev39 .flex label{flex:1;min-width:145px}.ev39 small{display:block;font-size:13px;color:var(--muted,#abc4d7)}.ev39 h2{font-size:24px;margin:0}.ev39 .sample{background:linear-gradient(150deg,#135469,#081625);padding:19px;border-radius:18px;color:white;overflow-wrap:anywhere}.ev39 .sample article{background:#142b40;border:1px solid #416078;border-radius:17px;overflow:hidden;margin:17px 0}.ev39 .sample img{width:100%;display:block}.ev39 article div{padding:20px}.ev39 article p{white-space:pre-wrap;color:#edf5ff;border-top:1px solid #37546f;padding-top:15px}.ev39 article strong,.ev39 article small{color:#74ead6;letter-spacing:1px}.ev39 .report{color:#ffc47c;margin:15px 0;overflow-wrap:anywhere}.ev39 canvas{display:block;width:190px;max-width:100%;margin:10px auto}.ev39 .list button{display:block;text-align:left;width:100%;margin-top:8px;overflow-wrap:anywhere}.ev39 .qr{overflow-wrap:anywhere}.ev39 button:disabled{opacity:.5}@media(max-width:800px){.ev39 .split{grid-template-columns:1fr}.ev39 .frame{padding:12px}}</style>
<div class=flex><h2>이벤트 페이지·QR</h2><button type=button class=new>＋ 새 이벤트</button></div>
<small>행사별로 전용 주소가 생깁니다. 내용을 바꿔도 같은 QR을 사용할 수 있습니다.</small>
<div class=split><form class=frame><b>01　행사 정보</b>
<label>이벤트 이름<input name=name maxlength=70 required placeholder="예시　우도 바닷속 친구 찾기"></label>
<div class=flex><label>시작일<input type=date name=begins required></label><label>종료일 포함<input type=date name=ends required></label></div>
<label>행사 내용과 참여 방법<textarea rows=6 name=body maxlength=2500 required placeholder="참여 대상, 참여 방법, 장소, 혜택을 적어 주세요."></textarea></label>
<label>대표 사진 · 선택<input type=file accept="image/jpeg,image/png,image/webp"></label><button type=button class=remove>사진 지우기</button>
<label><input type=checkbox name=published> 행사 기간에 고객에게 공개</label><small>한국 시간 기준입니다. 체크를 해제하고 저장하면 공개가 중단됩니다. 공개 권한이 있는 사진만 사용하세요.</small>
<div class=report role=status></div><button class=primary>이벤트 저장</button></form>
<div><div class=frame><b>02　고객에게 보이는 화면</b><div class=sample><b>씨월드 우도잠수함</b><article><img hidden alt=""><div><small>UDO　/　EVENT</small><h2></h2><strong></strong><p></p></div></article></div></div><div class="frame qr">03　저장 후 전용 주소와 QR이 여기에 표시됩니다.</div></div></div>
<div class="frame list"></div>`
 const q=s=>wrap.querySelector(s),form=q('form'),field=k=>form.elements.namedItem(k),msg=q('.report'),qr=q('.qr')
 const terms=el('fieldset');terms.style='border:1px solid #47778a;border-radius:14px;padding:12px;min-width:0;margin:18px 0'
 terms.innerHTML='<label><input type="checkbox" name="benefit"> 이 행사에 할인권 발급</label><small>소유자 전용 · 발급 시점의 요금과 인원 한도가 유지됩니다. 비공개·행사 기간 외에는 사용이 중단됩니다.</small><div class="pricing" hidden><small class="source"></small><div class="types"></div><div class="flex"><label>1장 적용 최대 인원<input type=number min=1 max=54 required name=limitN></label><label>행사 총 발급 한도<input name=quota type=number min=1 max=100000 required></label></div><small>발급 한도는 기존 발급분을 포함합니다. 공개 링크로 누구든 받을 수 있습니다. 도립공원료는 할인에서 제외됩니다.</small></div>'
 q('.remove').after(terms)
 const prices=q('.pricing'),names=['성인','청소년','소인']
 names.forEach((label,i)=>{
 const row=el('div');row.innerHTML='<h3>'+label+'</h3><div class="flex"><label>정요금(원)<input name=f'+i+' type=number min=1 max=999999 required></label><label>도립공원료(원)<input name=p'+i+' type=number min=0 max=999999 required></label></div><div class="flex"><label>방식<select name=m'+i+' style="width:100%;font:inherit;padding:10px;background:#091b2d;color:white;border-radius:8px"><option value=fixed>정액 할인(원)</option><option value=percent>정률 할인(%)</option><option value=price>판매가 지정(원)</option></select></label><label>설정값<input name=v'+i+' type=number min=0 required></label></div><b class="subtotal"></b>';q('.types').append(row)
 })
 let base=null
 try{const {data,error}=await db.rpc('get_test_coupon_policy');if(!error&&data&&['adult','youth','child','fa','fy','fc'].every((k,i)=>data[k]!=null&&data[k]!==''&&Number.isInteger(+data[k])&&+data[k]>=(i<3?1:0)))base=data}catch{}
 function termsFill(offer){
 field('benefit').checked=!!offer
 q('.source').textContent=offer?'이 행사에 저장된 요금입니다.':base?'대시보드 정요금과 공원료를 불러왔습니다. 공개 전에 확인하세요.':'기존 요금을 불러오지 못했습니다. 정요금과 공원료를 확인해 직접 입력하세요.'
 names.forEach((_,i)=>{const r=offer?.rows[i]
 field('f'+i).value=r?.fare??base?.[['adult','youth','child'][i]]??''
 field('p'+i).value=r?.park??base?.[['fa','fy','fc'][i]]??''
 field('m'+i).value=r?.mode||'fixed';field('v'+i).value=r?.value??0})
 field('limitN').value=offer?.limitN??1;field('quota').value=offer?.quota??''
 updateOffer()
 }
 function updateOffer(){
 prices.hidden=!field('benefit').checked
 prices.querySelectorAll('input,select').forEach(x=>x.disabled=prices.hidden||busy)
 const rows=names.map((name,i)=>{
 const fare=+field('f'+i).value,park=+field('p'+i).value,mode=field('m'+i).value,value=+field('v'+i).value
 const price=mode==='fixed'?fare-value:mode==='percent'?fare-Math.round(fare*value/100):value
 field('v'+i).max=mode==='percent'?100:fare
 wrap.querySelectorAll('.subtotal')[i].textContent=field('f'+i).value&&field('p'+i).value&&field('v'+i).value&&price>=0&&price<=fare?'판매가 '+price.toLocaleString()+'원 · 공원료 포함 '+(price+park).toLocaleString()+'원':'요금 입력 확인'
 return {fare,park,mode,value}
 })
 return prices.hidden?null:{rows,limitN:+field('limitN').value,quota:+field('quota').value}
 }
 let id,rev,photo='',busy=false,dirty=false
 const rpc=async(op,d={})=>{const {data,error}=await db.rpc('udo_manage039',{op,d});if(error)throw Error(error.message);return data}
 function paint(){q('article h2').textContent=field('name').value||'이벤트 이름';q('article p').textContent=field('body').value||'여기에 행사 안내가 표시됩니다.';q('article strong').textContent=field('begins').value+' – '+field('ends').value;q('img').hidden=!photo;if(photo)q('img').src=photo;q('.remove').hidden=!photo}
 function changed(){updateOffer();dirty=true;paint();msg.textContent='저장 전 변경 사항이 있습니다.'}
 function fill(d={}){
 id=d.id;rev=d.rev;photo=d.photo||'';dirty=false;form.reset();termsFill(d.offer)
 for(const k of ['name','body','begins','ends'])field(k).value=d[k]||(['begins','ends'].includes(k)?today():'')
 field('published').checked=!!d.published;paint();msg.textContent=''
 qr.replaceChildren(el('b',id?'03　'+status(d):'03　저장 후 주소와 QR이 표시됩니다.'))
 if(!id)return
 const url=new URL('event039.html?e='+id,location.href).href,link=el('a','고객 페이지 열기 ↗');link.href=url;link.target='_blank';link.rel='noopener'
 const addr=el('input');addr.readOnly=true;addr.value=url;addr.onclick=()=>addr.select()
 qr.append(addr);const bar=el('div');bar.className='flex';qr.append(bar)
 bar.append(link,button('주소 복사',async()=>{try{await navigator.clipboard.writeText(url);msg.textContent='주소를 복사했습니다.'}catch{addr.select();msg.textContent='선택된 주소를 복사해 주세요.'}}))
 try{const c=makeQR(url);qr.append(c,button('QR 이미지 저장',()=>{const a=el('a');a.download='UDO_'+id.slice(0,8)+'.png';a.href=c.toDataURL();a.click()}))}catch{qr.append(el('p','QR 생성 실패 · 주소를 확인하세요.'))}
 }
 async function list(){try{const rows=await rpc('list');let host=q('.list');host.replaceChildren(el('b','저장한 이벤트　'+rows.length+'건'))
 for(const r of rows)host.append(button(status(r)+'　발급 '+r.issued+' / 사용 '+r.used+'　'+r.name+'　·　'+r.begins+' ~ '+r.ends,async()=>{if(busy||dirty&&!confirm('저장하지 않은 내용을 버리고 여시겠어요?'))return
 lock(true);try{fill(await rpc('read',{id:r.id}));wrap.scrollIntoView()}catch(e){msg.textContent=e.message}finally{lock(false)}}))
 }catch{q('.list').textContent='행사 목록을 불러오지 못했습니다. 로그인 상태와 권한을 확인해 주세요.'}}
 function lock(v){busy=v;for(const e of form.elements)e.disabled=v;if(!v)updateOffer()}
 form.oninput=changed;q('.remove').onclick=()=>{photo='';q('input[type=file]').value='';changed()}
 q('input[type=file]').onchange=async e=>{const f=e.target.files[0];if(!f)return;lock(true);try{photo=await resize(f);changed()}catch(err){msg.textContent=err.message;e.target.value=''}finally{lock(false)}}
 q('.new').onclick=()=>{if(!busy&&(!dirty||confirm('저장하지 않은 내용을 버릴까요?')))fill()}
 form.onsubmit=async e=>{e.preventDefault();if(busy)return
 const d={id,rev,offer:updateOffer(),photo,published:field('published').checked}
 for(const k of ['name','body','begins','ends'])d[k]=field(k).value.trim()
 if(!d.name||!d.body||d.begins>d.ends){msg.textContent='제목과 내용, 행사 기간을 확인하세요.';return}
 lock(true);try{const r=await rpc(id?'save':'create',d);fill(r);msg.textContent='저장 완료 · '+status(r);await list()}catch(err){msg.textContent='저장 실패 · '+err.message}finally{lock(false)}}
 fill();await list()
}