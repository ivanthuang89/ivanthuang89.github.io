function capacity(a,b,h,n,overhead,standard,complex){
  const need=(a*standard+b*complex)*100,unit=h*(100-overhead),supply=n*unit
  return {need:need/100,supply:supply/100,free:(supply-need)/100,
    utilization:supply?need/supply:null,hires:Math.max(0,Math.ceil(need/unit)-n)}
}
