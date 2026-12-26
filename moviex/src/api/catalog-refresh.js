const APP="https://moviex-bice.vercel.app";
const dateInMoscow=(date=new Date())=>{const parts=new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Moscow",year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(date);const get=t=>parts.find(p=>p.type===t)?.value;return get("year")+"-"+get("month")+"-"+get("day");};
module.exports=async(req,res)=>{
 if(req.method!=="GET")return res.status(405).json({ok:false});
 if(process.env.VERCEL_ENV&&process.env.VERCEL_ENV!=="production")return res.status(404).json({ok:false});
 const secret=process.env.CRON_SECRET;
 if(!secret||req.headers.authorization!=="Bearer "+secret)return res.status(401).json({ok:false});
 try{
  const day=dateInMoscow();
  const response=await fetch(APP+"/api/catalog?day="+day+"&refresh="+Date.now(),{headers:{accept:"application/json","cache-control":"no-cache"},signal:AbortSignal.timeout(25000)});
  const data=await response.json();
  if(!response.ok||!data.ok)throw new Error("Catalog refresh returned HTTP "+response.status);
  const count=list=>(Array.isArray(list)?list.length:0);
  return res.status(200).json({ok:true,refreshedAt:new Date().toISOString(),catalogDate:data.catalogDate||day,source:data.source||"unknown",featured:count(data.featured),upcoming:count(data.upcoming),genres:Object.keys(data.genres||{}).length});
 }catch(e){console.error("MOVIEX daily catalog refresh failed",e.message);return res.status(502).json({ok:false,error:"catalog refresh failed"});}
};
module.exports.config={maxDuration:30};
