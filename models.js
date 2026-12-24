function bindLesson(root, count, current, render) {
  const [prev,next] = root.querySelectorAll('.lessonNav button')
  function show(n) {
    if (n < 0 || n >= count) return
    prev.disabled = n === 0
    next.textContent = n === count-1 ? '↺' : '→'
    next.setAttribute('aria-label',n === count-1 ? 'Restart walkthrough' : 'Next step')
    root.querySelector('.lessonNav span').textContent = 'Example · 0'+(n+1)+' / 0'+count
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
  const pricing = [
    ['Quarterly budget','$22 million','Which dollars earn a fee?','In this example, just 18% of paid spend runs through the ad network. The original agreement charges a fee only on that portion.',[['Ad network',3960000],['Other paid media',18040000]],'$22 million × 18% = $3.96 million in billable spend'],
    ['Network only','$594,000','Why did the fee miss the goal?','At 15% of network spend, the agency falls $256,000 short of its quarterly fee goal. The remaining 82% of spend generates no management fee.',[['Quarterly goal',850000],['Network fee',594000]],'$3,960,000 × 15% = $594,000'],
    ['Flat rate','$1,100,000','What if every channel earned a fee?','A 5% fee on all paid spend clears the goal by $250,000. Moving budget between channels no longer changes the fee.',[['Quarterly goal',850000],['Flat fee',1100000]],'$22 million × 5% = $1.1 million'],
    ['Two rates','$937,200','What if the network carried a premium?','Charging 10% on network spend and 3% elsewhere clears the goal by $87,200. The fee still changes with the channel mix.',[['Network fee · 10%',396000],['Other media fee · 3%',541200]],'$396,000 + $541,200 = $937,200'],
    ['Four fee structures','$1,980,000','How does a 9% agency fee compare?','A 9% fee on all spend produces the highest revenue. Three structures clear the $850,000 goal. The choice depends on the scope of work and how much fee revenue should vary with the channel mix.',[['Network only',594000],['Flat rate',1100000],['Two rates',937200],['Agency',1980000]],'$22 million × 9% = $1.98 million']
  ]
  const staffing = [
    ['Media buying','14 clients','How much work does each account take?','In this example, a standard account takes 18 hours a month. A complex account takes 48. Counting clients alone understates the workload.',[['10 standard accounts',180],['4 complex accounts',192]],'10 × 18 hours and 4 × 48 hours'],
    ['Monthly demand','372 hours','Where does the time go?','Four complex accounts take more time than ten standard accounts. I add the hours for both groups to estimate the full delivery workload.',[['Standard accounts',180],['Complex accounts',192]],'180 + 192 = 372 hours needed'],
    ['Monthly capacity','384 hours','How much time is available for clients?','Three buyers each work 160 hours a month. Reserving 20% for overhead leaves 128 hours per buyer for client work.',[['Scheduled hours',480],['Delivery hours',384]],'3 × 160 hours × 80% = 384 hours available'],
    ['Utilization','96.9%','Can the team take on another account?','The team has 12 hours left. Even a standard account needs 18 hours, so the team would need to free up time before taking one on.',[['Current workload',372],['Delivery capacity',384]],'372 hours ÷ 384 hours = 96.9% utilization'],
    ['One more complex account','36 hours short','Does the pitch justify a hire?','Adding 48 hours of work creates a 36-hour gap. A new buyer would add 128 delivery hours per month. I’d check whether another team can cover the gap and what else is in the pipeline before hiring.',[['Projected demand',420],['Delivery capacity',384]],'372 + 48 − 384 = 36 hours short']
  ]
  for (const [id,slides,format] of [['pricing',pricing,money],['staffing',staffing,hrs]]) {
    const root=document.querySelector('#'+id+' .exampleDeck')
    const copy=root.querySelector('.lessonText'), chart=root.querySelector('.liveChart')
    let current=0
    function render(n,animate=true){
      current=n
      const [label,value,title,body,rows,note,f=format]=slides[n]
      copy.innerHTML='<p class="eyebrow">'+label+'</p><h3>'+value+'</h3><b>'+title+'</b><p>'+body+'</p>'
      const max=Math.max(...rows.map(row=>row[1])) || 1
      chart.innerHTML=rows.map(([key,v])=>'<div class="pair"><div>'+key+' <b>'+f(v)+'</b></div><div class="axis"><i style="width:'+v/max*100+'%"></i></div></div>').join('')+'<div class="forecastNote">'+note+'</div>'
      if(animate && !matchMedia('(prefers-reduced-motion: reduce)').matches){
        copy.animate([{opacity:.25,transform:'translateY(7px)'},{opacity:1,transform:'none'}],{duration:250})
        chart.querySelectorAll('i').forEach(bar=>bar.animate([{transform:'scaleX(0)'},{transform:'scaleX(1)'}],{duration:420,easing:'ease-out'}))
      }
    }
    bindLesson(root,slides.length,()=>current,render)
  }
})()
