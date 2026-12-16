import {art} from './icons.js'
import {KEYS,NAMES} from './game.js'
const strokes={
 gear:'M12 2l2 .3.9 2.1 2.2.9 2.1-.8L22 8l-1.2 2.1v3.8L22 16l-2.8 3.5-2.1-.8-2.2.9L14 22h-4l-.9-2.4-2.2-.9-2.1.8L2 16l1.2-2.1v-3.8L2 8l2.8-3.5 2.1.8 2.2-.9L10 2Z M15.6 12a3.6 3.6 0 1 1-7.2 0 3.6 3.6 0 1 1 7.2 0',
 help:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0 M9 9a3 3 0 1 1 4 2.8c-1 .5-1 1-1 2 M12 17v.2',
 book:'M12 6Q7 3 2 5v15q5-2 10 1 5-3 10-1V5q-5-2-10 1v15',
 log:'M6 20a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h13v14H7q-3 0-3 2t3 2h13 M8 7h7 M8 11h5 M18 17v4',
 sound:'M3 9h4l5-4v14l-5-4H3z M16 8q4 4 0 8 M19 5q7 7 0 14',
 mute:'M3 9h4l5-4v14l-5-4H3z M16 9l6 6 M22 9l-6 6',
 undo:'M8 5L3 10l5 5 M4 10h10q7 0 7 9',
 eye:'M2 12Q12 -2 22 12 12 26 2 12 M15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
 reset:'M3 9V4h5 M16 4h5v5 M3 15v5h5 M16 20h5v-5 M15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
 plus:'M5 12h14 M12 5v14',minus:'M5 12h14', close:'M6 6l12 12 M18 6L6 18',
 next:'M9 5l7 7-7 7', right:'M3 12h18 M15 6l6 6-6 6',down:'M6 9l6 6 6-6',up:'M6 15l6-6 6 6',
 flag:'M5 22V3q4-2 8 0t8 0v10q-4 2-8 0t-8 0',
 sun:'M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0 M12 2v2 M12 20v2 M2 12h2 M20 12h2 M5 5l1 1 M18 18l1 1 M5 19l1-1 M18 6l1-1',
 anchor:'M15 5a3 3 0 1 1-6 0 3 3 0 0 1 6 0 M12 8v13 M7 11h10 M3 15q9 12 18 0 M3 18v-3h3 M18 15h3v3',
 crown:'M3 6l4 3 5-5 5 5 4-3-2 11H5L3 6 M6 20h12',
 rotate:'M4 11a8 8 0 1 1 3 7 M4 4v7h7',
 idea:'M9 17c0-3-4-4-4-8a7 7 0 0 1 14 0c0 4-4 5-4 8z M10 21h4',
 wave:'M2 9q3-4 6-1t6 0 8 0 M2 14q3-4 6-1t6 0 8 0 M2 19q3-4 6-1t6 0 8 0',
 check:'M4 12l5 5L20 5', save:'M4 14v6h16v-6 M12 3v13 M7 10l5 6 5-6',
 rank:'M3 20v-8h5v8z M9 20V4h6v16z M16 20v-11h5v11z',
}
export const ic=(id,size=20)=>`<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="${strokes[id]}"/></svg>`
export const pic=(id,size=28)=>`<i class="pic" aria-hidden="true" style="--sz:${size}px">${art(id)}</i>`
export const btn=(cmd,text,cls='',disabled='',title='')=>`<button type="button" data-cmd="${cmd}" class="${cls}" ${disabled?'disabled':''} ${title?'aria-label="'+title+'"':''} title="${disabled||title}">${text}</button>`
export const iconbtn=(cmd,id,title,cls='iconbtn')=>btn(cmd,ic(id),cls,'',title)
export const chip=(id,n,size=22)=>`<span class="chip" title="${NAMES[id]}" aria-label="${n}${NAMES[id]}">${pic(id,size)}${n}</span>`
export const cost=(c,p,size=22)=>`<span class="price">${KEYS.filter(k=>c[k]).map(k=>`<span class="${p&&c[k]>p[k]?'short':''}">${chip(k,c[k],size)}</span>`).join('')}</span>`
export const dice=(n=5)=>`<svg width="28" height="28" viewBox="0 0 30 30" class="dice"><rect x="1" y="1" width="28" height="28" rx="6" fill="#fff8dc"/>${[[15,15],[8,8],[22,22],[22,8],[8,22],[8,15],[22,15]].map(([x,y],i)=>(i===0?n%2:i<=2?n>=2:i<=4?n>=4:n===6)?`<circle cx="${x}" cy="${y}" r="2.35" fill="#b4472a"/>`:'').join('')}</svg>`
export const compass=`<svg viewBox="0 0 100 100" fill="none" stroke="#f7e9bb"><circle cx="50" cy="50" r="33" stroke-width="1.5"/><circle cx="50" cy="50" r="29" stroke-width=".6"/>${Array.from({length:32},(_,i)=>`<path d="M50 20V${i%4?23:27}" transform="rotate(${i*11.25} 50 50)"/>`).join('')}${[0,90,180,270].map(r=>`<g transform="rotate(${r} 50 50)"><path fill="${r?'#f6e5b0':'#eb6744'}" d="M50 11l6 33-6 6-6-6z"/><path fill="#153d48" d="M50 11l6 33-6 6z"/><path d="M56 44l10-10-10 17" fill="#f6e5b0"/></g>`).join('')}<circle cx="50" cy="50" r="4" fill="#153d48"/><text x="50" y="10" fill="#ffeeb8" stroke="none" text-anchor="middle" font-size="12" font-weight="bold">N</text></svg>`
export const tidal=(high)=>`<svg viewBox="0 0 116 32" width="116" height="32" fill="none"><path d="M0 9H116M0 24H116" stroke="#abc8bd" stroke-dasharray="2 4" opacity=".5"/><g transform="${high?'translate(0 32) scale(1 -1)':''}"><path d="M0 8C16 8 17 25 38 25S61 7 81 7S104 25 116 25" stroke="#9fe0db" stroke-width="2"/><circle cx="38" cy="25" r="4" stroke="#ffe2a1" stroke-width="2" fill="#e88d45"/><circle cx="81" cy="7" r="3" stroke="#afe5df" fill="#163e4c"/></g></svg>`
