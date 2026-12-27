const K='#172638',T='#007b76',R='#c5522d',B='#235bb5',G='#657684',O='#a96014';
const fmt=x=>Number(x.toFixed(3)).toString().replace('-','−'), seq=(a,b,n=120)=>Array.from({length:n+1},(_,i)=>a+(b-a)*i/n);
let serial=1000
function chart(xname,yname,xt,yt,lines,points=[],more={}){
 const id='z'+(++serial),w=more.small?340:Math.max(294,Math.min(820,document.querySelector('#plots').clientWidth||660)),h=more.small?283:w<520?261:322,
 l=more.small?52:w<520?47:62,r=w-(w<520?22:34),t=32,b=h-51,
 X=x=>l+(r-l)*(x-xt[0])/(xt.at(-1)-xt[0]),Y=y=>b+(t-b)*(y-yt[0])/(yt.at(-1)-yt[0]),
 lab=(x,y,v,c=K,a='middle',cl='')=>'<text class="'+cl+'" x="'+x+'" y="'+y+'" fill="'+c+'" text-anchor="'+a+'">'+v+'</text>',
 ln=(x1,y1,x2,y2,c,sw=1,d='')=>'<line x1="'+x1+'" x2="'+x2+'" y1="'+y1+'" y2="'+y2+'" stroke="'+c+'" stroke-width="'+sw+'" stroke-dasharray="'+d+'"/>'
 let s='<svg viewBox="0 0 '+w+' '+h+'" role="img" aria-label="'+xname+' 与 '+yname+'"><defs><clipPath id="'+id+'"><rect x="'+(l-1)+'" y="'+(t-2)+'" width="'+(r-l+2)+'" height="'+(b-t+4)+'"/></clipPath></defs>'
 for (let x of xt.filter((v,i)=>w>=480||xt.length<=6||i%2===0||i===xt.length-1))s+=ln(X(x),b,X(x),t,'#e2e8eb')+lab(X(x),b+18,fmt(x),G)
 for (let y of yt)s+=ln(l,Y(y),r,Y(y),'#e2e8eb')+lab(l-9,Y(y)+4,fmt(y),G,'end')
 s+=ln(l,t-4,l,b,G,1.3)+ln(l,b,r+5,b,G,1.3)+lab(l,18,yname,K,'start','axis')+lab((l+r)/2,h-5,xname,K,'middle','axis')
 let lg='', dots=''
 s+='<g clip-path="url(#'+id+')">'
 for(let [name,c,fn,dash='',sw=2.55] of lines){
 const arr=typeof fn==='number'?[[fn,yt[0]],[fn,yt.at(-1)]]:typeof fn==='function'?seq(xt[0],xt.at(-1)).map(x=>[x,fn(x)]):fn
 const d=arr.map(([x,y],i)=>(i?'L':'M')+X(x).toFixed(2)+','+Y(y).toFixed(2)).join('')
 s+='<path d="'+d+'" fill="none" stroke="'+c+'" stroke-width="'+sw+'" stroke-dasharray="'+dash+'" stroke-linejoin="round"/>'
 if(name)lg+='<span style="color:'+c+'"><i style="border-top-style:'+(dash?(Number(dash.split(' ')[0])<5?'dotted':'dashed'):'solid')+'"></i>'+name+'</span>'
 }
 for(let [x,y,n,c=K,dx=10,dy=-10,guide=false] of points){
 const u=X(x),v=Y(y);if(u>r-20)dx=-11;if(v<t+20)dy=20
 if(guide)s+=ln(u,b,u,v,c,1.1,'3 4')+ln(l,v,u,v,c,1.1,'3 4')
 dots+='<circle cx="'+u+'" cy="'+v+'" r="6" fill="'+c+'" stroke="white" stroke-width="1.6"/>'+ (n?lab(u+dx,v+dy,n,c,dx<0?'end':'start','point'):'')
 }
 return '<div class="plot">'+s+'</g>'+dots+'</svg><div class="lg">'+lg+'</div></div>'
}
const small=(x,y,u,v,l,p)=>chart(x,y,u,v,l,p,{small:true}),pair=(a,b)=>'<div class="pair">'+a+b+'</div>'
const labdata=[
[[['自主需求 D',-60,60,5],['成本冲击 ρ（百分点）',-1,2,.5],['通胀预期（%）',1,4,.5],['潜在产出',960,1040,10]],
{'初始':[0,0,2,1000],'需求增加':[40,0,2,1000],'成本上升':[0,2,2,1000],'稳产出':[40,2,2,1000],'稳通胀':[-40,2,2,1000],'成本消退':[0,0,3,1000],'产能下降':[-40,0,2,960]},39],
[[['政府购买 G',160,240,10],['MP 截距',0,1.5,.25],['通胀（%）',1,4,.5]],{'初始':[200,1,2],'增购':[240,1,2],'宽松':[200,0,2],'宽松后通胀升高':[200,0,4]},36],
[[['储蓄率（%）',20,70,5],['折旧率（%）',6,12,1],['劳动增长率（%）',2,6,1]],{'初始':[40,8,2],'提高储蓄率':[60,8,2]},32],
[[['技术增长率（%）',.5,3,.25],['储蓄率（%）',25,60,5]],{'原路径':[1,40],'研发效率提高':[2.5,40],'储蓄率提高':[1,60]},34],
[[['工作分离率（%）',1,4,.5],['找工作成功率（%）',15,50,1]],{'初始':[2,38],'求职变难':[2,18]},10],
[[['本国存款利率（%）',4,16,.5],['外国存款利率（%）',2,8,.5],['预期报价（美元/欧元）',1.1,1.23,.005]],{'课件例题':[10,5,1.165],'本国加息':[14,5,1.165],'外国加息':[10,8,1.165]},25]]
function update(save=true){
 let [a,b,c,d]=labdata[mode][0].map((_,i)=>{const v=+$('x'+i).value;$('v'+i).textContent=fmt(v);return v})
 let plot,res,msg
 if(mode===0){
 const x=(1000+a-d-20*(c+b-2))/(d/100+10),y=d*(1+x/100),p=c+.5*x+b
 plot=chart('实际产出 Y','通胀率 π（%）',$('plots').clientWidth<540?[900,950,1000,1050,1100]:seq(900,1100,10),[-3,-2,-1,0,1,2,3,4,5,6,7,8],[['总需求 AD',T,y=>2+(1000+a-y)/20],['短期总供给 SRAS',R,y=>c+b+50*(y-d)/d],['长期总供给 LRAS',K,d,'5 5',1.9] ],[[y,p,'E',K,8,-17,true]])
 res='产出 '+fmt(y)+'　通胀 '+fmt(p)+'%　产出缺口 '+fmt(x)+'%'
 msg=(Math.abs(x)<1e-7?'产出恰等于潜在产出。':x>0?'交点在 LRAS 右边，需求超过可持续产能。':'交点在 LRAS 左边，产出低于潜在水平。')+'若下一期成本扰动为零，需求与产能不变，按适应性预期把下期预期通胀改成 '+fmt(p)+'%，可算出下一期通胀约 '+fmt(p+.5*(1000+a-d-20*(p-2))/(d/100+10))+'%。'
 }else if(mode===1){
 const r=b+.5*c,y=1350+2.5*(a-200)-125*r
 plot=pair(small('产出 Y','实际利率 r（%）',[800,1000,1200,1400,1600],[0,1,2,3,4],[['IS',T,q=>(1350+2.5*(a-200)-q)/125],['给定利率',G,q=>r,'6 4']],[[y,r,'A',K,8,-10,true]]),small('通胀率 π（%）','实际利率 r（%）',[0,1,2,3,4,5],[0,1,2,3,4],[['MP',R,p=>b+.5*p]],[[c,r,'A',K,9,17,true]]))
 res='利率 '+fmt(r)+'%　产出 '+fmt(y)+'　相对初始产出变化 '+fmt(y-1100)
 msg='先在 MP 图给定通胀，读实际利率。再到 IS 图沿相同高度读产出。增购移动 IS，改变政策截距移动 MP，单独改变通胀只会让状态点沿原线移动。'
 }else if(mode===2){
 const k=(a/(b+c))**2,y=Math.sqrt(k),m=Math.ceil(k*1.4/5)*5,t=Math.ceil((b+c)*m/100*1.1*2)/2
 plot=chart('人均资本 k','人均投资',seq(0,m,5),seq(0,t,4),[['投资',T,q=>a/100*Math.sqrt(q)],['保本线',R,q=>(b+c)*q/100]],[[k,a*y/100,'E',K,10,-10,true]])
 res='稳态资本 '+fmt(k)+'　稳态产出 '+fmt(y)+'　总产出长期增速 '+fmt(c)+'%'
 msg='固定 A = 1、α = 0.5。提高储蓄率抬高投资线，提高折旧率或劳动力增速会使保本线变陡。坐标范围会根据新稳态调整，比较时以读数为准。'
 }else if(mode===3){
 const gy=2*a/100,ratio=b/40*.10/(.08+gy),old=t=>.02*t,act=t=>t<0?old(t):gy*t+Math.log(ratio+(1-ratio)*Math.exp(-.5*(gy+.08)*t))
 plot=chart('时间 t','ln y',[-10,0,10,20,30,40,50,60],[-1,0,1,2,3,4],[['旧路径',K,old,'7 4'],['新趋势',B,seq(0,60).map(t=>[t,gy*t+Math.log(ratio)]),'4 4'],['实际过渡',R,act]],[[0,0,'A',K,-10,-10]])
 res='原长期增速 2%　新长期增速 '+fmt(2*a)+'%'
 msg='固定资本份额 0.5、折旧率 8%。蓝线是长期趋势的外推。只动储蓄率时观察蓝线与旧路径的斜率，再改变技术增长率比较。'
 }else if(mode===4){
 const u=100*a/(a+b)
 plot=chart('失业率 U（%）','每期流量占劳动力比例（%）',[0,4,8,12,16,20,24],[0,1,2,3,4,5],[['流入',R,q=>a*(1-q/100)],['流出',T,q=>b*q/100]],[[u,u*b/100,'E',K,9,-9,true]])
 res='稳态失业率 '+fmt(u)+'%　流入与流出各占劳动力 '+fmt(u*b/100)+'%'
 msg='流出线越陡，说明同一失业人数下会有更多人找到工作。交点左边流入大于流出，失业率上升。右边的方向相反。'
 }else{
 const spot=i=>(1+b/100)*c/(1+i/100),s=spot(a)
 plot=chart('预期美元收益率（%）','直接标价 S（美元/欧元）',[0,4,8,12,16,20],[.9,1,1.1,1.2,1.3,1.4],[['欧元存款',T,spot],['本国利率',R,a]],[[a,s,'E',K,12,-9,true]])
 res='均衡 S = '+fmt(s)+' 美元/欧元　逆报价 E = '+fmt(1/s)+' 欧元/美元'
 msg='给定未来汇率预期与外国利率，单独提高美国利率会降低当前 S，也就是美元升值。等预期收益来自无额外风险溢价的 UIP 基准。'
 }
 $('plots').innerHTML=plot;report(res,[a,b,c,d].filter(v=>v!==undefined),save);$('reading').textContent=msg
}
