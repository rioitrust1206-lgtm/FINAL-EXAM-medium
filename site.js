'use strict'
const $=id=>document.getElementById(id)
const labels=['AD–AS','IS 与 MP','索洛模型','罗默模型','失业流量','汇率平价']
const titles=['总需求与总供给','商品市场与货币政策','储蓄率与稳态资本','技术进步与长期增长','自然失业率','未抛补利率平价']
const sources=['第 8–9 课 · 作业四','第 5–6 课 · 作业三','作业一 · 索洛稳态','作业二 · 平衡增长路径','第 7 课 · 劳动力市场','第 10 课 · 外汇市场']
const related=[[14,20,39,40,41,42,43],[5,8,9,36,37,38],[31,32,33],[34,35],[10,11,12],[23,24,25,26,30]]
let mode=0,route='',state=[],terms=[],lastView='',saved=Array(6)
const buildLink=p=>'<a href="#p'+p.num+'">'+p.title+'</a>'
function list(what){
 const course=what==='course'
 $('libtitle').textContent=course?'第 5–10 课知识点':'四次作业详解'
 const q=$('search').value.trim().toLowerCase()
 const data=pages.filter(p=>p.num>2&&p.num<44&&(p.num<31)===course&&(!q||terms[p.num].includes(q)))
 let rows=''
 for (const tag of new Set(data.map(p=>p.tag))){
  const a=data.filter(p=>p.tag===tag)
  rows+='<section><h2>'+tag+'</h2>'+a.map(buildLink).join('')+'</section>'
 }
 $('collection').innerHTML=rows||'<p>没有匹配的条目。试试更短的关键词，或者切换到另一份目录。</p>'
}
function read(n){
 const p=pages[n-1],course=n<31,one=pages.filter(a=>a.tag===p.tag)
 $('origin').textContent=p.src
 $('docpage').href='macro.pdf#page='+n;$('docpage').textContent='PDF 第 '+n+' 页'
 $('group').textContent=p.tag
 $('near').innerHTML=one.map(buildLink).join('')
 $('near').querySelector('[href="#p'+n+'"]').setAttribute('aria-current','page')
 $('lesson').className=n===44?'quiz':''
 $('lesson').innerHTML=p.body.replaceAll('左图','第一幅图').replaceAll('右图','第二幅图')
 for(const graph of $('lesson').querySelectorAll('figure>.plot')){
  const scale=document.createElement('button')
  scale.className='zoom'
  scale.textContent='放大图形'
  scale.onclick=()=>{
   const big=graph.classList.toggle('enlarge')
   scale.textContent=big?'显示全图':'放大图形'
   graph.scrollLeft=big?(graph.scrollWidth-graph.clientWidth)/2:0
  }
  graph.after(scale)
 }
 $('back').textContent=course?'课程目录':'作业目录';$('back').href=course?'#course':'#work'
 const m=n<=9?1:n<=13?4:n<=22?0:n<=30?5:n<=33?2:n<=35?3:n<=38?1:0
 $('experiment').textContent='试一试 · '+labels[m];$('experiment').href='#lab'+m
 $('prev').href='#p'+(n-1);$('prev').textContent='上一篇';$('prev').hidden=n<=3
 $('next').href=n===44?'#work':'#p'+(n+1);$('next').textContent=n===44?'作业目录':'下一篇'
 if(n>=7&&n<=30){
 const part=["6.4", "6.4", "6.4", "7.1", "7.2", "7.3", "7.4", "8.2", "8.4", "8.3", "8.5", "9.1", "9.2", "9.2", "9.3", "9.4", "10.1", "10.3", "10.3", "10.3", "10.1", "10.5", "10.4", "10.5"][n-7]
 $('lesson').insertAdjacentHTML('afterbegin','<a class="jump" style="margin-bottom:14px" href="exercises.html#'+part+'">练习第 '+part+' 节课件习题</a>')
 }
 if(n>=36&&n<=43){
 const h=['3-0-0','3-0-2','3-0-3','4-0-0','4-0-1','4-0-2','4-0-3','4-0-4'][n-36]
 $('lesson').insertAdjacentHTML('afterbegin','<a class="jump" style="margin-bottom:14px" href="#'+h+'">打开本题新版解析与评分点 →</a>')
 }
 if(n===44){
 $('lesson').insertAdjacentHTML('afterbegin','<div class="revlinks exam"><a href="#3-1-0">作业三自测</a><a href="#4-1-0">作业四自测</a></div>')
  const t=$('lesson').querySelector('.tablewrap')
  const s=document.createElement('details');s.innerHTML='<summary>查看四次作业选择题答案</summary>'
  t.before(s);s.append(t)
 }
 return p.title
}
function detail(a,b,c,d){
 if(mode===0)return 'x = [1000 + D − Yᵖ − 20(πᵉ + ρ − 2)] / (Yᵖ/100 + 10)<br>x = [1000 + ('+a+') − '+d+' − 20('+c+' + ('+b+') − 2)] / '+fmt(d/100+10)+'<br>Y = '+d+' × (1 + x/100)<br>π = '+c+' + 0.5x + ('+b+')'
 if(mode===1)return 'r = '+b+' + 0.5 × '+c+'<br>Y = 1350 + 2.5 × ('+a+' − 200) − 125r'
 if(mode===2)return 'k* = [s/(δ + g<sub>L</sub>)]² = ['+a+'/('+b+' + '+c+')]²<br>y* = √k*'
 if(mode===3)return 'g<sub>y</sub> = g<sub>A</sub> / (1 − α) = '+a+'% / (1 − 0.5)<br>储蓄率 '+b+'% 影响水平和转型过程。'
 if(mode===4)return 'Uᴺ = 100s / (s + f)<br>Uᴺ = 100 × '+a+' / ('+a+' + '+b+')'
 return 'S = (1 + i<sub>F</sub>) Sᵉ / (1 + i<sub>D</sub>)<br>S = (1 + '+fmt(b/100)+') × '+c+' / (1 + '+fmt(a/100)+')<br>E = 1/S'
}
function report(res,vs,save){
 state=vs;saved[mode]=vs
 const matches=Object.values(labdata[mode][1]).findIndex(ps=>ps.every((v,i)=>v===vs[i]))
 Array.from($('presets').children).forEach((e,j)=>e.setAttribute('aria-pressed',j===matches))
 const names=[['产出 Y','通胀率 π','产出缺口 x'],['实际利率 r','产出 Y','产出变化 ΔY'],['稳态资本 k*','稳态产出 y*','总产出长期增速'],['原长期增速','新长期增速'],['自然失业率','每期流入与流出比例'],['直接标价 S · 美元/欧元','间接标价 E · 欧元/美元']][mode]
 $('vals').innerHTML=res.split('　').map((s,i)=>'<div><span>'+names[i]+'</span><b>'+s.match(/[−0-9.]+%?/)[0]+'</b></div>').join('')
 $('calc').innerHTML=detail(...vs)
 const cfg=labdata[mode][0]
 vs.forEach((v,i)=>{const [,lo,hi]=cfg[i];$('x'+i).style.setProperty('--v',(v-lo)*100/(hi-lo)+'%')})
 const pointers=[[39,40,41,41,41,42,43],[36,37,38,38],[32,33],[34,34,35],[10,10],[25,25,25]]
 $('go').href='#p'+(pointers[mode][matches]||labdata[mode][2])
 if(save)history.replaceState(null,'','#lab'+mode+'/'+vs.join(','))
}
function preset(v,save=true){v.forEach((a,i)=>{$('x'+i).value=a});update(save)}
function lab(n,x){
 mode=n
 const [fields,scenarios]=labdata[n]
 $('name').textContent=titles[n];$('meta').textContent=sources[n]
 $('presets').replaceChildren(...Object.entries(scenarios).map(([k,v])=>{const b=document.createElement('button');b.textContent=k==='初始'?'初始均衡':k;b.onclick=()=>preset(v);return b}))
 $('modes').innerHTML=labels.map((k,i)=>'<a href="#lab'+i+'" '+(i===n?'aria-current="page"':'')+'>'+k+'</a>').join('')
 document.querySelector('.ctrl').innerHTML=fields.map(([k,min,max,step],i)=>'<label for="x'+i+'">'+k+'<output id="v'+i+'"></output><input id="x'+i+'" type="range" min="'+min+'" max="'+max+'" step="'+step+'"></label>').join('')
 fields.forEach((f,i)=>{$('x'+i).oninput=()=>update()})
 $('reset').onclick=()=>preset(Object.values(scenarios)[0])
 $('related').innerHTML=related[n].map(p=>buildLink(pages[p-1])).join('')
 const valid=x&&x.length===fields.length&&x.every((v,i)=>Number.isFinite(v)&&v>=fields[i][1]&&v<=fields[i][2])
 preset(valid?x:saved[n]||Object.values(scenarios)[0],false)
}
function show(){
 let s=location.hash.slice(1)||'course'
 const no=/^p\d+$/.test(s)?Number(s.slice(1)):0
 const isPage=no>=3&&no<=44
 route=isPage?'reader':s==='course'||s==='work'?s:(no===1||no===2)?'course':'lab'
 for(let section of document.querySelectorAll('#lectures main>section'))section.hidden=section.id!==(route==='course'||route==='work'?'library':route)
 const active=isPage?no===44?'work':no<31?'course':'work':route
 for(let a of document.querySelectorAll('.bar nav a')){if(a.hash==='#'+active)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')}
 let title
 if(isPage)title=read(no)
 else if(route==='lab'){
  let params=s.match(/^lab([0-5])(?:\/([0-9.,-]+))?$/)
  lab(params?Number(params[1]):mode,params?.[2]?.split(',').map(Number))
  title=titles[mode]
 }else{
  if(lastView!==route)$('search').value=''
  lastView=route;list(route);title=$('libtitle').textContent
 }
 document.title=title+' · 中级宏观经济学'
 window.scrollTo(0,0)
}
pages.forEach(p=>{const t=document.createElement('template');t.innerHTML=p.body;terms[p.num]=(p.tag+t.content.textContent).toLowerCase()})
$('search').oninput=()=>list(route)
window.showCourse=show
let width=innerWidth
window.addEventListener('resize',()=>{if(!document.getElementById('lectures').hidden&&width!==innerWidth&&route==='lab')update(false);width=innerWidth})

function openView(){
 const reviewing=/^#[34]-[0-3]-[0-4]/.test(location.hash);
 document.getElementById('lectures').hidden=reviewing;
 document.getElementById('practice').hidden=!reviewing;
 document.getElementById('readerStyle').media=reviewing?'not all':'all';
 document.getElementById('courseStyle').media=reviewing?'not all':'all';
 document.getElementById('practiceStyle').media=reviewing?'all':'not all';
 if(reviewing)window.showPractice();else showCourse();
}
window.addEventListener('hashchange',openView);openView()
