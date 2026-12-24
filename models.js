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
 el('staffing').staffData={r,team:teams[selected],a:val('standard'),b:val('complex'),hours:val('monthly')}
 el('staffing').dispatchEvent(new Event('modelchange'))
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

function bindLesson(root, count, current, render) {
  const [prev,next] = root.querySelectorAll('.lessonNav button')
  function show(n) {
    if (n < 0 || n >= count) return
    prev.disabled = n === 0
    next.textContent = n === count-1 ? '↺' : '→'
    next.setAttribute('aria-label',n === count-1 ? 'Restart walkthrough' : 'Next step')
    root.querySelector('.lessonNav span').textContent = (root.classList.contains('liveDeck')?'Live · 0':'Example · 0')+(n+1)+' / 0'+count
    root.querySelector('.progressLine i').style.width = (n+1)*100/count+'%'
    render(n)
  }
  prev.onclick = () => show(current()-1)
  next.onclick = () => show((current()+1)%count)
  root.addEventListener('keydown',e=>{
    if (['ArrowLeft','ArrowRight'].includes(e.key)) {
      e.preventDefault()
      show(current()+(e.key==='ArrowLeft'?-1:1))
    }
  })
  let start
  root.addEventListener('touchstart',e=>{start=e.touches.length===1?e.touches[0]:null},{passive:true})
  root.addEventListener('touchend',e=>{
    if (!start) return
    const dx=e.changedTouches[0].clientX-start.clientX
    if (Math.abs(dx)>48 && Math.abs(dx)>2*Math.abs(e.changedTouches[0].clientY-start.clientY)) show(current()+(dx<0?1:-1))
    start=null
  })
  show(0)
}

;(() => {
  const root = document.querySelector('#forecast .forecast-chart')
  if (!root) return
  const strategy = 104.2, plan = 97.3
  const gap = (strategy-plan).toFixed(1), shortfall = (100-plan).toFixed(1)
  const slides = [
    ['Quarterly goal','100%','Set a common target','I used the company’s Q2 goal for capital raised as the baseline. Expressing each forecast as a percentage of that goal let me compare both views on the same scale.','Forecast ÷ quarterly goal × 100%'],
    ['Strategy forecast',strategy+'%','What did clients expect to raise?','I added the strategy team’s estimates for each client. Together they put us 4.2 percentage points above goal. Could the planned media spend support that expectation?','Sum of individual client forecasts'],
    ['Media plan','Budget × ROAS','What could each channel deliver?','I split each client’s budget between publisher partnerships and paid media. For each channel, I multiplied planned spend by expected return on ad spend (ROAS).','For each client, add the expected returns across channels.'],
    ['Combined forecast',plan+'%','Where did the plan land?','I added expected contributions from communications and direct traffic separately, then summed the client plans. That left us '+shortfall+' percentage points below the quarterly goal.','Channel returns + communications + direct traffic'],
    ['Leadership review',gap+' pts','How far apart were the forecasts?','Closing the '+shortfall+'-point shortfall would meet the goal. Matching Strategy would take '+gap+' points. I’d start with the largest client gaps and check the budget and return assumptions behind each.','104.2% − 97.3% = '+gap+' percentage points']
  ]
  const copy = root.querySelector('.lessonText')
  const rows = root.querySelectorAll('.pair')
  let step = 0
  bindLesson(root, slides.length, () => step, n => {
    step = n
    const [label,value,question,body,note] = slides[n]
    copy.innerHTML = '<p class="eyebrow">'+label+'</p><h3>'+value+'</h3><b>'+question+'</b><p>'+body+'</p>'
    root.querySelector('.forecastNote').textContent = note
    rows.forEach((row,i) => {
      const visible = n >= (i ? 3 : 1)
      row.querySelector('b').textContent = visible ? [strategy,plan][i]+'%' : '—'
      row.querySelector('i').style.width = visible ? [strategy,plan][i]/1.2+'%' : '0%'
    })
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches)
      copy.animate([{opacity:.25,transform:'translateY(7px)'},{opacity:1,transform:'none'}],{duration:250})
  })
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
  bindLesson(root, steps.length, () => step, show)
})()

