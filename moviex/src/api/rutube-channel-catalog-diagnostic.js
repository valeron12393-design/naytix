const TOKEN="mvxchannels_20261226_4d8a71c93f20";
const BASE="https://rutube.ru";
const H={"user-agent":"Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131.0.0.0 Safari/537.36","accept":"application/json, text/plain, */*","accept-language":"ru-RU,ru;q=0.9,en;q=0.8","referer":"https://rutube.ru/"};
async function get(url){const r=await fetch(url,{headers:H,signal:AbortSignal.timeout(18000)});const t=await r.text();let data;try{data=JSON.parse(t)}catch{data={raw:t.slice(0,250)}};return{status:r.status,data};}
function results(d){return Array.isArray(d?.results)?d.results:Array.isArray(d?.data?.results)?d.data.results:[];}
function vid(v){return String(v.id||v.video_id||v.uuid||v.video?.id||"");}
function row(v){return{id:vid(v),title:v.title||v.video?.title||"",duration:v.duration||v.video?.duration||null,author:v.author?.name||v.author_name||v.user?.name||v.channel?.name||"",authorId:v.author?.id||v.author_id||v.user?.id||v.channel?.id||null,age:v.age_limit??null};}
module.exports=async function(req,res){
 if(req.query?.token!==TOKEN)return res.status(404).json({ok:false});
 const target="590aa134f466dc1371c8cb5473c05af7";
 const out={ok:true,checkedAt:new Date().toISOString(),targetId:target,channels:{}};
 try{
  for(const id of ["32181632","32869212"]){
   let url=BASE+"/api/video/person/"+id+"/?page=1",page=0,found=null,matching=[],seen=new Set(),total=null,status=200;
   while(url&&page<100){
    page++;
    const r=await get(url);status=r.status;
    if(status!==200)break;
    const d=r.data,rows=results(d);
    if(total===null)total=d?.count??d?.data?.count??d?.total??null;
    for(const v of rows){const x=row(v);if(x.id===target)found={...x,page};if(/мужчина по вызову|муж по вызову/i.test(x.title))matching.push({...x,page});}
    const next=d?.next||d?.data?.next;
    const nextUrl=next?(String(next).startsWith("http")?next:BASE+next):"";
    if(!nextUrl||seen.has(nextUrl))url="";else{seen.add(nextUrl);url=nextUrl;}
   }
   out.channels[id]={status,pagesChecked:page,total,foundTarget:!!found,found,matching:matching.slice(0,30),complete:!url,remainingNext:url||null};
  }
  return res.status(200).json(out);
 }catch(e){return res.status(502).json({ok:false,error:String(e?.message||e),partial:out});}
};