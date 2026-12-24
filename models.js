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

;(() => {
  const root = document.querySelector('#win-rate .wwr')
  if (!root) return
  const ads = [
    [2500,7500,6], [1000,2400,3], [500,1000,1], [2000,1000,2], [1500,1500,3],
    [1000,500,1], [500,0,0], [400,400,1], [400,200,1], [200,0,0]
  ].map(([spend,raised,funded],i) => ({
    id: 'ABCDEFGHIJ'[i], spend, raised, funded, roas: raised/spend,
    win: funded >= 3 && raised/spend >= 1.5
  }))
  const winners = ads.filter(a => a.win)
  const sum = rows => rows.reduce((n,a) => n+a.spend,0)
  const money = n => '$'+n.toLocaleString('en-US')
  const percent = (a,b) => Math.round(100*a/b)+'%'
  const total = sum(ads), won = sum(winners)
  const hit = percent(winners.length,ads.length), weighted = percent(won,total)
  const steps = [
    ['One week of prospecting','Ten ads. One budget.',money(total)+' in ad spend',
      'Creative wants to know how many ads worked. Paid Media wants to know how much budget went to those ads. Select any bar to inspect the results.',0],
    ['Qualification','Which ads won?','3+ funded investors and 1.5× ROAS',
      'ROAS is capital raised ÷ ad spend. Only A and B qualify this week. C returns 2.0× but has one investor. E has three investors but returns only 1.0×. Retargeting requires 2.0×.',2],
    ['Creative · Hit rate',hit,winners.length+' winning ads ÷ '+ads.length+' ads tested',
      'Each ad represents one distinct concept here. A and B each count as one win, even though A spent more than twice as much. What can Creative learn from those two concepts?',1],
    ['Paid Media · Weighted win rate',weighted,money(won)+' on winners ÷ '+money(total)+' total',
      'Now each bar represents dollars. A received $2,500 and B received $1,000. Together they attracted just over a third of the budget. Could either take more spend at the same return?',0],
    ['Reading the results','Two winners, two KPIs.','',
      'The winners earned a larger share of spend than their share of ads. Creative can test variations of A and B. Paid Media can review the $2,000 spent on D at 0.5× ROAS before reallocating budget.',3]
  ]
  const find = selector => root.querySelector(selector)
  const [prev,next] = root.querySelectorAll('button')
  const plot = find('.adPlot'), copy = find('.lessonText')
  let step = 0
  const bars = ads.map((a,i) => {
    const b = document.createElement('button')
    b.innerHTML = '<i></i>'+a.id
    b.setAttribute('aria-label','Inspect ad '+a.id+', '+money(a.spend)+' spent')
    b.onclick = () => inspect(i)
    plot.append(b)
    return b
  })
  function inspect(i) {
    const a = ads[i]
    bars.forEach((b,j) => b.setAttribute('aria-pressed',String(i===j)))
    const status = a.win ? 'Winner' : a.funded<3 && a.roas<1.5 ? 'Below both thresholds' : a.funded<3 ? 'Too few investors' : 'ROAS too low'
    find('.adInfo').innerHTML = '<b>Ad '+a.id+' · '+(step ? status : 'Prospecting')+'</b><span>'+money(a.spend)+' spent · '+money(a.raised)+' raised</span><span>'+a.funded+' funded · '+a.roas.toFixed(1)+'× ROAS</span>'
  }
  function show(n) {
    if (n<0 || n>=steps.length) return
    step=n
    const [label,title,formula,body,selected] = steps[n]
    prev.disabled = !n
    next.textContent = n===4 ? '↺' : '→'
    next.setAttribute('aria-label',n===4?'Restart walkthrough':'Next step')
    find('.lessonNav span').textContent = 'Example · 0'+(n+1)+' / 05'
    find('.progressLine i').style.width = (n+1)*20+'%'
    copy.innerHTML = '<p class="eyebrow">'+label+'</p><h3>'+title+'</h3>' +
      (formula?'<b>'+formula+'</b>':['Creative · Hit rate','Paid Media · Weighted win rate'].map((name,i)=>
        '<div class="kpiRow">'+name+' <b>'+(i?weighted:hit)+'</b><i style="width:'+(i?weighted:hit)+'"></i></div>').join(''))+
      '<p>'+body+'</p>'
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches)
      copy.animate([{opacity:.3,transform:'translateY(7px)'},{opacity:1,transform:'none'}],{duration:250})
    plot.dataset.caption = ['Ad spend · Select a bar','Ad spend · Winners in orange','One ad per bar · Winners in orange','Ad spend · Winners in orange','Ad spend · Winners in orange'][n]
    bars.forEach((b,i) => {
      b.firstChild.style.height = (n===2?76:ads[i].spend/25)+'%'
      b.classList.toggle('won',n>0 && ads[i].win)
    })
    inspect(selected)
  }
  prev.onclick = () => show(step-1)
  next.onclick = () => show((step+1)%steps.length)
  root.addEventListener('keydown',e=>{
    if (['ArrowLeft','ArrowRight'].includes(e.key)) {
      e.preventDefault()
      show(step+(e.key==='ArrowLeft'?-1:1))
    }
  })
  let start
  root.addEventListener('touchstart',e=>{start=e.touches.length===1?e.touches[0]:null},{passive:true})
  root.addEventListener('touchend',e=>{
    if (!start) return
    const dx=e.changedTouches[0].clientX-start.clientX
    if (Math.abs(dx)>48 && Math.abs(dx)>2*Math.abs(e.changedTouches[0].clientY-start.clientY)) show(step+(dx<0?1:-1))
    start=null
  })
  show(0)
})()
