const select = s => document.querySelector(s)
select('.filters').hidden = false
for (const button of document.querySelectorAll('[data-filter]')) {
  button.setAttribute('aria-pressed',button.dataset.filter==='all')
  button.onclick = () => {
    for (const b of button.parentNode.children) b.setAttribute('aria-pressed',b===button)
    for (const card of document.querySelectorAll('article')) {
      card.hidden = button.dataset.filter !== 'all' && !card.dataset.type.split(' ').includes(button.dataset.filter)
    }
  }
}
const copy = select('#copy')
copy.hidden = !navigator.clipboard
copy.onclick = async () => {
  try {
    await navigator.clipboard.writeText('jpedro.nsk@gmail.com')
    copy.textContent = 'Copiado!'
  } catch {copy.textContent = 'Selecione o e-mail acima'}
  setTimeout(()=>copy.textContent='Copiar e-mail',2400)
}

// Sample tubes around three parametric curves in 3D.
const canvas = select('canvas'), ctx = canvas.getContext('2d')
const {sin,cos,PI,hypot} = Math
const forms = [[2,3,'Nó de trevo'],[3,5,'Nó de cinco voltas'],[1,4,'Órbita']]
let shape = 0, points = [], angle = 0, frame, last = 0
let paused = matchMedia('(prefers-reduced-motion: reduce)').matches, visible = true
function curve(t,p,q) {
  const r = 128 + 49*cos(q*t)
  return [r*cos(p*t),r*sin(p*t),-68*sin(q*t)]
}
function build(){
  points=[]
  const [p,q,name] = forms[shape]
  select('#shape').setAttribute('aria-label','Forma '+name+'. Trocar forma')
  for(let j=0;j<328;j++){
    const t = 2*PI*j/328
    const [x,y,z] = curve(t,p,q)
    let [a,b,c] = curve(t+.001,p,q)
    a-=x;b-=y;c-=z
    const length=hypot(a,b,c), h=hypot(a,b)
    for(let k=0;k<44;k++){
      const v=2*PI*k/44
      const m=38*cos(v)/h, n=38*sin(v)/length
      points.push([x-b*m-a*c*n/h,y+a*m-b*c*n/h,z+h*n,k%11===0])
    }
  }
}
const colors=Array.from({length:64},(_,i)=>'rgb('+Math.round(57+2.35*i)+','+Math.round(248-2*i)+',255)')
function draw(){
  const scale=Math.min(devicePixelRatio,2)*canvas.clientWidth/600
  if(!scale)return
  if(canvas.width!==Math.round(600*scale)){
    canvas.width=Math.round(600*scale);canvas.height=Math.round(520*scale)
  }
  ctx.setTransform(scale,0,0,scale,canvas.width/2,canvas.height/2)
  ctx.clearRect(-301,-261,602,522)
  const tilt=.43+.27*sin(angle),s=sin(tilt),c=cos(tilt),u=sin(angle),v=cos(angle)
  ctx.globalCompositeOperation='lighter'
  for(const [x,y,z,lit] of points){
    const X=x*v-y*u,Y=x*u+y*v,Z=Y*s+z*c
    const size=(lit?2.4:1.65)*(1+Z/390)
    ctx.globalAlpha=Math.max(.09,.54+Z/330)
    ctx.fillStyle=colors[Math.max(0,Math.min(63,Math.floor(32+X*.14+z*.04)))]
    ctx.fillRect(X*1.1,(Y*c-z*s)*1.1,size,size)
  }
}
function tick(now){
  if(now-last>=32){
    angle+=Math.min(now-last,60)*.00023
    last=now
    draw()
  }
  frame=requestAnimationFrame(tick)
}
function sync(){
  cancelAnimationFrame(frame)
  const motion=select('#motion')
  motion.textContent=paused?'▶':'Ⅱ'
  motion.setAttribute('aria-label',paused?'Animar':'Pausar animação')
  draw()
  if(!paused && visible)frame=requestAnimationFrame(tick)
}
select('figcaption').hidden=false
select('#shape').onclick=()=>{shape=(shape+1)%forms.length;build();draw()}
select('#motion').onclick=()=>{paused=!paused;sync()}
build()
sync()
new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()}).observe(canvas)
addEventListener('resize',draw)