;(() => {
  const money = n => n.toLocaleString("en-US",{style:"currency",currency:"USD",maximumFractionDigits:0})
  const fmt = n => n.toLocaleString('en-US',{maximumFractionDigits:2})
  const hrs = n => fmt(n)+' h'
  function pricing({spend,network,other,share,goal,fees,reach,platform,deals,gap,description}) {
    const mix = [['Ad network',network],['Other paid media',other]]
    const compare = [['Fee goal',goal],['Media fees',fees]]
    return [
      ['Quarterly target',money(goal),'What do media fees need to cover?','I start with the fee goal and the full paid budget. The effective rate tells me how much of every media dollar the agency needs to earn.',[['Paid spend',spend],['Fee goal',goal]],spend ? 'Required rate = fee goal ÷ spend = '+fmt(goal/spend*100)+'%' : 'Enter paid spend to calculate the required rate.'],
      ['Spend mix',fmt(share)+'%','How much spend runs through the network?','Under the baseline, only network spend earns a media fee. A shift to other channels can reduce fee revenue even when the total budget stays flat.',mix,money(spend)+' × '+fmt(share)+'% = '+money(network)+' in network spend'],
      ['Selected pricing',money(fees),'What does the selected structure earn?','I apply the selected rates to each part of the budget, then add both fees. Change the pricing option below to compare the same media plan under different terms.',compare,description],
      ['Fee performance',money(Math.abs(gap)),gap<0?'Below the quarterly goal':gap>0?'Above the quarterly goal':'Exactly on goal','I compare media fees alone with the target. Counting service revenue here could hide a shortfall in the media agreement.',compare,money(fees)+' − '+money(goal)+' = '+(gap<0?'−':'')+money(Math.abs(gap))],
      ['Total quarterly revenue',money(fees+reach+platform),'What do services add?','Each active deal adds $10,000 in reach fees and $2,000 in platform fees per month. I add those services to media fees to see total quarterly revenue.',[['Media fees',fees],['Reach fees',reach],['Platform fees',platform]],fmt(deals)+' deals × 3 months × $12,000 = '+money(reach+platform)+' in services']
    ]
  }
  function staffing({r,team:[name,size,over,std,cmp],a,b,hours}) {
    const unit=hours*(100-over)/100
    const compare=[['Hours needed',r.need],['Hours available',r.supply]]
    const after=capacity(a,b+1,hours,size,over,std,cmp)
    return [
      [name,fmt(a+b)+' clients','What work is on the books?','I separate standard and complex accounts because a simple client count hides how much time each one takes. Pick a team below to see its workload.',[['Standard clients',a],['Complex clients',b]],'Monthly workload for '+name,fmt],
      ['Demand',hrs(r.need),'How many hours will delivery take?','I multiply each client count by the hours that team needs per account, then add the two workloads.',[['Standard accounts',a*std],['Complex accounts',b*cmp]],a+' × '+std+' h + '+b+' × '+cmp+' h = '+hrs(r.need)],
      ['Capacity',hrs(r.supply),'How many hours can the team deliver?','I reserve time for overhead before assigning client work. Each person has '+hrs(unit)+' available for delivery this month.',[['Scheduled hours',size*hours],['Delivery hours',r.supply]],size+' × '+hours+' h × (100% − '+over+'%) = '+hrs(r.supply)],
      ['Utilization',r.utilization===null?'No staff':fmt(r.utilization*100)+'%','Does the work fit?','I compare demand with delivery hours. A result above 100% means the team needs more capacity or a change in scope.',compare,r.supply ? hrs(r.need)+' ÷ '+hrs(r.supply)+' = '+fmt(r.utilization*100)+'%' : 'Utilization is undefined with zero available hours.'],
      ['One more complex client',hrs(Math.abs(after.free)),after.free<0?'Short after the new account':after.free?'Still available after the new account':'Exactly at capacity','One new complex account adds '+hrs(cmp)+' for '+name+'. If we cover the full workload with hires, I divide the shortfall by hours per person and round up. This preview leaves the calculator unchanged.',[['Projected demand',after.need],['Current capacity',r.supply]],'Additional hires required for this scenario · '+fmt(after.hires)]
    ]
  }
  for (const [id,build,format,field] of [['pricing',pricing,money,'goal'],['staffing',staffing,hrs,'standard']]) {
    const section=document.getElementById(id)
    const root=section.querySelector('.liveDeck')
    const copy=root.querySelector('.lessonText'), chart=root.querySelector('.liveChart')
    let current=0
    function render(n,animate=true){
      current=n
      const data=section.feeData || section.staffData
      const [label,value,title,body,rows,note,f=format]=build(data)[n]
      copy.innerHTML='<p class="eyebrow">'+label+'</p><h3>'+value+'</h3><b>'+title+'</b><p>'+body+'</p>'
      const max=Math.max(...rows.map(row=>row[1])) || 1
      chart.innerHTML=rows.map(([key,v])=>'<div class="pair"><div>'+key+' <b>'+f(v)+'</b></div><div class="axis"><i style="width:'+v/max*100+'%"></i></div></div>').join('')+'<div class="forecastNote">'+note+'</div>'
      if(animate && !matchMedia('(prefers-reduced-motion: reduce)').matches){
        copy.animate([{opacity:.25,transform:'translateY(7px)'},{opacity:1,transform:'none'}],{duration:250})
        chart.querySelectorAll('i').forEach(bar=>bar.animate([{transform:'scaleX(0)'},{transform:'scaleX(1)'}],{duration:420,easing:'ease-out'}))
      }
    }
    bindLesson(root,5,()=>current,render)
    section.addEventListener('modelchange',()=>render(current,false))
    root.querySelector('.jumpCalc').onclick=()=>{
      const input=document.getElementById(field)
      input.focus({preventScroll:true})
      input.scrollIntoView({block:'center'})
    }
  }
})()
