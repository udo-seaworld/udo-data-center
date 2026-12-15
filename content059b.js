const node=(tag,text)=>{const x=document.createElement(tag);if(text!=null)x.textContent=text;return x}
const btn=(label,fn)=>{let b=node('button',label);b.type='button';b.onclick=fn;return b}
const css=node('style',`
.c37{overflow-wrap:anywhere;line-height:1.6}.c37 button,.c37 a{font:inherit;border:1px solid #62819a;color:inherit;border-radius:10px;padding:8px 13px;cursor:pointer;background:transparent;margin:4px;text-decoration:none}.c37 .ok{background:#64dace;color:#092337;font-weight:700}.c37 button:disabled{opacity:.4;cursor:default}.c37 article{margin:12px 0;padding:16px;border:1px solid #48647b;border-radius:16px;white-space:pre-wrap}.c37 h3{margin:5px 0}.c37 .photos{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(220px,100%),1fr));gap:10px}.c37 img{width:100%;aspect-ratio:4/3;object-fit:cover;border-radius:12px;cursor:zoom-in}.c37 form{padding:15px;border:1px solid #57898a;border-radius:14px;margin:15px 0}.c37 form[hidden]{display:none}.c37 input:not([type=checkbox]),.c37 textarea{display:block;width:100%;margin:8px 0;padding:10px;box-sizing:border-box;font:inherit;border-radius:8px}.c37 input[type=checkbox]{width:auto;display:inline}.c37 small{display:block;color:var(--muted,#add0d9)}.c37 .alert{white-space:pre-wrap;color:inherit;font-weight:bold}.c37 dialog{max-width:92vw;background:#102238;color:white;border:none;border-radius:16px}.c37 dialog img{height:auto;max-height:74vh;object-fit:contain;aspect-ratio:auto;cursor:zoom-out}.c37 dialog::backdrop{background:#030f1cdd}`)
css.textContent+=`
.c37 article.review58{display:block!important;white-space:normal;text-align:left;box-sizing:border-box;min-width:0;width:100%;padding:17px;border:1px solid #456176;background:#1c485918}
.c37 .review58 .meta58{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin:0 0 12px;padding-bottom:11px;border-bottom:1px solid #769baa40}
.c37 .review58 .meta58 h3{font-size:16px;line-height:1.4;color:var(--accent,#65dccc);margin:0;overflow-wrap:anywhere;min-width:0}
.c37 .review58 .meta58 small{font-size:13px;letter-spacing:0}
.c37 .review58 .body58{display:block;width:100%;font-size:16px;white-space:pre-line;word-break:keep-all;overflow-wrap:anywhere;line-height:1.8;letter-spacing:0;margin:0 0 8px}
.c37 form input[type=date]{max-width:240px;color-scheme:dark;background:#0b2033;color:white;border:1px solid #518389}
`
document.head.append(css)
const kr58=t=>new Date(new Date(t).getTime()+32400000).toISOString().slice(0,10)
async function photo(file){
 if(!file)return ''
 if(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>12582912)throw Error('12MB 이하 JPG·PNG·WebP를 선택해 주세요.')
 const a=await createImageBitmap(file),c=node('canvas')
 try{for(let w of [1440,1152,900,680,480]){
 let f=Math.min(1,w/Math.max(a.width,a.height));c.width=Math.max(1,Math.round(a.width*f));c.height=Math.max(1,Math.round(a.height*f))
 let ctx=c.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,c.width,c.height);ctx.drawImage(a,0,0,c.width,c.height)
 let s=c.toDataURL('image/jpeg',.79);if(s.length<260000)return s
 }throw Error('사진 용량을 줄여 주세요.')}finally{a.close()}
}
export function mount(root,db,k,admin=true){
 const scope59=r=>r.consent037?(r.home059==='true'?'홍보 활용 동의 완료 · 홈페이지 및 온라인 안내':'가이드 공개 동의 확인'):r.home059==='true'?'홈페이지 한정 동의 · 가이드 공개 불가':r.home059==='false'?'홍보 미동의 · 내부 확인용':'동의 범위 미확인 · 공개 불가'
 const gal=k==='gallery',size=gal?6:10,what=gal?'사진':'리뷰'
 let page=0,seq=0,busy=false,edit=null,cache=''
 const box=node('div');box.className='c37';root.replaceChildren(box)
 const msg=node('div');msg.role='status';msg.className='alert'
 const list=node('div');if(gal)list.className='photos'
 const pager=node('div'),form=node('form')
 let filterB='all'
 const countB=node('p')
 if(admin&&!gal){
 const sel=node('select');sel.setAttribute('aria-label','리뷰 구분')
 for(const [value,title] of Object.entries({all:'전체 리뷰',qr:'자체 QR',external:'외부 리뷰',visible:'공개',hidden:'비공개'}))sel.add(new Option(title,value))
 sel.onchange=()=>{filterB=sel.value;page=0;cache='';load()}
 box.append(sel,countB)
 }
 const call=async(op,doc={})=>{let {data,error}=await db.rpc('udo_content037',{k,op,doc,pg:page});if(error)throw Error(error.message);return data}
 async function change(op,doc){
 if(busy)return;busy=true;seq++;msg.textContent='처리 중…'
 try{await call(op,doc);if(op==='add')page=0;form.hidden=true;cache='';msg.textContent=({add:'비공개로 등록했습니다.',edit:'비공개로 수정했습니다. 확인 후 다시 공개하세요.',show:'가이드 페이지에 공개했습니다.',hide:'공개를 중단했습니다.',delete:'삭제했습니다.'})[op]}
 catch(e){msg.textContent='저장 실패 · '+e.message}
 finally{busy=false;await load()}
 }
 function open(r){
 edit=r||null;form.reset();form.hidden=false
 form.elements.title.value=r?.title||(gal?'우도잠수함':'');form.elements.body.value=r?.body||''
 if(!gal){
 const input=form.elements.reviewDate
 input.max=kr58(Date.now());input.disabled=!!r?.qr037;input.value=r?.review_day058||kr58(r?.created_at||Date.now())
 input.closest('label').hidden=!!r?.qr037
 form.elements.agree.closest('label').hidden=!!r?.qr037
 form.querySelector('[data-rights]')?.remove()
 if(r?.qr037){const note=node('strong',scope59(r));note.dataset.rights='';form.elements.agree.closest('label').before(note)}
 form.elements.agree.checked=!!r?.consent037;form.elements.agree.disabled=!!r?.qr037;form.elements.title.readOnly=!!r?.qr037}
 else form.elements.image.required=!r
 form.querySelector('strong').textContent=what+(r?' 수정 · 저장하면 비공개로 전환됩니다':' 추가')
 form.scrollIntoView({block:'center'});msg.textContent=''
 }
 if(admin){
 box.append(btn('＋ '+what+' 등록',()=>open()),btn('새로고침',()=>load()))
 if(!gal){let link=node('a','QR 작성 화면 ↗');link.href='guest043.html';link.target='_blank';link.rel='noopener';box.append(link)}
 box.append(node('small',gal?'공개 권한이 있는 사진만 등록하세요. 인물·연락처 등은 먼저 확인하세요.':'자체 QR 후기는 비공개로 접수됩니다. 출처와 내용이 그대로 공개되므로 개인정보를 제외하세요.'))
 form.hidden=true
 form.innerHTML='<strong></strong><label>'+(gal?'사진 제목':'리뷰 출처')+'<input name="title" maxlength="90" required></label><label>'+(gal?'사진 설명':'리뷰 내용')+'<textarea name="body" rows="4" maxlength="'+(gal?500:2000)+'" '+(gal?'':'required')+'></textarea></label>'+(gal?'<label>사진 선택 · 수정 시 비워 두면 기존 사진 유지<input type="file" name="image" accept="image/jpeg,image/png,image/webp"></label>':'<label><input type="checkbox" name="agree"> 가이드 페이지 공개 동의 확인 (QR 동의는 변경 불가)</label>')+'<div><button class="ok">저장</button></div>'
 if(!gal)form.elements.title.closest('label').insertAdjacentHTML('afterend','<label>리뷰 작성일<input type="date" name="reviewDate" required><small>원본 리뷰에 표시된 날짜를 선택하세요. 가이드 화면과 날짜별 집계에 적용됩니다.</small></label>')
 if(gal){form.elements.title.closest('label').hidden=true;form.elements.title.required=false}
 form.lastChild.append(btn('취소',()=>form.hidden=true))
 form.onsubmit=async e=>{e.preventDefault();if(busy)return
 let d={id:edit?.id,rev037:edit?.rev037,title:form.elements.title.value.trim(),body:form.elements.body.value.trim(),consent:!!form.elements.agree?.checked}
 if(!gal&&!edit?.qr037)d.review_day058=form.elements.reviewDate.value
 try{if(gal)d.photo=await photo(form.elements.image.files[0]);await change(edit?'edit':'add',d)}catch(e){msg.textContent=e.message}}
 box.append(form)
 }
 box.append(msg,list,pager)
 const dlg=node('dialog');box.append(dlg)
 function draw(r,extra){
 const card=node('article')
 if(gal){let img=node('img');img.src=r.photo;img.alt='우도잠수함 갤러리 사진';img.tabIndex=0;img.onclick=()=>{let big=img.cloneNode();big.onclick=()=>dlg.close();dlg.replaceChildren(big,btn('닫기',()=>dlg.close()));dlg.showModal()};img.onkeydown=e=>{if(e.key==='Enter')img.click()};card.append(img)}
 if(gal){
 card.append(node('small',new Date(r.created_at).toLocaleDateString('ko-KR',{timeZone:'Asia/Seoul'})+(admin?'  ·  '+(r.shown037?'공개 중':'비공개')+(!gal&&!r.consent037?'  ·  공개 동의 미확인':''):'')),node('div',r.body))
 }else{
 card.className='review58'
 const meta=node('div'),body=node('div',r.body);meta.className='meta58';body.className='body58'
 const date=r.review_day058||kr58(r.created_at)
 meta.append(node('h3',r.title),node('small',date.replaceAll('-','. ')+'.'))
 card.append(meta,body)
 if(admin)card.append(node('small',(r.shown037?'공개 중':'비공개')+(r.qr037?' · '+scope59(r):!r.consent037?' · 공개 동의 미확인':'')+' · 등록일 '+kr58(r.created_at)))
 }
 if(extra){
 const info=node('div','★ '+extra.rating+' / 5');info.style.color='var(--accent,#69e4d0)';card.append(info)
 if(admin)card.append(node('small',extra.day+' '+extra.trip+' 탑승 · 희망 '+(extra.wish||'미선택')+' · '+(extra.fish||'어종 미입력')))
 if(extra.photo){const img=node('img');img.src=extra.photo;img.alt='탑승 후기 사진';img.onclick=()=>{dlg.replaceChildren(img.cloneNode(),btn('닫기',()=>dlg.close()));dlg.showModal()};card.append(img)}
 }
 if(admin){
 const d={id:r.id,rev037:r.rev037}
 const pub=btn(r.shown037?'공개 중단':'가이드에 공개',()=>{if(r.shown037||confirm('공개 동의와 개인정보를 확인했나요? 제목과 내용이 누구에게나 보입니다.'))change(r.shown037?'hide':'show',d)})
 pub.className='ok';pub.disabled=(gal?r.allow043===false:!r.consent037)&&!r.shown037;if(gal&&r.ref043)card.append(node('small','고객 사진 '+r.ref043+(r.allow043?' · 공개 동의':' · 공개 미동의')))
 card.append(pub,btn('수정',()=>open(r)),btn('삭제',()=>{if(confirm('「'+r.title+'」 항목을 삭제할까요? 복구할 수 없습니다.'))change('delete',d)}))
 }
 list.append(card)
 }
 async function load(){
 if(busy)return;let id=++seq
 try{let rows
 if(admin&&!gal){
 const {data,error}=await db.rpc('udo_reviews059b',{filter_b:filterB,pg:page})
 if(seq!==id)return
 if(error||!Array.isArray(data?.items)){
 if(filterB!=='all')throw Error('SQL')
 rows=await call('list');countB.textContent='기본 목록 · 필터 사용 전 059B SQL 확인'
 }else{rows=data.items;countB.textContent='전체 '+data.total+'건 · 오늘 QR 접수 '+data.today+'건 · 조회 결과 '+data.filtered+'건'}
 }else rows=await call(admin?'list':'public')
 if(seq!==id)return
 if(!rows.length&&page){page--;return load()}
 const key=page+JSON.stringify(rows.map(r=>[r.id,r.rev037,r.review_day058]))
 if(key===cache)return
 let extras={}
 if(!gal&&rows.length){
 const {data,error}=await db.rpc('udo_details038',{ids:rows.slice(0,size).map(r=>r.id),staff_view:admin})
 if(id!==seq)return
 if(error){countB.textContent+=' · 별점 상세 조회 지연'}else extras=data||{}
 }
 cache=key;list.replaceChildren();pager.replaceChildren()
 if(!rows.length)list.append(node('p',(admin?'등록된 ':'아직 공개된 ')+what+'가 없습니다.'))
 rows.slice(0,size).forEach(r=>draw(r,extras[r.id]))
 if(page)pager.append(btn('이전',()=>{page--;load()}))
 if(rows.length>size)pager.append(btn('다음',()=>{page++;load()}))
 }catch(e){if(seq===id){cache='';list.textContent=admin?'조회하지 못했습니다. 로그인 상태와 권한을 확인하세요.':'자료를 불러오지 못했습니다.';pager.replaceChildren(btn('다시 시도',load))}}
 }
 load()
 const timer=setInterval(()=>{if(!box.isConnected)clearInterval(timer);else if(!document.hidden&&box.getClientRects().length)load()},admin?10000:30000)
 return load
}
