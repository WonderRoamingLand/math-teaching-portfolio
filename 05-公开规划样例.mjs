// 根据规划页中的课时数据重新排版，公开版不嵌入带有姓名的原始测试截图。
import fs from 'node:fs'
const file='public/03-planner.html'
let html=fs.readFileSync(file,'utf8')
const person=html.match(/学生姓名[：:]([^，,]+)/)?.[1]
if(person && person!=='学生甲') html=html.replaceAll(person,'学生甲').replaceAll(person.slice(1),'该生')
const data=JSON.parse(html.split('const plan=')[1].split(', files=')[0])
const escape=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
function page(title,sub,items,c='#345bcb'){
 const parts=[]
 let y=142
 const text=(s,x,y,size=22,color='#182d50',w=400)=>parts.push('<text x="'+x+'" y="'+y+'" font-size="'+size+'" fill="'+color+'" font-weight="'+w+'">'+escape(s)+'</text>')
 const rect=(x,Y,w,h,fill)=>parts.push('<rect x="'+x+'" y="'+Y+'" width="'+w+'" height="'+h+'" fill="'+fill+'" rx="14"/>')
 rect(24,22,1072,102,c);text(title,55,86,38,'white',700);text(sub,740,82,23,'white',600)
 for(const [key,value] of items){
  const lines=value.match(/.{1,35}/gu)||['']
  const height=lines.length*35+38
  rect(24,y,1072,height,'#fff');text(key,53,y+46,22,c,700)
  lines.forEach((s,i)=>text(s,252,y+46+35*i))
  y+=height+9
 }
 return 'data:image/svg+xml;base64,'+Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="1120" height="'+(y+15)+'" font-family="Microsoft YaHei, PingFang SC, sans-serif"><rect width="100%" height="100%" fill="#f0f5fc"/>'+parts.join('')+'</svg>').toString('base64')
}
function course(s,check=false){
 const rows=Array.from({length:s.expected_sessions},()=>[])
 for(const ch of s.chapters)for(const l of ch.lessons)for(const part of l.session_parts)
   rows[part.session-1].push([l.lesson_name,part.hours,l.original_duration_upper,l.stage_focus])
 return page(check?'秋季课表核对':s.name+'学习规划',s.meta,[
 ['阶段目标',s.summary],...rows.map((r,i)=>{
  if(Math.abs(r.reduce((t,v)=>t+v[1],0)-2)>1e-6)throw Error('课时不匹配')
  return ['第 '+(i+1)+' 次课',r.map(([name,h,limit,focus])=>check?name+'（原时长 '+limit+'，安排 '+h+' 小时）':name+'（'+h+' 小时）').join('、')+(check?'。'+[...new Set(r.map(v=>v[3]))].join('；'):'')]
 }),['课后检查',s.note]],s.name==='秋季'?'#345bcb':'#007e75')
}
const images=[page('学生概况与目标','高二上学期 · 人教 B 版',[
 ['学情','学生甲，期末成绩 120 / 150 分，刚开始学习空间向量。'],
 ['推荐目标','120 分 → 140 分'],
 ...data.analysis_items.map((v,i)=>[['失分分析','训练安排','课后巩固'][i],v.prefix+v.focus+v.suffix]),
 ['课次配置','秋季 17 次、寒假 15 次，每次 2 小时，共 64 小时。']
]),course(data.stage1),course(data.stage2),course(data.stage1,true)]
let idx=0
html=html.replace(/data:image\/(?:png|svg\+xml);base64,[A-Za-z0-9+/=]+/g,()=>images[idx++]).replaceAll('测试原图','测试结果').replaceAll('核对原图','核对表').replaceAll('原图','规划图')
if(idx!==4)throw Error('unexpected images')
fs.writeFileSync(file,html)
