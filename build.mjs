import {createHash} from 'node:crypto'
import {readFileSync, writeFileSync, cpSync, mkdirSync, existsSync, rmSync} from 'node:fs'
import assert from 'node:assert/strict'

const read = path => readFileSync(path, 'utf8')
const data = name => JSON.parse(read('content/' + name + '.json'))
const escape = value => value.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const o=data('overview'), d=data('design'), i=data('implementation'), r=data('results')
const team=data('team'), resources=data('resources'), trials=data('trials'), videos=data('videos')
const nav=['Overview','Demos','Design','Implementation','Results','Team','Resources']
const icon = name => read('public/'+name+'.svg')
const safe = url => {
  assert.equal(new URL(url).protocol,'https:')
  return escape(url)
}
const link = (label,url) => '<a target="_blank" rel="noopener" href="'+safe(url)+'">'+escape(label)+'</a>'
const p = text => '<p>'+escape(text).replace(/\b(camera_tf|cup_perception|stack_task|CupArray|compute_ik|compute_cartesian_path|base_link|z_offset)\b/g,'<code>$1</code>')+'</p>'
const list = (items,tag='ul') => '<'+tag+'>'+items.map(item=>'<li>'+escape(item)+'</li>').join('')+'</'+tag+'>'
const notes = items => items.map(([label,text])=>'<div class="note"><h4>'+escape(label)+'</h4>'+p(text)+'</div>').join('')
const fold = items => items.map(([title,text])=>'<details><summary>'+escape(title)+'</summary>'+p(text)+'</details>').join('')
function figure(n) {
  const caption=escape(n===8 ? team.caption : resources.figures[n-1])
  const path=n===8?'team.jpg':n+'.png'
  return '<figure><button class="diagram" aria-label="Enlarge '+caption+'"><img loading="lazy" src="figures/'+path+'" alt="'+caption+'">'+icon('Expand')+'</button><figcaption>'+caption+'</figcaption></figure>'
}
function table(head,rows) {
  const row=(cells,tag)=>'<tr>'+cells.map(cell=>'<'+tag+'>'+escape(cell)+'</'+tag+'>').join('')+'</tr>'
  return '<table><thead>'+row(head,'th')+'</thead><tbody>'+rows.map(c=>row(c,'td')).join('')+'</tbody></table>'
}
function player(title,image,url,external,provider) {
  return '<div class="player"><button class="play" data-url="'+safe(url)+'" aria-label="Play '+escape(title)+'"><img src="'+escape(image)+'" alt="" loading="lazy"><b>'+icon('Play')+'</b></button></div>'+
    '<div class="backup">'+link('Open in '+provider,external)+'</div>'
}
const wins=trials.reduce((n,t)=>n+t.successful,0), runs=trials.reduce((n,t)=>n+t.attempts,0)
const blocks={
  nav:nav.map(k=>'<a href="#'+k+'">'+k+'</a>').join(''),
  animation:read('src/arm.html'), Summary:p(o.Summary), authors:team.Members.map(m=>escape(m.name)).join(' · '),
  demos:videos.map(({title,id,summary},idx)=>{
    assert(/^[\w-]{11}$/.test(id))
    const video=player(title,'figures/demo'+(idx+1)+'.jpg','https://www.youtube.com/embed/'+id+'?autoplay=1&playsinline=1&rel=0','https://youtu.be/'+id,'YouTube')
    return '<article class="demo"><div>'+video+'</div><div><small>PTP/LIN · 4× speed</small><h3>'+escape(title)+'</h3>'+p(summary)+'</div></article>'
  }).join(''),
  problem:p(o.problem),goal:p(o.goal),challenge:p(o.challenge),applications:p(o.applications),
  criteria:notes(d.criteria),targets:table(['Cup pose','Baseline','Stretch'],d.targets),
  chosen:p(d.chosen),tradeoffs:notes(d.tradeoffs),impact:notes(d.impact),
  hardware:p(i.hardware),software:p(i.software),map:p(i.map),perception:notes(i.perception),
  grasp:p(i.grasp),logic:notes(i.logic),steps:list(i.sequence,'ol'),motion:notes(i.motion),
  poses:table(['Step','Pose','Motion'],i.poses),outcome:p(r.demos),
  headline:wins+' of '+runs+' successful runs',
  trials:trials.map(t=>{
    assert(Number.isInteger(t.successful)&&Number.isInteger(t.attempts)&&t.attempts>0&&t.successful>=0&&t.successful<=t.attempts)
    const pct=Math.round(t.successful/t.attempts*100)
    const clip=player(t.configuration,t.photo,t.video,t.video.replace('/preview','/view'),'Drive')
    return '<article><h4>'+escape(t.configuration)+'</h4>'+clip+'<strong>'+t.successful+' of '+t.attempts+' runs · '+pct+'%</strong><div class="track"><div style="width:'+pct+'%"></div></div>'+p(t.failure)+'</article>'
  }).join(''),
  assessment:notes(r.criteria),challenges:fold(r.challenges),limits:list(r.limits),future:list(r.future),
  members:team.Members.slice().sort((a,b)=>a.photoPosition-b.photoPosition).map(({name,degree,bio,photo})=>{
    const initials=name.split(/\s+/).map(w=>w[0]).join('')
    const avatar=photo?'<img src="'+escape(photo)+'" alt="">':escape(initials)
    return '<article><div class="member"><div class="avatar">'+avatar+'</div><div><h4>'+escape(name)+'</h4>'+escape(degree)+'</div></div>'+(bio?p(bio):'')+'</article>'
  }).join(''),
  links:resources.links.map(([title,url])=>link(title,url)).join(''),
  files:resources.files.map(([path,info])=>'<div>'+link(path,resources.links[0][1]+'/blob/main/'+path)+p(info)+'</div>').join('')
}
const html = read('src/template.html').replace(/{{([\w ,]+)}}/g, (_,key) => {
  if (key.startsWith('icon ')) return read('public/'+key.slice(5)+'.svg')
  if (key.startsWith('fig ')) return figure(Number(key.slice(4)))
  assert(Object.hasOwn(blocks,key), 'Unknown block '+key)
  return blocks[key]
})
for (const [,url] of html.matchAll(/(?:src|href)="([^"]+)"/g)) {
  if (url.startsWith('#')) assert(html.includes('id="'+url.slice(1)+'"'), url)
  else if (!url.startsWith('https://')) assert(existsSync('public/'+url)||existsSync('src/'+url),url)
}
rmSync('dist',{recursive:true,force:true})
mkdirSync('dist')
cpSync('public','dist',{recursive:true})
for (const file of ['site.js','style.css']) cpSync('src/'+file,'dist/'+file)
cpSync('LUCIDE-LICENSE','dist/LUCIDE-LICENSE.txt')
const cssVersion = createHash('sha256').update(read('src/style.css')).digest('hex').slice(0,12)
writeFileSync('dist/index.html',html.replace('href="style.css"','href="style.css?v='+cssVersion+'"'))
console.log('Built dist/index.html with '+runs+' runs and '+videos.length+' videos.')
