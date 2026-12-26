from pathlib import Path
import json,re,sys,subprocess,base64,shutil
src=Path(__file__).resolve().parent
subprocess.run([shutil.which("npm") or "npm.cmd","run","build"],cwd=src,check=True)
dist=src/"dist"
out=Path(sys.argv[1]) if len(sys.argv)>1 else src/"01-高中数学教研作品集.html"
media=[]
def uri(m):
 f=dist/m[1]
 if f.suffix==".webm":
  media.append(f)
  return "__LOCAL_LESSON__"
 typ={".html":"application/octet-stream",".webm":"video/webm",".mp3":"audio/mpeg",".png":"image/png",".jpg":"image/jpeg"}[f.suffix]
 return "data:"+typ+";base64,"+base64.b64encode(f.read_bytes()).decode()
pages={}
for p in sorted(dist.glob("0*-*.html")):
 pages[p.name]=re.sub(r"\./(01-media/[\w.-]+)",uri,p.read_text(encoding="utf8"))
assert len(pages)==6 and all("01-media/" not in page for page in pages.values())
css=next((dist/"assets").glob("*.css")).read_text(encoding="utf8")
js=next((dist/"assets").glob("*.js")).read_text(encoding="utf8")
code=json.dumps(pages,ensure_ascii=False).replace("<",r"\u003c")
# 大视频按块解码，避免把整个 base64 字符串复制到前端组件和嵌套页面。
assert len(media)==1 and code.count('__LOCAL_LESSON__')==1
with out.open('w',encoding='utf8') as dest:
 dest.write('<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>高中数学教研实践</title><style>'+css+'</style><body style="margin:0"><div id="root"></div>')
 dest.write("""<script>
const lessonParts=[];
function addPart(text){
  const bytes=Uint8Array.fromBase64?Uint8Array.fromBase64(text):decodePart(text);
  lessonParts.push(bytes);
}
function decodePart(text){
  const bin=atob(text),bytes=new Uint8Array(bin.length);
  for(let i=0;i<bytes.length;i++)bytes[i]=bin.charCodeAt(i);
  return bytes;
}
</script>""")
 with media[0].open('rb') as source:
  while chunk:=source.read(3*1024*1024):
   dest.write('<script>addPart("'+base64.b64encode(chunk).decode()+'");document.currentScript.remove()</script>')
 dest.write('<script>window.embeddedPages='+code+';const pages=window.embeddedPages;pages["01-video.html"]=pages["01-video.html"].replace("__LOCAL_LESSON__",URL.createObjectURL(new Blob(lessonParts,{type:"video/webm"})));lessonParts.length=0;</script><script type="module">'+js.replace('</script',r'<\/script')+'</script></body></html>')
print(out.name,out.stat().st_size)
