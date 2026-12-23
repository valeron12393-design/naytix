const RUTUBE = "https://rutube.ru/api/search/video/";
function clean(value){return String(value||"").replace(/<[^>]*>/g," ").replace(/\s+/g," ").trim();}
function durationSeconds(value){if(typeof value==="number")return value;if(typeof value!=="string")return 0;const p=value.split(":").map(Number);if(!p.every(Number.isFinite))return 0;return p.reduce((t,n)=>t*60+n,0);}
function isTrailer(item){const t=(clean(item.title)+" "+clean(item.description)).toLowerCase();return /трейлер|тизер|фрагмент|отрывок|клип|анонс|промо|behind the scenes|official trailer|teaser|clip\b|minecraft|gameplay|геймплей|пароди|реакци|обзор|рецензи|fan.?film|фан.?фильм/.test(t);}
function claimsRussianAudio(item){const t=(clean(item.title)+" "+clean(item.description)).toLowerCase();return /руссск(ая|ий|ое) (озвучк|дубляж|дорожк)|дублированн(ый|ая)|профессиональн(ая|ый) (озвучк|дубляж)/i.test(t);}
function relevant(query,title){
 const q=clean(query).toLocaleLowerCase("ru").replace(/ё/g,"е").split(/[^\p{L}\p{N}]+/u).filter(x=>x.length>2);
 const t=clean(title).toLocaleLowerCase("ru").replace(/ё/g,"е");
 return q.length>0 && q.every(word=>t.includes(word));
}
async function searchRutube(query){
 const url=new URL(RUTUBE);url.searchParams.set("query",query);url.searchParams.set("page","1");url.searchParams.set("limit","30");
 const response=await fetch(url.toString(),{headers:{"user-agent":"Mozilla/5.0 MOVIEX/1.0","accept":"application/json"},signal:AbortSignal.timeout(12000)});
 if(!response.ok)throw new Error("RUTUBE HTTP "+response.status);
 const data=await response.json(),raw=Array.isArray(data.results)?data.results:Array.isArray(data)?data:[];
 const candidates=raw.map(item=>{
  const id=item.id||item.video_id||item.videoId,duration=durationSeconds(item.duration??item.video_duration??item.duration_text);
  const title=clean(item.title||item.name),description=clean(item.description||item.short_description);
  return {title,url:id?"https://rutube.ru/video/"+encodeURIComponent(String(id))+"/":(item.video_url||item.url||""),duration,russianAudioClaimed:claimsRussianAudio({title,description}),excluded:isTrailer({title,description}),relevant:relevant(query,title)};
 }).filter(x=>x.title&&/^https:\/\/rutube\.ru\/video\/[a-zA-Z0-9_-]+\/$/.test(x.url)&&x.duration>=3600&&!x.excluded&&x.relevant);
 candidates.sort((a,b)=>Number(b.russianAudioClaimed)-Number(a.russianAudioClaimed)||b.duration-a.duration);
 return candidates.slice(0,5).map(({duration,relevant,excluded,...x})=>({...x,duration:Math.floor(duration/60)+" мин"}));
}
module.exports=async(req,res)=>{
 if(req.method!=="GET")return res.status(405).json({ok:false,error:"Method not allowed"});
 const query=String(req.query.q||"").trim().slice(0,150);if(!query)return res.status(400).json({ok:false,error:"q is required"});
 try{return res.status(200).json({ok:true,source:"RUTUBE",query,checkedAt:new Date().toISOString(),candidates:await searchRutube(query),note:"Совпадения отобраны по названию и длительности. Русская аудиодорожка и фактическое качество не подтверждаются только описанием; кандидаты не считаются найденными."});}
 catch(error){console.error("MOVIEX RUTUBE search error",error.message);return res.status(502).json({ok:false,source:"RUTUBE",error:"Источник временно не ответил"});}
};