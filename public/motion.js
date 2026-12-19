// Illustrative planar arm. Each pose tracks the rim center, cup angle and jaw gap.
// Times in seconds. The arm approaches each opening along the cup axis.
const poses = [
  [0,237,259,0,14], [.45,237,259,0,14],
  [1.3,237,344,0,14], [1.55,237,344,0,5],
  [2.45,237,210,0,5], [3.5,100,210,0,5],
  [4.35,100,330,0,5], [4.6,100,330,0,14],
  [5.15,100,262,0,14], [6.15,232,275,-82,14],
  [6.85,270,380,-82,14], [7.35,327,388,-82,14],
  [7.6,327,388,-82,5], [8.45,327,255,-82,5],
  [9.35,358,255,0,5], [10,358,344,0,5], [10.2,358,344,0,14],
  [10.55,358,269,0,14], [11,237,230,0,14], [11.45,237,230,0,14], [12,358,259,0,14],
  [12.6,358,344,0,14], [12.85,358,344,0,5], [13.6,358,205,0,5],
  [14.95,100,205,0,5], [15.8,100,316,0,5], [16,100,316,0,14],
  [16.6,100,235,0,14], [17.35,237,259,0,14], [18,237,259,0,14]
]
const byId = id => document.getElementById(id)
const transform = (id,value) => byId(id).setAttribute('transform',value)
const ease = s => s*s*(3-2*s)
function poseAt(t) {
  const index = poses.findIndex(row => row[0] >= t)
  if (index <= 0) return poses[0].slice(1)
  const a = poses[index-1], b = poses[index]
  const u = ease((t-a[0])/(b[0]-a[0]))
  return a.slice(1).map((v,i) => v+(b[i+1]-v)*u)
}

function draw(t) {
  const [x,y,angle,gap] = poseAt(t)
  const rad = angle*Math.PI/180
  const wx = x + 34*Math.cos(rad) + 92*Math.sin(rad)
  const wy = y + 34*Math.sin(rad) - 92*Math.cos(rad)
  // Intersect two circles at the elbow, keeping both links rigid.
  const dx = wx-535, dy = wy-338, d = Math.hypot(dx,dy)
  const along = (266**2-233**2+d*d)/(2*d)
  const height = Math.sqrt(Math.max(0,266**2-along**2))
  const ex = 535+(along*dx-height*dy)/d
  const ey = 338+(along*dy+height*dx)/d
  const path = `M535 338L${ex} ${ey}L${wx} ${wy}`
  for (const id of ['arm-edge','arm-body','arm-face']) byId(id).setAttribute('d',path)
  transform('elbow',`translate(${ex} ${ey})`)
  const wrist = `translate(${wx} ${wy}) rotate(${angle})`
  transform('tool',wrist)
  transform('inside',`translate(${14-gap} 0)`)
  transform('outside',wrist+` translate(${gap-14} 0)`)

  const reset = t>=17.6
  const opacity = ease(Math.min(1,Math.abs(t-17.6)/.38))
  byId('middle-lip').style.opacity = t > 4.35 && !reset ? opacity : 0
  function cup(id,pick,drop) {
    const [cx,cy,rotation] = poseAt(id==="fallen" && t>=10 && t<=12.85 ? 10 : reset ? pick : Math.max(pick,Math.min(drop,t)))
    transform(id,`translate(${cx} ${cy}) rotate(${rotation})`)
    byId(id).style.opacity = opacity
    byId(id+'-shadow').style.opacity = opacity*(reset ? 1 : Math.max(0,Math.min(1,1-(t-pick)*2)))
  }
  cup('standing',1.55,4.35)
  cup('fallen',7.6,15.8)
}
const motionButton = document.querySelector('.motion')
let paused = matchMedia('(prefers-reduced-motion: reduce)').matches
let elapsed = 0, previous, frame
function animate(now) {
  if (previous !== undefined) elapsed = (elapsed + (now-previous)/1000)%18
  previous = now
  draw(elapsed)
  frame = requestAnimationFrame(animate)
}
function syncMotion() {
  cancelAnimationFrame(frame)
  previous = undefined
  motionButton.setAttribute('aria-label',paused?'Play animation':'Pause animation')
  motionButton.querySelector('path').setAttribute('d',paused?'M4 2L14 8L4 14Z':'M4 2h3v12H4zM9 2h3v12H9z')
  if (!paused && !document.hidden) frame = requestAnimationFrame(animate)
}
motionButton.onclick = () => { paused = !paused; syncMotion() }
document.addEventListener('visibilitychange',syncMotion)
draw(0)
syncMotion()
