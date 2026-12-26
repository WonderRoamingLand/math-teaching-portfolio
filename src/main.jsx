import React, {useEffect, useRef, useState} from 'react'
import {createRoot} from 'react-dom/client'
import './01-style.css'

const projects=[
 {key:'video',name:'教学视频',url:'01-video.html',ink:'#254cff',paper:'#ebf0ff',icon:'M3 5h18v14H3z M10 9l5 3-5 3z'},
 {key:'interactive',name:'交互学',url:'02-interactive.html',ink:'#be420b',paper:'#fff1e8',icon:'M4 4v16h16 M7 14l4-5 4 3 5-8 M16 4h4v4'},
 {key:'planner',name:'学习规划智能体',url:'03-planner.html',ink:'#006857',paper:'#e4f6ef',icon:'M4 5h16v16H4z M8 3v4 M16 3v4 M4 10h16 M9 15l2 2 4-4'},
 {key:'papers',name:'自动组卷',url:'05-papers.html',ink:'#007486',paper:'#def4fa',icon:'M5 3h14v18H5z M8 8h8 M8 12h8 M8 16h5'},
 {key:'analysis',name:'添加智能解析',url:'06-analysis.html',ink:'#354fbd',paper:'#e6edff',icon:'M3 3h6v6H3zM15 15h6v6h-6zM9 6h9v5m-3-3 3 3 3-3M15 18H6v-5m-3 3 3-3 3 3'},
 {key:'bank',name:'试题库',url:'04-bank.html',ink:'#5244cc',paper:'#efedff',icon:'M3 4h7l2 2 2-2h7v15h-7l-2 2-2-2H3z M12 6v15 M6 9h3 M15 9h3 M6 13h3 M15 13h3'}
]
function current(){return projects.find(p=>p.key===(location.hash==='#automation'?'papers':location.hash.slice(1)))||projects[0]}
function Icon({path}){return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true"><path d={path}/></svg>}
function anchor(event){
 const doc=event.currentTarget.contentDocument
 if(!doc)return
 doc.addEventListener('click',e=>{
   if(e.target.closest('[data-open-bank]')){
     e.preventDefault()
     window.location.hash='bank'
     return
   }
   const a=e.target.closest('a[href^="#"]')
   if(!a||e.defaultPrevented||e.ctrlKey||e.metaKey)return
   const section=doc.getElementById(decodeURIComponent(a.hash.slice(1)))
   if(section){e.preventDefault();section.scrollIntoView({block:'start'})}
 })
}
function App(){
 const [active,setActive]=useState(current)
 const [visited,setVisited]=useState(()=>new Set([current().key]))
 const frames=useRef({})
 function select(p){
   Object.values(frames.current).forEach(el=>{
     try{el?.contentDocument?.querySelector('#reviewDialog[open]')?.close();el?.contentDocument?.querySelectorAll('video,audio').forEach(a=>a.pause())}catch{}
   })
   setVisited(old=>new Set([...old,p.key]))
   setActive(p)
   document.title=p.name+' · 高中数学教研实践'
 }
 useEffect(()=>{
   const change=()=>select(current())
   change()
   window.addEventListener('hashchange',change)
   return ()=>window.removeEventListener('hashchange',change)
 },[])
 return <main>
  <nav aria-label="切换教研项目">
   <strong><Icon path="M2 8l10-5 10 5-10 5z M2 12l10 5 10-5 M2 16l10 5 10-5"/>高中数学教研实践</strong>
   <div>{projects.map(p=><a key={p.key} href={'#'+p.key} style={{'--ink':p.ink,'--paper':p.paper}} aria-current={p===active?'page':undefined}><Icon path={p.icon}/>{p.name}</a>)}</div>
  </nav>
  {projects.filter(p=>visited.has(p.key)).map(p=><iframe ref={el=>{frames.current[p.key]=el}} key={p.key} title={p.name} src={window.embeddedPages?undefined:'./'+p.url} srcDoc={window.embeddedPages?.[p.url]} onLoad={anchor} allowFullScreen hidden={active!==p}/>)}
 </main>
}
createRoot(document.getElementById('root')).render(<App/>)
