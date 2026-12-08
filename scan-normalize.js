const initial='r R s e E f a q Q t T d w W c z x v g'.split(' '), medial='k o i O j p u P h hk ho hl y n nj np nl b m ml l'.split(' '), final=' r R rt s sw sg e f fr fa fq ft fx fv fg a q qt t T d w c z x v g'.split(' ');
const compat='ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ';
const keys=[...initial,...medial];
export function normalize(raw){return Array.from(raw.normalize('NFC'),c=>{const n=c.charCodeAt(0)-0xAC00;if(n>=0&&n<11172)return initial[Math.floor(n/588)]+medial[Math.floor(n%588/28)]+final[n%28];const i=compat.indexOf(c);return i<0?c:keys[i];}).join('').trim().toUpperCase();}
