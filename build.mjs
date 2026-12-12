import {readFileSync, writeFileSync, cpSync, mkdirSync, existsSync, rmSync} from 'node:fs'
import assert from 'node:assert/strict'

const read = path => readFileSync(path, 'utf8')
const data = name => JSON.parse(read('content/' + name + '.json'))
const escape = value => value.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const fields = Object.assign({}, ...['overview','design','implementation','results','team'].map(data))
const trials = data('trials')
const videos = data('videos')
for (const url of videos) assert.equal(new URL(url).protocol, 'https:')
for (const row of trials) {
  assert(Number.isInteger(row.successful) && Number.isInteger(row.attempts))
  assert(row.successful >= 0 && row.successful <= row.attempts && row.attempts > 0)
  assert(/^[\w.-]+$/.test(row.photo) && existsSync('public/' + row.photo))
}
const wins = trials.reduce((sum,t) => sum + t.successful,0)
const runs = trials.reduce((sum,t) => sum + t.attempts,0)
assert(runs > 0)
const pct = t => Math.round(t.successful / t.attempts * 100)
const nav = ['Overview','Design','Implementation','Results','Team']
const tabs = [
  ['Architecture','nodes.jpg',['Architecture']],
  ['Perception','pca.jpg',['Perception','Orientation']],
  ['Grasp geometry','grasp.jpg',['Grasp','Scoring']]
]
const p = (...keys) => keys.map(k => {
  assert.equal(typeof fields[k],'string','Missing field ' + k)
  return fields[k] ? '<p>' + escape(fields[k]) + '</p>' : ''
}).join('\n')
const blocks = {
  nav: nav.map(k => '<a href="#'+k+'">'+k+'</a>').join('\n'),
  animation: read('src/arm.html'),
  team: fields.Members.map(({name,photo,bio}) => {
    const initials = name.split(/\s+/).map(part => part[0]).join('')
    if (photo) assert(/^[\w.-]+$/.test(photo) && existsSync('public/'+photo), 'Check photo for '+name)
    const portrait = photo
      ? '<img loading="lazy" alt="" src="'+escape(photo)+'">'
      : '<div class="initials" aria-label="Profile photo placeholder">'+escape(initials)+'</div>'
    return '<article>'+portrait+'<h3>'+escape(name)+'</h3><p>'+
      escape(bio || 'Add a short bio and project role.')+'</p></article>'
  }).join('\n'),
  cta: videos.length ? read('public/Play.svg')+'View demos' : read('public/Images.svg')+'View trials',
  tabs: tabs.map(([title],i) => '<button aria-controls="design-'+i+'">'+title+'</button>').join('\n'),
  panels: tabs.map(([title,image,keys],i) =>
    '<div class="grid" id="design-'+i+'"><div>'+p(...keys)+'</div>'+
    '<button class="diagram"><img src="'+image+'" alt="'+title+' diagram">'+read('public/Expand.svg')+'</button></div>'
  ).join('\n'),
  photos: trials.map(t => '<button><img loading="lazy" src="'+t.photo+'" alt="Enlarge trial photo">'+escape(t.configuration)+'</button>').join('\n'),
  demos: videos.map((url,i) => '<a class="btn red" target="_blank" rel="noreferrer" href="'+escape(url)+'">'+read('public/Play.svg')+'Watch demo '+(i+1)+'</a>').join('\n'),
  headline: wins+' of '+runs+' successful runs',
  rows: trials.map(t =>
    '<div class="row"><strong>'+escape(t.configuration)+'</strong>'+
    '<div class="track"><div style="width:'+pct(t)+'%"></div></div>'+
    '<strong>'+t.successful+'/'+t.attempts+' · '+pct(t)+'%</strong><div>'+escape(t.failure)+'</div></div>'
  ).join('\n'),
  challenges: ['Detection','Reorientation','Collisions','Future'].map((k,i) =>
    '<details'+(i===0?' open':'')+'><summary>'+(k==='Future'?'Next steps':k)+'</summary>'+p(k)+'</details>'
  ).join('\n')
}
const html = read('src/template.html').replace(/{{([\w ,]+)}}/g, (_,key) => {
  if (key.startsWith('icon ')) return read('public/'+key.slice(5)+'.svg')
  if (key.startsWith('p ')) return p(...key.slice(2).split(','))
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
writeFileSync('dist/index.html',html)
console.log('Built dist/index.html with '+runs+' runs and '+videos.length+' videos.')
