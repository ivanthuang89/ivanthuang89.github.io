;(()=>{
const el=id=>document.getElementById(id)
const number=v=>v.toLocaleString('en-US',{maximumFractionDigits:2})
const defaults=[['Strategy',2,25,10,28],['Media buying',3,20,18,48],['Analytics',2,30,8,24]]
let teams=defaults.map(row=>row.slice())
const field=(id,label,n,max=999,min=0)=>`<label>${label}<input id="${id}" type="number" inputmode="numeric" min="${min}" max="${max}" value="${n}"></label>`
el('volume').innerHTML=field('standard','Standard clients',10)+field('complex','Complex clients',4)+field('monthly','Hours / person',160,744,1)
el('assumptions').innerHTML=field('size','Team size',3)+field('over','Overhead (%)',20,99)+field('std','Hrs / standard client',18)+field('cmp','Hrs / complex client',48)
const keys=['size','over','std','cmp']
const val=id=>{const x=el(id);return Math.min(+x.max,Math.max(+x.min,Math.round(x.valueAsNumber||0)))}
const line=(a,b)=>`<div class="ledger"><span>${a}</span><b>${b}</b></div>`
const balance=r=>r.free===0?'At capacity':number(Math.abs(r.free))+' h '+(r.free<0?'short':'available')
function update(){
 const selected=+el('team').value
 keys.forEach((key,i)=>teams[selected][i+1]=val(key))
 const results=teams.map(([name,...rates])=>capacity(val('standard'),val('complex'),val('monthly'),...rates))
 const r=results[selected]
 el('staffResult').innerHTML=`<p class="kicker">${teams[selected][0]}</p><strong class="status ${r.hires?'short':''}">${balance(r)}</strong><div class="tracklab"><i class="${r.hires?'loss':''}" style="width:${Math.min(100,(r.utilization??(r.need?1:0))*100)}%"></i></div>`+line('Needed / available',number(r.need)+' / '+number(r.supply)+' h')+line('Utilization',r.utilization===null?'No staff':number(r.utilization*100)+'%')+line('Additional hires',number(r.hires))
 el('overviewTeams').innerHTML=results.map((v,i)=>i===selected?'':line(teams[i][0],balance(v))).join('')
 el('staffingLive').textContent=teams[selected][0]+' · '+balance(r)
 document.querySelectorAll('[data-add]').forEach(b=>b.disabled=val(b.dataset.add)>=999)
}
function switchTeam(){keys.forEach((id,i)=>el(id).value=teams[+el('team').value][i+1]);update()}
el('team').onchange=switchTeam
document.querySelector('.labtop').insertAdjacentHTML('afterend','<div class="mobileResult" id="staffingLive"></div>')
document.querySelectorAll('.lab input').forEach(x=>{
 x.oninput=update
 x.onblur=x.onchange=()=>{x.value=val(x.id);update()}
 x.onkeydown=e=>{if(e.key==='Enter')x.blur()}
})
document.querySelector('[data-reset]').onclick=()=>{
 teams=defaults.map(row=>row.slice())
 document.querySelectorAll('#volume input').forEach(x=>x.value=x.defaultValue)
 el('team').value='1';switchTeam()
}
document.querySelectorAll('[data-add]').forEach(b=>b.onclick=()=>{const id=b.dataset.add;el(id).value=val(id)+1;update()})
window.addEventListener('pageshow',update)
update()
})()
