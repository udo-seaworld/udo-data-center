import {office072} from './office072.js?v=20261230black072'
export async function office(root,db,viewer=false,options={}){
 root.innerHTML=`<div class="o72links"><a href="office056.html" target="_blank" rel="noopener">예약실 전용 화면 ↗</a><a href="guide.html" target="_blank" rel="noopener">가이드 화면 ↗</a><a href="crew050.html#desk" target="_blank" rel="noopener">시야 기록 ↗</a></div><div data-o72-host></div>`
 return office072(root.querySelector('[data-o72-host]'),db,viewer,options)
}
