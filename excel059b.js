const enc=s=>new TextEncoder().encode(s)
const pack=(...n)=>n.flatMap(i=>[i&255,i>>>8&255])
const wide=n=>pack(n,n>>>16)
function zip(files){
 let offset=0,blobs=[],dir=[]
 for(const [file,xml] of Object.entries(files)){
 const name=[...enc(file)],data=enc(xml),len=wide(data.length)
 let crc=-1
 for(const b of data){crc^=b;for(let i=0;i<8;i++)crc=(crc>>>1)^((crc&1)?0xedb88320:0)}
 const common=[...pack(20,0,0,0,33),...wide(~crc),...len,...len,...pack(name.length,0)]
 const head=Uint8Array.from([...wide(0x04034b50),...common,...name])
 blobs.push(head,data)
 dir.push(...wide(0x02014b50),...pack(20),...common,...pack(0,0,0,0,0),...wide(offset),...name)
 offset+=head.length+data.length
 }
 const n=Object.keys(files).length
 return new Blob([...blobs,Uint8Array.from([...dir,...wide(0x06054b50),...pack(0,0,n,n),...wide(dir.length),...wide(offset),0,0])],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'})
}
const xml=x=>String(x??'').replace(/[\x00-\x08\x0b\x0c\x0e-\x1f]/g,'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
export function book(tables){
 const ns='http://schemas.openxmlformats.org/spreadsheetml/2006/main',r='http://schemas.openxmlformats.org/officeDocument/2006/relationships',type='application/vnd.openxmlformats-officedocument.spreadsheetml.'
 const rel=paths=>'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'+paths.map((p,i)=>'<Relationship Id="rId'+(i+1)+'" Type="'+r+'/'+(p.startsWith('xl/')?'officeDocument':'worksheet')+'" Target="'+p+'"/>').join('')+'</Relationships>'
 const paths=tables.map((_,i)=>'worksheets/sheet'+(i+1)+'.xml')
 const f={'_rels/.rels':rel(['xl/workbook.xml']),'xl/_rels/workbook.xml.rels':rel(paths),
 '[Content_Types].xml':'<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="'+type+'sheet.main+xml"/>'+paths.map(p=>'<Override PartName="/xl/'+p+'" ContentType="'+type+'worksheet+xml"/>').join('')+'</Types>',
 'xl/workbook.xml':'<workbook xmlns="'+ns+'" xmlns:r="'+r+'"><sheets>'+tables.map(([name],i)=>'<sheet name="'+name+'" sheetId="'+(i+1)+'" r:id="rId'+(i+1)+'"/>').join('')+'</sheets></workbook>'}
 tables.forEach(([name,rows],i)=>f['xl/'+paths[i]]='<worksheet xmlns="'+ns+'"><cols><col min="1" max="30" width="19" customWidth="1"/></cols><sheetData>'+rows.map(row=>'<row>'+row.map(x=>typeof x==='number'&&Number.isFinite(x)?'<c><v>'+x+'</v></c>':'<c t="inlineStr"><is><t>'+xml(x)+'</t></is></c>').join('')+'</row>').join('')+'</sheetData></worksheet>')
 return zip(f)
}
export async function extend(host,db,args,rows,ai){
 const zone=document.createElement('div');zone.className='block';host.prepend(zone)
 zone.textContent='관광 통계 및 풍향 확인 중…'
 const params={kind:0,from:args.from,to:args.to}
 const [tour,wind]=await Promise.allSettled([db.rpc('udo_tourism_action',{p_action:'list',p_doc:params}),db.rpc('udo_wind059b',{a:args.from,b:args.to})])
 if(!zone.isConnected)return
 const visits=new Map((tour.value?.data||[]).map(x=>[x.period,x.values[2]])),dirs=new Map((wind.value?.data||[]).map(x=>[x.d,x.direction]))
 const values=[...visits.values()].map(Number).filter(Number.isFinite)
 const lead=new Map();for(const d of dirs.values())lead.set(d,(lead.get(d)||0)+1)
 zone.textContent='제주 입도객 '+(values.length?values.reduce((a,b)=>a+b,0).toLocaleString()+'명 · '+values.length+'일분':'자료 없음 또는 조회 불가')+'　/　성산 일별 최빈 풍향 '+([...lead].map(([d,n])=>d+' '+n+'일').join(', ')||'미집계')
 const btn=document.createElement('button');btn.textContent='엑셀 저장 · 일별 통계와 AI 기록';zone.append(document.createElement('br'),btn)
 btn.onclick=()=>{
 const data=[['일자','운항','결항','상가','평균 시야(m)','성산 최빈 풍향','제주 입도객','리뷰','평균 별점','고객불만','해녀공연','와인 퍼포먼스','기록'],...rows.map(({d,v,origin})=>[d,v.operated||0,v.cancelled||0,v.dock||0,v.obs?v.vis/v.obs:'',dirs.get(d),visits.get(d),v.reviews||0,v.rated?v.stars/v.rated:'',v.complaints||0,v.shows||0,v.wine||0,origin||'미저장'])]
 const link=document.createElement('a');link.href=URL.createObjectURL(book([['일별 통계',data],['희망 항차',[['일자','희망 시간','응답 수'],...rows.flatMap(({d,v})=>Object.entries(v.wishes||{}).map(([t,n])=>[d,t,n]))]],['AI 기록',[['기준일','기간','상태','분석 내용'],...ai.map(x=>[x.day,x.period,x.state,x.text])]]]))
 link.download='UDO_'+args.from+'_'+args.to+'.xlsx';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),2000)
 }
}
