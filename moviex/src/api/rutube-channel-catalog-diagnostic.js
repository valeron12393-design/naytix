const TOKEN="mvxchannels_20261226_4d8a71c93f20";
const BASE="https://rutube.ru";
const H={"user-agent":"Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131.0.0.0 Safari/537.36","accept":"application/json, text/plain, */*","accept-language":"ru-RU,ru;q=0.9,en;q=0.8","referer":"https://rutube.ru/"};
async function get(url){const r=await fetch(url,{headers:H,signal:AbortSignal.timeout(9000)});const t=await r.text();let data;try{data=JSON.parse(t)}catch{data={raw:t.slice(0,200)}};return{status:r.status,data};}
function results(d){return Array.isArray(d?.results)?d.results:Array.isArray(d?.data?.results)?d.data.results:[];}
function row(v){return{id:String(v.id||v.video_id||v.uuid||v.video?.id||""),title:v.title||v.video?.title||"",duration:v.duration||v.video?.duration||null,author:v.author?.name||v.author_name||v.user?.name||v.channel?.name||"",authorId:v.author?.id||v.author_id||v.user?.id||v.channel?.id||null,age:v.age_limit??null};}
module.exports=async function(req,res){
 if(req.query?.token!==TOKEN)return res.status(404).json({ok:false});
 try{
  if(req.query?.video){
   const id=String(req.query.video).replace(/[^a-f0-9]/gi,"");
   const r=await get(BASE+"/api/video/"+id+"/");
   const d=r.data,v=d?.video||d?.data||d;
   return res.status(200).json({ok:true,status:r.status,videoId:id,topKeys:Object.keys(d||{}),video:{id:v?.id||v?.video_id||null,title:v?.title||null,duration:v?.duration||null,age_limit:v?.age_limit??null,author:v?.author||null,author_id:v?.author_id||null,user:v?.user||null,channel:v?.channel||null,description:(v?.description||"").slice(0,700)},rawPreview:JSON.stringify(d).slice(0,5000)});
  }
  const id=String(req.query?.channel||"32181632");
  if(!["32181632","32869212"].includes(id))return res.status(400).json({ok:false,error:"bad channel"});
  const start=Math.max(1,Number(req.query?.start)||1),batch=Math.min(5,Math.max(1,Number(req.query?.batch)||5)),adult=req.query?.no_adult;
  const out={ok:true,checkedAt:new Date().toISOString(),channel:id,start,batch,no_adult:adult??"default",pages:[],foundTarget:false,matching:[]};
  for(let page=start;page<start+batch;page++){
   let url=BASE+"/api/video/person/"+id+"/?page="+page;
   if(adult!==undefined)url+="&no_adult="+encodeURIComponent(String(adult));
   const r=await get(url);
   if(r.status!==200){out.pages.push({page,status:r.status});break;}
   const d=r.data,rows=results(d),next=d?.next||d?.data?.next,items=rows.map(row),found=items.find(v=>v.id==="590aa134f466dc1371c8cb5473c05af7");
   if(found){out.foundTarget=true;out.target={...found,page};}
   out.matching.push(...items.filter(v=>/мужчина по вызову|муж по вызову/i.test(v.title)).map(v=>({...v,page})));
   out.pages.push({page,status:r.status,count:rows.length,has_next:!!next,total:d?.count??d?.data?.count??d?.total??null,items:items.map(v=>({id:v.id,title:v.title,author:v.author,duration:v.duration}))});
   if(!next)break;
  }
  out.nextStart=out.pages.at(-1)?.has_next?out.pages.at(-1).page+1:null;
  return res.status(200).json(out);
 }catch(e){return res.status(502).json({ok:false,error:String(e?.message||e)});}
};