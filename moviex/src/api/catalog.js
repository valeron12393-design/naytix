const GROUPS={
featured:[
{title:"Проект «Аве Мария»",year:"2026",page:"Project Hail Mary (film)",poster:"https://m.media-amazon.com/images/M/MV5BNTkwNzJiYTctNzI3NC00NjE1LTlhYjktY2Q5MTdmMWFmNzcxXkEyXkFqcGc%40._V1_QL75_UX5530_.jpg"},
{title:"Мстители: Судный день",year:"2026",page:"Avengers: Doomsday",poster:"https://catalog.cinema-api.com/cf/images/ncg-images/04a9cb3d9fd24b45af544b44cd4b4105.jpg?version=BDA0A2AE6D2C54940BE5B87E4252394E"},
{title:"Супер Марио: Галактическое кино",year:"2026",page:"The Super Mario Galaxy Movie",poster:"https://www.crank-in.net/img/db/261062080196234_1200.jpg"},
{title:"Крик 7",year:"2026",page:"Scream 7",poster:"https://i.ibb.co/4ZW0MrBR/IMG-1981.jpg"},
{title:"Дьявол носит Prada 2",year:"2026",page:"The Devil Wears Prada 2",poster:"https://resizing.flixster.com/nDyeWG-KIXjAvnuOzKB2sLzbaNI%3D/ems.cHJkLWVtcy1hc3NldHMvbW92aWVzLzZiNzQyMTM3LWMwMWEtNDcwZS1hYTNmLWIwZTRlOWU1ODcyOC5qcGc="},
{title:"Одиссея",year:"2026",page:"The Odyssey (2026 film)",poster:"https://dx35vtwkllhj9.cloudfront.net/universalstudios/the-odyssey/images/regions/ca/onesheet.jpg"},
{title:"История игрушек 5",year:"2026",page:"Toy Story 5",poster:"https://cdn-origin.cool-style.com.tw/cool/2026/02/HBiF-2zagAANA-i.jpg"},
{title:"Дюна: Часть третья",year:"2026",page:"Dune: Part Three",poster:"https://www.imax.com/_next/image?q=75&url=https%3A%2F%2Fimages.ctfassets.net%2Fc4ucztjx9pmu%2F5GKRRV43QjQtzHI8ScLPKg%2Ff88bb5d8ae463cc052e68e2623a4c9ce%2FDUNE3_CHARACTER_TIMOTHEE_1080x1600px_V01.jpg&w=1440"}
],
upcoming:[
{title:"Мстители: Секретные войны",year:"2027",page:"Avengers: Secret Wars",poster:"https://cdn.district.in/movies-assets/images/cinema/Avenger-Secretwar--Gallery-de4ac090-a030-11ef-843d-e74b2eec51b9.jpg"},
{title:"Холодное сердце 3",year:"2027",page:"Frozen 3",poster:"https://lacartelera.pe/app/public_root/poster/20240216-screenshot_554.jpg"},
{title:"Шрек 5",year:"2027",page:"Shrek 5"},
{title:"Легенда о Зельде",year:"2027",page:"The Legend of Zelda (film)",poster:"https://contents.oricon.co.jp/upimg/news/2377000/2376723/20250328_234635_p_o_97546170.jpg"},
{title:"Человек-паук: За пределами вселенной",year:"2027",page:"Spider-Man: Beyond the Spider-Verse",poster:"https://image.tmdb.org/t/p/original/inrtyoe5NVLy6Y8meiTpSwOb8pg.jpg"},
{title:"Звёздные войны: Истребитель",year:"2027",page:"Star Wars: Starfighter",poster:"https://i0.wp.com/firewireblog.com/wp-content/uploads/2025/04/491516803_18369664795126634_530087447580248081_n.jpg?fit=1080%2C1080&ssl=1"},
{title:"Охота на Голлума",year:"2027",page:"The Lord of the Rings: The Hunt for Gollum",poster:"https://cdn.district.in/movies-assets/images/cinema/The-Lord-of-the-Rings_Poster-f6913b50-389d-11f1-840e-63804c65ce25.jpg"},
{title:"Годзилла и Конг: Сверхновая",year:"2027",page:"Godzilla x Kong: Supernova"}
],
genres:{
"Фантастика":[{title:"Дюна",year:"2021",page:"Dune (2021 film)"},{title:"Интерстеллар",year:"2014",page:"Interstellar (film)"},{title:"Матрица",year:"1999",page:"The Matrix"},{title:"Начало",year:"2010",page:"Inception"}],
"Триллеры":[{title:"Остров проклятых",year:"2010",page:"Shutter Island (film)"},{title:"Семь",year:"1995",page:"Se7en"},{title:"Пленницы",year:"2013",page:"Prisoners (2013 film)"},{title:"Исчезнувшая",year:"2014",page:"Gone Girl (film)"}],
"Комедии":[{title:"1+1",year:"2011",page:"The Intouchables"},{title:"Отель «Гранд Будапешт»",year:"2014",page:"The Grand Budapest Hotel"},{title:"Назад в будущее",year:"1985",page:"Back to the Future"}],
"Драмы":[{title:"Хатико",year:"2009",page:"Hachi: A Dog's Tale"},{title:"Побег из Шоушенка",year:"1994",page:"The Shawshank Redemption"},{title:"Форрест Гамп",year:"1994",page:"Forrest Gump"}]
}};
const dateInMoscow=(date=new Date())=>{const parts=new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Moscow",year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(date);const get=t=>parts.find(p=>p.type===t)?.value;return get("year")+"-"+get("month")+"-"+get("day");};
const posterPath=p=>p? "https://image.tmdb.org/t/p/w500"+p:"";
const mapMovie=m=>({title:m.title||m.original_title||"Без названия",originalTitle:m.original_title||"",originalLanguage:m.original_language||"",year:String((m.release_date||"").slice(0,4)),poster:posterPath(m.poster_path),image:posterPath(m.poster_path),description:String(m.overview||"Описание пока недоступно.").slice(0,320),releaseDate:m.release_date||"",rating:Number(m.vote_average||0),voteCount:Number(m.vote_count||0),popularity:Number(m.popularity||0),tmdbId:m.id,source:"TMDB"});
async function enrichRussianPosters(movies,token){
 const output=[];
 for(let i=0;i<movies.length;i+=4){
  const batch=await Promise.all(movies.slice(i,i+4).map(async movie=>{
   if(!movie.tmdbId)return movie;
   try{
    const q=new URLSearchParams({language:"ru-RU",include_image_language:"ru,en,null"});
    const data=await tmdb("/movie/"+movie.tmdbId+"/images?"+q.toString(),token);
    const posters=(data.posters||[]).filter(p=>p.file_path);
    const rank=lang=>lang==="ru"?0:lang===movie.originalLanguage?1:lang==="en"?2:lang==null?3:4;
    posters.sort((a,b)=>rank(a.iso_639_1)-rank(b.iso_639_1)||(Number(b.vote_average||0)-Number(a.vote_average||0))||(Number(b.vote_count||0)-Number(a.vote_count||0)));
    const selected=posters[0];
    if(!selected)return movie;
    const url=posterPath(selected.file_path);
    return {...movie,poster:url,image:url,posterLanguage:selected.iso_639_1||"без языка",posterSource:"TMDB"};
   }catch(e){console.error("MOVIEX localized poster lookup failed",movie.tmdbId,e.message);return movie;}
  }));
  output.push(...batch);
 }
 return output;
}
async function tmdbGenreCatalog(token){
 const groups=Object.entries(GROUPS.genres);
 const fallback=await wikiGenres();
 const all=await Promise.all(groups.flatMap(([genre,entries])=>entries.map(async entry=>{
  try{
   const q=new URLSearchParams({query:entry.title,include_adult:"false",language:"ru-RU",page:"1"});
   const data=await tmdb("/search/movie?"+q.toString(),token);
   const candidates=(data.results||[]).filter(m=>!entry.year||String(m.release_date||"").startsWith(entry.year));
   const normalized=s=>String(s||"").toLocaleLowerCase("ru").replace(/ё/g,"е").replace(/[^\\p{L}\\p{N}]+/gu," ").trim();
   const target=normalized(entry.title);
   const selected=candidates.sort((a,b)=>{
    const score=m=>Math.max(normalized(m.title)===target?100:0,normalized(m.original_title)===target?95:0);
    return score(b)-score(a)||Number(b.vote_count||0)-Number(a.vote_count||0);
   })[0];
   if(!selected)return null;
   return {genre,entry:{...mapMovie(selected),genre}};
  }catch(e){console.error("MOVIEX TMDB genre lookup failed",entry.title,e.message);return null;}
 })));
 const byGenre=new Map(groups.map(([name])=>[name,[]]));
 for(const item of all)if(item?.entry)byGenre.get(item.genre).push(item.entry);
 return Object.fromEntries(groups.map(([name,entries])=>[name,byGenre.get(name).length?byGenre.get(name):fallback[name]]));
}
async function tmdb(path,token){const response=await fetch("https://api.themoviedb.org/3"+path,{headers:{authorization:"Bearer "+token,accept:"application/json"},signal:AbortSignal.timeout(12000)});if(!response.ok)throw new Error("TMDB HTTP "+response.status);return response.json();}
async function wikiGenres(){const all=Object.values(GROUPS.genres).flat(),titles=[...new Set(all.map(x=>x.page))],u=new URL("https://en.wikipedia.org/w/api.php");for(const [k,v] of Object.entries({action:"query",titles:titles.join("|"),redirects:"1",prop:"pageimages|extracts",piprop:"thumbnail",pithumbsize:"420",exintro:"1",explaintext:"1",exchars:"650",format:"json"}))u.searchParams.set(k,v);try{const r=await fetch(u.toString(),{headers:{"user-agent":"MOVIEX/1.0 (film catalogue)",accept:"application/json"},signal:AbortSignal.timeout(10000)});if(!r.ok)return GROUPS.genres;const d=await r.json(),pages=Object.values(d.query?.pages||{}),byTitle=new Map(pages.map(p=>[String(p.title||"").toLowerCase(),p]));return Object.fromEntries(Object.entries(GROUPS.genres).map(([name,list])=>[name,list.map(entry=>{const p=byTitle.get(entry.page.toLowerCase()),image=p?.thumbnail?.source||"";return {...entry,image:/^https:\/\//i.test(image)?image:"",poster:/^https:\/\//i.test(image)?image:"",description:String(p?.extract||"").replace(/\s+/g," ").slice(0,320)};})]));}catch(_){return GROUPS.genres;}}
module.exports=async(req,res)=>{
 if(req.method!=="GET")return res.status(405).json({ok:false});
 const today=dateInMoscow(),year=today.slice(0,4),tomorrow=new Date(Date.now()+86400000),fromDate=dateInMoscow(tomorrow),toDate=String(Number(year)+1)+"-12-31";
 const token=process.env.TMDB_API_READ_ACCESS_TOKEN;
 try{
  if(!token)throw new Error("TMDB token is not configured");
  const candidateSearches=GROUPS.upcoming.map(async entry=>{try{const q=new URLSearchParams({query:entry.page,include_adult:"false",language:"ru-RU",page:"1"});const d=await tmdb("/search/movie?"+q.toString(),token);return (d.results||[]).find(m=>m.release_date&&m.release_date>today&&m.release_date.slice(0,4)===entry.year)||null;}catch(_){return null;}});
  const [popular,upcoming,genres,candidateResults]=await Promise.all([
   tmdb("/discover/movie?include_adult=false&include_video=false&language=ru-RU&page=1&sort_by=popularity.desc&vote_count.gte=25&vote_average.gte=5.5&primary_release_date.gte="+year+"-01-01&primary_release_date.lte="+today,token),
   tmdb("/discover/movie?include_adult=false&include_video=false&language=ru-RU&page=1&sort_by=popularity.desc&vote_count.gte=1&primary_release_date.gte="+fromDate+"&primary_release_date.lte="+toDate,token),
   tmdbGenreCatalog(token),
   Promise.all(candidateSearches)
  ]);
  const featuredRaw=(popular.results||[]).filter(m=>m.release_date&&m.release_date<=today&&m.poster_path).slice(0,8).map(mapMovie);
  const upcomingPool=[...(upcoming.results||[]),...candidateResults.filter(Boolean)],uniqueUpcoming=[...new Map(upcomingPool.filter(m=>m.release_date&&m.release_date>today).map(m=>[m.id,m])).values()];
  const nextRaw=uniqueUpcoming.sort((a,b)=>a.release_date.localeCompare(b.release_date)).slice(0,8).map(mapMovie);
  const [featured,next]=await Promise.all([enrichRussianPosters(featuredRaw,token),enrichRussianPosters(nextRaw,token)]);
  if(!featured.length||!next.length)throw new Error("TMDB returned an incomplete catalogue");
  res.setHeader("Cache-Control","public, s-maxage=3600, stale-while-revalidate=86400");
  return res.status(200).json({ok:true,source:"TMDB",updatedAt:new Date().toISOString(),catalogDate:today,featured,upcoming:next,genres});
 }catch(e){
  console.error("MOVIEX TMDB catalogue fallback:",e.message);
  const all=[...GROUPS.featured,...GROUPS.upcoming,...Object.values(GROUPS.genres).flat()],titles=[...new Set(all.map(x=>x.page))],u=new URL("https://en.wikipedia.org/w/api.php");
  for(const [k,v] of Object.entries({action:"query",titles:titles.join("|"),redirects:"1",prop:"pageimages|extracts",piprop:"thumbnail",pithumbsize:"420",exintro:"1",explaintext:"1",exchars:"650",format:"json"}))u.searchParams.set(k,v);
  try{const r=await fetch(u.toString(),{headers:{"user-agent":"MOVIEX/1.0 (film catalogue)",accept:"application/json"},signal:AbortSignal.timeout(10000)});const d=r.ok?await r.json():{},pages=Object.values(d.query?.pages||[]),byTitle=new Map(pages.map(p=>[String(p.title||"").toLowerCase(),p]));const lookup=entry=>{const p=byTitle.get(entry.page.toLowerCase()),image=p?.thumbnail?.source||"";return {...entry,image:/^https:\/\//i.test(entry.poster||"")?entry.poster:(/^https:\/\//i.test(image)?image:""),description:String(p?.extract||"").replace(/\s+/g," ").slice(0,320)};};res.setHeader("Cache-Control","public, s-maxage=900, stale-while-revalidate=3600");return res.status(200).json({ok:true,source:"editorial-fallback",tmdbAvailable:false,updatedAt:new Date().toISOString(),catalogDate:today,featured:GROUPS.featured.map(lookup),upcoming:GROUPS.upcoming.map(lookup),genres:Object.fromEntries(Object.entries(GROUPS.genres).map(([k,v])=>[k,v.map(lookup)]))});}catch(_){return res.status(502).json({ok:false,error:"Каталог временно недоступен"});}
 }
};
module.exports.config={maxDuration:30};
