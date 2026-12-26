const CACHE="moviex-shell-v3";
const CORE=["/manifest.webmanifest","/icon.svg"];

self.addEventListener("install",event=>{
  event.waitUntil(
    caches.open(CACHE)
      .then(cache=>cache.addAll(CORE))
      .then(()=>self.skipWaiting())
  );
});

self.addEventListener("activate",event=>{
  event.waitUntil(
    caches.keys()
      .then(keys=>Promise.all(
        keys
          .filter(key=>key.startsWith("moviex-shell-")&&key!==CACHE)
          .map(key=>caches.delete(key))
      ))
      .then(()=>self.clients.claim())
  );
});

self.addEventListener("fetch",event=>{
  const request=event.request;
  const url=new URL(request.url);

  if(
    request.method!=="GET"||
    url.origin!==self.location.origin||
    url.pathname.startsWith("/api/")
  ) return;

  if(request.mode==="navigate"){
    event.respondWith(
      fetch(request,{cache:"no-store"})
        .catch(()=>new Response(
          "<!doctype html><meta charset=utf-8><meta name=viewport content='width=device-width,initial-scale=1'><title>MOVIEX</title><p style='font:16px system-ui;padding:24px;color:#dcecff;background:#07111f'>Нет соединения. Подключись к интернету и открой MOVIEX ещё раз.</p>",
          {status:503,headers:{"Content-Type":"text/html; charset=utf-8"}}
        ))
    );
    return;
  }

  event.respondWith(
    caches.match(request).then(cached=>{
      if(cached) return cached;
      return fetch(request).then(response=>{
        if(response.ok){
          const copy=response.clone();
          caches.open(CACHE).then(cache=>cache.put(request,copy));
        }
        return response;
      });
    })
  );
});
