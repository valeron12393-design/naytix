const GROUPS={
featured:[
{title:"Проект «Аве Мария»",year:"2026",page:"Project Hail Mary (film)"},
{title:"Мстители: Судный день",year:"2026",page:"Avengers: Doomsday"},
{title:"Супер Марио: Галактическое кино",year:"2026",page:"The Super Mario Galaxy Movie"},
{title:"Крик 7",year:"2026",page:"Scream 7"},
{title:"Дьявол носит Prada 2",year:"2026",page:"The Devil Wears Prada 2"},
{title:"Одиссея",year:"2026",page:"The Odyssey (2026 film)"},
{title:"История игрушек 5",year:"2026",page:"Toy Story 5"},
{title:"Дюна: Часть третья",year:"2026",page:"Dune: Part Three"}
],
upcoming:[
{title:"Мстители: Секретные войны",year:"2027",page:"Avengers: Secret Wars"},
{title:"Холодное сердце 3",year:"2027",page:"Frozen 3"},
{title:"Шрек 5",year:"2027",page:"Shrek 5"},
{title:"Легенда о Зельде",year:"2027",page:"The Legend of Zelda (film)"},
{title:"Человек-паук: За пределами вселенной",year:"2027",page:"Spider-Man: Beyond the Spider-Verse"},
{title:"Звёздные войны: Истребитель",year:"2027",page:"Star Wars: Starfighter"},
{title:"Охота на Голлума",year:"2027",page:"The Lord of the Rings: The Hunt for Gollum"},
{title:"Годзилла и Конг: Сверхновая",year:"2027",page:"Godzilla x Kong: Supernova"}
],
genres:{
"Фантастика":[
{title:"Дюна",year:"2021",page:"Dune (2021 film)"},
{title:"Интерстеллар",year:"2014",page:"Interstellar (film)"},
{title:"Матрица",year:"1999",page:"The Matrix"},
{title:"Начало",year:"2010",page:"Inception"}
],
"Триллеры":[
{title:"Остров проклятых",year:"2010",page:"Shutter Island (film)"},
{title:"Семь",year:"1995",page:"Se7en"},
{title:"Пленницы",year:"2013",page:"Prisoners (2013 film)"},
{title:"Исчезнувшая",year:"2014",page:"Gone Girl (film)"}
],
"Комедии":[
{title:"1+1",year:"2011",page:"The Intouchables"},
{title:"Отель «Гранд Будапешт»",year:"2014",page:"The Grand Budapest Hotel"},
{title:"Назад в будущее",year:"1985",page:"Back to the Future"}
],
"Драмы":[
{title:"Хатико",year:"2009",page:"Hachi: A Dog's Tale"},
{title:"Побег из Шоушенка",year:"1994",page:"The Shawshank Redemption"},
{title:"Форрест Гамп",year:"1994",page:"Forrest Gump"}
]
}};
module.exports=async(req,res)=>{
 if(req.method!=="GET")return res.status(405).json({ok:false});
 try{
  const all=[...GROUPS.featured,...GROUPS.upcoming,...Object.values(GROUPS.genres).flat()];
  const titles=[...new Set(all.map(x=>x.page))];
  const u=new URL("https://en.wikipedia.org/w/api.php");
  for(const [k,v] of Object.entries({action:"query",titles:titles.join("|"),redirects:"1",prop:"pageimages|extracts",piprop:"thumbnail",pithumbsize:"420",exintro:"1",explaintext:"1",exchars:"650",format:"json"}))u.searchParams.set(k,v);
  const response=await fetch(u.toString(),{headers:{"user-agent":"MOVIEX/1.0 (film catalogue)","accept":"application/json"},signal:AbortSignal.timeout(12000)});
  if(!response.ok)throw new Error("Wikipedia HTTP "+response.status);
  const data=await response.json(),pages=Object.values(data.query?.pages||{}),byTitle=new Map();
  for(const page of pages){const key=String(page.title||"").toLowerCase();byTitle.set(key,page);}
  const lookup=entry=>{
   const page=byTitle.get(entry.page.toLowerCase())||pages.find(p=>String(p.title||"").toLowerCase()===entry.page.toLowerCase());
   const image=page?.thumbnail?.source||"";
   const extract=String(page?.extract||"").replace(/\s+/g," ").trim();
   return {...entry,image:/^https:\/\//i.test(image)?image:"",description:extract.slice(0,320),wikiTitle:page?.title||entry.page,available:!!page&&!page.missing};
  };
  return res.setHeader("Cache-Control","public, s-maxage=21600, stale-while-revalidate=86400"),res.status(200).json({ok:true,updatedAt:new Date().toISOString(),featured:GROUPS.featured.map(lookup),upcoming:GROUPS.upcoming.map(lookup),genres:Object.fromEntries(Object.entries(GROUPS.genres).map(([k,v])=>[k,v.map(lookup)]))});
 }catch(e){console.error("MOVIEX catalogue failed",e.message);return res.status(502).json({ok:false,error:"Каталог временно недоступен"});}
};
