;(()=>{
const el=id=>document.getElementById(id)
const number=v=>v.toLocaleString('en-US',{maximumFractionDigits:2})
function field(id,label,value,unit='',max=999999999,min=0){
 return `<label>${label}<span><input type="number" id="${id}" inputmode="numeric" min="${min}" max="${max}" step="1" value="${value}"><small>${unit}</small></span></label>`
}
const percent=(key,label,n,max=100)=>field(key,label,n,'%',max)
el('volume').innerHTML=field('standard','Standard clients',10,'',999)+field('complex','Complex clients',4,'',999)+field('monthly','Hours per person',160,'h',744,1)
const teams=[['Strategy',2,25,10,28],['Media buying',3,20,18,48],['Analytics',2,30,8,24]]
el('teams').innerHTML=teams.map(([name,n,o,a,b],i)=>`<fieldset><legend>${name}</legend><div id="staff${i}"></div><div class="labgrid">${field('staffCount'+i,'Team size',n,'',999)+percent('over'+i,'Overhead',o,99)+field('std'+i,'Hrs / standard',a,'',999)+field('cmp'+i,'Hrs / complex',b,'',999)}</div></fieldset>`).join('')
for(const id of ['staffing']){
 const strip=document.createElement('div')
 strip.className='mobileResult'
 strip.id=id+'Live'
 el(id).querySelector('.labtop').after(strip)
}
const val=id=>{const x=el(id);return Math.min(+x.max,Math.max(+x.min,Math.round(Number(x.value.replace(/,/g,''))||0)))}
const line=(a,b)=>`<div class="ledger"><span>${a}</span><b>${b}</b></div>`
const rail=(start,end,scale,kind='')=>`<div class="tracklab"><i class="${kind}" style="left:${100*start/scale}%;width:${100*(end-start)/scale}%"></i></div>`
function update(){
 let hires=0
 teams.forEach(([name],i)=>{
 const r=capacity(val('standard'),val('complex'),val('monthly'),val('staffCount'+i),val('over'+i),val('std'+i),val('cmp'+i))
 hires+=r.hires
 el('staff'+i).innerHTML=`<strong class="status ${r.hires?'short':''}">${r.free===0?'At capacity':number(Math.abs(r.free))+' h '+(r.free<0?'short':'available')}</strong>`+rail(0,Math.min(1,r.utilization??(r.need?1:0)),1,r.hires?'loss':'')+line('Needed / available',number(r.need)+' / '+number(r.supply)+' h')+line('Utilization',r.utilization===null?'No staff':number(r.utilization*100)+'%')+line('Additional hires',number(r.hires))
 })
 el('conclusion').textContent=hires?number(hires)+' additional '+(hires===1?'hire':'hires')+' needed at this workload.':'All three teams can cover this workload.'
 el('staffingLive').textContent=el('conclusion').textContent
 document.querySelectorAll('[data-add]').forEach(b=>b.disabled=val(b.dataset.add)>=999)
}
document.querySelectorAll('.lab input').forEach(x=>{
 const cash=x.max==='999999999'
 x.dataset.original=x.defaultValue
 if(cash){
   x.type='text'
   x.value=number(val(x.id))
   x.addEventListener('focus',()=>{x.value=val(x.id);x.select()})
 }
 x.addEventListener('input',()=>{if(cash)x.value=x.value.replace(/[^0-9]/g,'').slice(0,9);update()})
 x.addEventListener('change',()=>{x.value=val(x.id);update()})
 x.addEventListener('blur',()=>{x.value=cash?number(val(x.id)):val(x.id);update()})
 x.addEventListener('keydown',e=>{if(e.key==='Enter')x.blur()})
})
document.querySelectorAll('[data-reset]').forEach(b=>b.onclick=()=>{b.closest('section').querySelectorAll('input').forEach(x=>x.value=x.type==='text'?number(+x.dataset.original):x.dataset.original);update()})
document.querySelectorAll('[data-add]').forEach(b=>b.onclick=()=>{const id=b.dataset.add;el(id).value=val(id)+1;update()})
window.addEventListener('pageshow',update)
update()
})()
