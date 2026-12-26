const TOKEN="mvxdiag_20261226_7f3a9c2d8e41b6a0";
const BASE="https://rutube.ru";
const HEADERS={"user-agent":"Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131.0.0.0 Safari/537.36","accept":"application/json, text/plain, */*","accept-language":"ru-RU,ru;q=0.9,en;q=0.8","referer":"https://rutube.ru/"};
async function get(url){const r=await fetch(url,{headers:HEADERS,signal:AbortSignal.timeout(15000)});const body=await r.text();let data;try{data=JSON.parse(body)}catch{data={nonJson:body.slice(0,180)}};return{status:r.status,data};}
function items(data){return Array.isArray(data?.results)?data.results:Array.isArray(data?.data?.results)?data.data.results:[];}
function summary(data){const rows=items(data);return{status:data?.status,rawCount:rows.length,page:data?.data?.page??data?.page??null,has_next:data?.data?.has_next??data?.has_next??null,next:data?.data?.next??data?.next??null,items:rows.map(v=>({id:v.id||v.video_id||v.uuid||"",title:v.title||"",author:v.author?.name||v.author_name||v.user?.name||v.channel?.name||"",authorId:v.author?.id||v.author_id||v.user?.id||v.channel?.id||"",duration:v.duration||null,age:v.age_limit??v.ageRestriction??null,content_type:v.content_type?.model||v.content_type||null})),foundTarget:rows.some(v=>String(v.id||v.video_id||v.uuid||"").includes("590aa134f466dc1371c8cb5473c05af7"))};}
module.exports=async function(req,res){
 if(req.query?.token!==TOKEN)return res.status(404).json({ok:false});
 const query="Мужчина по вызову";
 const result={ok:true,checkedAt:new Date().toISOString(),targetId:"590aa134f466dc1371c8cb5473c05af7",search:{},channels:{}};
 try{
  let url=BASE+"/api/search/video/?query="+encodeURIComponent(query)+"&page=1&limit=30";
  for(let page=1;page<=3&&url;page++){const r=await get(url);result.search["page"+page]=summary({...r.data,status:r.status});const next=r.data?.next||r.data?.data?.next;url=next?(String(next).startsWith("http")?next:BASE+next):"";if(r.status!==200)break;}
  for(const [label,param] of [["no_adult_0","no_adult=0"],["no_adult_1","no_adult=1"],["only_hd_1","only_hd=1"]]){const r=await get(BASE+"/api/search/video/?query="+encodeURIComponent(query)+"&page=1&limit=30&"+param);result.search[label]=summary({...r.data,status:r.status});}
  for(const id of ["32181632","32869212"]){const r=await get(BASE+"/api/video/person/"+id+"/");result.channels[id]=summary({...r.data,status:r.status});}
  return res.status(200).json(result);
 }catch(e){return res.status(502).json({ok:false,error:String(e?.message||e),partial:result});}
};