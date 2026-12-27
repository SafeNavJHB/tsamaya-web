// Public live-trip tracker — tsamayaapp.co.za/track.html?id=<token>.
// Served at the site ROOT (not a /t/ subfolder) so the shared layout's relative
// CSS / logo / nav assets resolve correctly (a subfolder broke them → unstyled).
// Reads ONE trip by token via the get_live_trip Supabase RPC (no table read, so
// other trips never leak). Client keys (Supabase anon + Mapbox pk) are loaded at
// runtime from /config.json (written by build.mjs from CI secrets) — never in
// source. Self-contained: the inline script loads Mapbox GL from the CDN.
//
// This is the WEB half of the "one link, app-or-web" live trip. The SAME
// /track?id=.. link opens the in-app viewer when Tsamaya is installed (Universal
// Links, app side app/trip/[token].tsx) and this page otherwise. Both draw the
// route + live dot + ETA and show an Arrived screen. `route_geojson` / `arrived_at`
// arrive with the live-trips v2 migration; this page degrades gracefully without
// them (no line / no arrival time).
//
// PERMANENT LINKS (Guardian): the app's Guardian feature shares ONE stable token
// that carries many drives — the contact bookmarks this page. So ended / arrived /
// no-trip are WAITING states, not terminal: polling continues (slower, ~30 s) and
// the page resets per-drive state (route line, arrived overlay, destination pin)
// the moment a new active drive appears on the token. Never hard-stop the loop.
//
// HONEST ABOUT WHAT IT KNOWS (someone may be reading this page in an emergency):
//  - a failed request is never "no trip". The last state stays, its age keeps
//    counting, and the page says it is trying again.
//  - every position carries the time it was sent. Past STALE it is no longer
//    called live: an SOS link outlives the drive screen by design, and a silent
//    trip row stays readable for 12 hours (SOS 24).
//  - the words and the "Open in Google Maps" link never wait for the map. The
//    map library, WebGL and /config.json can each fail and be retried alone.
//    The phone is only blamed for silence that a recent answer confirmed: after
//    this page itself was asleep it says it is checking.
//  - once a share is over (arrived or stopped) the position and route come off,
//    also when its row went while this page was asleep. The last position stays
//    when nobody ended the drive: on an SOS link, and on a share this page saw go
//    silent and expire (an ended one stays readable for GRACE, so it would have
//    been seen).
// `npm run check:track` runs the script below against stubbed answers.
export default {
  slug: 'track.html',
  title: 'Live trip',
  description: 'Follow a Tsamaya drive in real time.',
  // Keep this page out of search indexes entirely. The URL carries a bearer
  // token (?id=<token>) that grants access to someone's live location, so an
  // indexed copy would be a leaked capability. build.mjs already excludes it from
  // the sitemap, but a sitemap exclusion is not a noindex — a crawler that finds
  // the link anywhere else will happily index it. This emits the actual directive.
  noindex: true,
  // Mapbox checks a token's URL restrictions against the Referer header, so with
  // no-referrer the public token in /config.json can never be locked to this site.
  // strict-origin sends only https://tsamayaapp.co.za: never the path or ?id=.
  referrer: 'strict-origin',
  // No visitor statistics on this page (Privacy Policy v1.15 §11): the beacon
  // reports the page address, and this page's address IS the trip's bearer
  // token. Nothing about who follows a trip leaves for a third party.
  analytics: false,
  heroClass: 'sn page-track',
  hud: false,
  body: `
<section class="trk" aria-labelledby="trk-h">
  <div class="wrap">
    <p class="hud trk-k">Shared via Tsamaya</p>
    <h1 class="trk-h" id="trk-h">Live trip</h1>
    <p id="trip-status" class="trk-s" data-state="load" role="status">Loading</p>
    <p id="trip-age" class="trk-note" style="margin-top:6px" hidden></p>
    <p class="trk-note" style="margin-top:0;line-height:44px"><a id="trip-open" style="color:var(--ink);font-weight:600;text-decoration:underline" target="_blank" rel="noopener noreferrer" hidden>Open this position in Google Maps</a></p>
    <div id="map-wrap" class="trk-map scheme-dark" data-lenis-prevent>
      <div id="map"></div>
      <div id="arrived" class="trk-arr">
        <svg id="arrived-ok" class="trk-ok" viewBox="0 0 48 48" width="56" height="56" aria-hidden="true" focusable="false"><circle cx="24" cy="24" r="22" fill="none" stroke="currentColor" stroke-width="2"/><path d="M14 24.5l7 7 13-14" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>
        <h2 id="arrived-title">Arrived</h2>
        <p id="arrived-sub"></p>
      </div>
    </div>
    <div class="trk-get">
      <p>Tsamaya is a free navigation app for South African drivers. It plans each drive around areas rated high risk at the hour you drive, and can share the drive live, like this one.</p>
      <a class="btn btn-primary" href="get-app.html?from=live-trip">Get Tsamaya</a>
    </div>
    <p class="trk-note">While a drive is being shared, the position updates roughly every 10 to 15 seconds as long as their phone has signal. The time of the last update is shown above. Between drives the page waits and picks up the next one automatically, so you can bookmark it.</p>
  </div>
</section>
<script>
(function(){
  var token=new URLSearchParams(location.search).get('id');
  var info=document.getElementById('trip-status');
  var arrivedEl=document.getElementById('arrived');
  if(!token){ if(info){ info.textContent='This link is missing its trip code.'; info.setAttribute('data-state','wait'); } return; }
  var STALE=120000;     // the app sends about every 12 s, a parked car included
  var UNASKED=45000;    // no answer for this long means this page was asleep. Well under STALE: a position is already some seconds old when it arrives
  var GRACE=1800000;    // the server keeps a stopped or arrived trip readable for 30 minutes
  var TIMEOUT=20000;    // a hung request counts as a failed one (long: the route rides along, on weak data)
  var ageEl=document.getElementById('trip-age'), openEl=document.getElementById('trip-open');
  var cfg=null, off=false, skew=0;
  // what the server last said: the last row, whether it has gone since, and whether we can reach it now
  var last=null, gone=false, silent=false, failing=false, seenAt=0, notBefore=0, askedAt=0;
  var waiting=false, slowSkip=0, seq=0, busy=false;
  var lib='', libFailed=false, noMap=false, map=null, driver=null, driverColour='', destMarker=null, routeSig=null, lastGeo=null;
  function pad(n){ return (n<10?'0':'')+n; }
  function clock(ms){ var d=new Date(ms); return d.getHours()+':'+pad(d.getMinutes()); }
  function now(){ return Date.now()+skew; }
  // the time of a position, with its date when that is not today
  function when(ms){
    var d=new Date(ms);
    if(d.toDateString()===new Date(now()).toDateString()) return clock(ms);
    return clock(ms)+' on '+d.toLocaleDateString('en-GB',{day:'numeric',month:'short'});
  }
  function ago(ms){
    var m=Math.floor(ms/60000), h=Math.floor(m/60);
    if(m<1) return 'less than a minute ago';
    if(h<1) return m+' min ago';
    return h+' h'+(m%60?' '+(m%60)+' min':'')+' ago';
  }
  // How old the last position is. This phone's clock may be wrong, so what the
  // page saw itself bounds the answer: at least as old as the time since this
  // update was first seen, and no older than the last answer that lacked it.
  function age(){
    var a=Math.max(now()-Date.parse(last.updated_at), Date.now()-seenAt, 0);
    return notBefore?Math.min(a,Date.now()-notBefore):a;
  }
  function getJson(url,opts,head){
    return new Promise(function(ok,no){
      var t=setTimeout(function(){ no(new Error('timeout')); },TIMEOUT);
      fetch(url,opts).then(function(r){
        if(!r.ok) throw new Error('http '+r.status);
        if(head) head(r);
        return r.json();
      }).then(function(v){ clearTimeout(t); ok(v); },function(e){ clearTimeout(t); no(e); });
    });
  }
  function loadConfig(){
    if(cfg) return Promise.resolve();
    return getJson('/config.json',{cache:'no-store'},function(r){
      // A badly wrong clock on this phone would misjudge every age. Small
      // differences are left alone: a cached answer's date can lag by minutes.
      var d=Date.parse(r.headers.get('date')||'');
      if(d&&Math.abs(d-Date.now())>900000) skew=d-Date.now();
    }).then(function(c){
      if(!c||!c.supabaseUrl||!c.mapboxToken){ off=true; say('Live tracking is being set up. Please check back soon.','wait'); return; }
      cfg=c; loadMapbox();
    });
  }
  function loadMapbox(){
    if(lib) return;
    lib='loading';
    // These two files need no token, so they send no Referer at all. The map's own
    // requests follow the page's policy (strict-origin): the site address, never ?id=.
    var css=document.createElement('link'); css.rel='stylesheet'; css.referrerPolicy='no-referrer'; css.href='https://api.mapbox.com/mapbox-gl-js/v3.6.0/mapbox-gl.css'; document.head.appendChild(css);
    var s=document.createElement('script'); s.referrerPolicy='no-referrer'; s.src='https://api.mapbox.com/mapbox-gl-js/v3.6.0/mapbox-gl.js';
    s.onload=function(){ lib='ready'; libFailed=false; draw(); };
    s.onerror=function(){ lib=''; libFailed=true; css.remove(); s.remove(); draw(); };   // the next tick tries again
    document.head.appendChild(s);
  }
  function fetchTrip(){
    return getJson(cfg.supabaseUrl+'/rest/v1/rpc/get_live_trip',{method:'POST',headers:{'Content-Type':'application/json','apikey':cfg.anonKey,'Authorization':'Bearer '+cfg.anonKey},body:JSON.stringify({p_token:token})});
  }
  function setRoute(geo,restyled){
    if(!geo||!geo.coordinates||!geo.coordinates.length) return;
    // Cheap identity: a new drive (or a reroute) gets a new signature → update
    // the line + reframe once; identical polls are no-ops so the viewer can pan.
    var c=geo.coordinates;
    var sig=c.length+':'+c[0].join(',')+':'+c[c.length-1].join(',');
    if(sig===routeSig) return;
    var m=map;
    function go(){
      if(m!==map) return;   // that map has been taken down since
      var data={type:'Feature',properties:{},geometry:geo};
      var src=map.getSource('route');
      if(src){ src.setData(data); }
      else{
        map.addSource('route',{type:'geojson',data:data});
        map.addLayer({id:'route-line',type:'line',source:'route',layout:{'line-cap':'round','line-join':'round'},paint:{'line-color':C().route,'line-width':5,'line-opacity':0.9}});
      }
      var b=new mapboxgl.LngLatBounds(); c.forEach(function(p){ b.extend(p); });
      try{ map.fitBounds(b,{padding:60,duration:0}); }catch(e){}
      routeSig=sig;
    }
    lastGeo=geo;
    // restyled: straight after a restyle ('style.load'), when 'load' will not fire again
    if(restyled||map.isStyleLoaded()) go(); else map.once('load',go);
  }
  // the map follows the page's theme (unless the scenes are kept dark with
  // ?scenes=dark): a light Mapbox style with a deeper emerald in the light
  function C(){
    var d=document.documentElement, lite=d.getAttribute('data-theme')==='light'&&d.getAttribute('data-scenes')!=='dark';
    return lite?{style:'mapbox://styles/mapbox/light-v11',route:'#059669',driver:'#047857',dest:'#1C2533'}:{style:'mapbox://styles/mapbox/dark-v11',route:'#34D399',driver:'#34D399',dest:'#E6EDF5'};
  }
  window.addEventListener('ts-theme',function(){
    if(!map||!map.setStyle) return;
    map.setStyle(C().style);
    map.once('style.load',function(){ routeSig=null; if(map&&lastGeo) setRoute(lastGeo,true); });
    // markers carry their colour from creation: made again
    if(destMarker){ destMarker.remove(); destMarker=null; }
    driverColour='';
    draw();
  });
  function setDest(trip){
    if(trip.dest_lng==null||trip.dest_lat==null) return;
    if(destMarker){ destMarker.setLngLat([trip.dest_lng,trip.dest_lat]); }
    else{ destMarker=new mapboxgl.Marker({color:C().dest}).setLngLat([trip.dest_lng,trip.dest_lat]).addTo(map); }
  }
  function setDriver(at,colour){
    if(driver&&colour===driverColour){ driver.setLngLat(at); return; }
    if(driver) driver.remove();
    driver=new mapboxgl.Marker({color:colour}).setLngLat(at).addTo(map); driverColour=colour;
  }
  function dropMap(){
    var m=map;
    map=null; driver=null; driverColour=''; destMarker=null; routeSig=null; lastGeo=null;
    if(m){ try{ m.remove(); }catch(e){} }
  }
  // only on a change: the status line is read aloud by screen readers
  function say(t,st){ if(info){ if(info.textContent!==t) info.textContent=t; info.setAttribute('data-state',st); } }
  function note(t){ if(ageEl){ ageEl.textContent=t; ageEl.hidden=!t; } }
  // the card that covers the map; no title = no card
  function card(title,sub,tick){
    if(!arrivedEl) return;
    arrivedEl.style.display=title?'flex':'none';
    if(!title) return;
    document.getElementById('arrived-ok').style.display=tick?'':'none';
    document.getElementById('arrived-title').textContent=title;
    document.getElementById('arrived-sub').textContent=sub;
  }
  function hasPoint(){ return !!last&&last.lng!=null&&last.lat!=null&&isFinite(last.lng)&&isFinite(last.lat); }

  // The whole page from what is known now. Runs after every answer, every
  // failure and every tick, so the age keeps counting while nothing comes in.
  function draw(){
    if(off) return;
    var over=!!last&&last.status!=='active';   // arrived, or the share was stopped
    var old=!!last&&!over&&!(age()<STALE);
    var done=over||(gone&&!!last&&last.kind!=='sos'&&!silent);   // the share may have been stopped while this page slept
    words(over,old);
    var shown=!done&&hasPoint();
    if(openEl){
      openEl.hidden=!shown;
      if(shown) openEl.href='https://www.google.com/maps/search/?api=1&query='+Number(last.lat)+','+Number(last.lng);
    }
    if(done){ dropMap(); return; }
    if(!shown){ card(''); return; }
    if(noMap||libFailed){ card('The map could not load','Use the Google Maps link above to see the position.'); return; }
    card('');
    if(lib==='ready'){ try{ drawMap(old); }catch(e){ if(!map) draw(); } }
  }
  function words(over,old){
    var retry=failing?"Can't reach Tsamaya right now, trying again.":'';
    if(!last){
      note('');
      if(failing) say("Can't reach Tsamaya right now. Check your connection. This page keeps trying.",'wait');
      // Permanent (Guardian) links spend most of their life with no live row:
      // keep waiting rather than declaring the link dead.
      else if(gone) say('No live drive right now. Leave this page open and the next shared drive appears automatically.','wait');
      return;
    }
    var isSos=last.kind==='sos', at=when(Date.parse(last.updated_at));
    if(over){
      note(retry);
      if(last.status==='arrived'){
        if(gone) say('Drive over. This page picks up their next shared drive automatically.','wait');
        else say('Arrived'+(last.dest_name?(' at '+last.dest_name):'')+'.','arrived');
        card(last.dest_name||'Arrived',last.arrived_at?('Arrived at '+clock(Date.parse(last.arrived_at))+'.'):'',true);
      } else {
        say('Sharing ended. This page picks up their next shared drive automatically.','wait');
        card('Sharing ended','This drive is no longer being shared.');
      }
      return;
    }
    note((retry?retry+' ':'')+'Last update '+at+', '+ago(age())+'.');
    // Nobody has answered for a while (this phone was locked): the silence may be ours, not theirs.
    var unasked=Date.now()-askedAt>UNASKED;
    if(gone){
      // The row went while it was still marked active, so nobody told us the
      // drive ended: it can also be a phone that was silent until the link expired.
      if(isSos) say('This emergency link has closed. The last position is from '+at+'. That does not mean they are safe.','sos');
      else if(silent) say('This shared drive has expired. We have heard nothing from their phone since '+at+', and nobody told us that the drive ended. This is their last known position.','wait');
      else {
        say('This drive is no longer being shared. The last update was at '+at+'. If they share again on this link, it appears here automatically.','wait');
        card('No longer shared','This drive is no longer being shared.');
      }
    }
    else if(old&&failing) say((isSos?'Emergency. ':'')+"Can't reach Tsamaya from this device. The last position is from "+at+'.',isSos?'sos':'wait');
    else if(old&&unasked) say((isSos?'Emergency. ':'')+'Checking for the latest position. The last one is from '+at+'.',isSos?'sos':'wait');
    else if(old&&isSos) say('Emergency. No update since '+at+'. Their phone may have lost signal or stopped sharing. This is their last known position.','sos');
    else if(old) say('No update since '+at+'. Their phone may have lost signal, or the drive may have ended.','wait');
    else if(isSos) say('Emergency. Following their live location.','sos');
    else {
      var eta=Number(last.eta_epoch);
      say('On the way'+(last.dest_name?(' to '+last.dest_name):'')+(eta>now()?(' \\u00b7 ETA ~'+clock(eta)):'')+'.','live');
    }
  }
  function drawMap(old){
    var at=[last.lng,last.lat];
    if(!map){
      try{
        mapboxgl.accessToken=cfg.mapboxToken;
        map=new mapboxgl.Map({container:'map',style:C().style,center:at,zoom:13});
      }catch(e){ map=null; noMap=true; throw e; }   // no WebGL on this device: the words and the link stand in
    } else if(!routeSig) map.easeTo({center:at,duration:1200});
    setDriver(at,last.kind==='sos'?'#dc3c50':old?'#8A94A6':C().driver);
    setDest(last);
    if(last.route_geojson) setRoute(last.route_geojson);
  }
  function answered(row,sentAt){
    failing=false;
    if(!row){
      // Still active less than GRACE ago: a stop would have been readable now, so
      // nobody stopped this share. Its phone went silent until the row expired.
      if(!gone){ var gap=Date.now()-askedAt; silent=!!last&&last.status==='active'&&gap>=0&&gap<GRACE; }
      gone=true;
    }
    else {
      if(!last||last.updated_at!==row.updated_at){ seenAt=Date.now(); notBefore=askedAt; }
      last=row; gone=false; silent=false;
    }
    askedAt=sentAt;
    waiting=gone||last.status!=='active';
  }
  // One request at a time. An answer to an older question is dropped.
  function poll(){
    var n=++seq, sentAt=0; busy=true;
    loadConfig().then(function(){
      if(off) return;
      sentAt=Date.now();
      return fetchTrip().then(function(rows){ if(n===seq) answered(rows&&rows[0],sentAt); });
    }).catch(function(){ if(n===seq) failing=true; }).then(function(){ if(n===seq){ busy=false; draw(); } });
  }
  // Active drive: poll every 10 s. Waiting (no trip / ended / arrived): every
  // third tick (~30 s), cheap on the free-tier RPC while a bookmark sits open.
  function tick(){
    if(off) return;
    draw();
    if(cfg) loadMapbox();
    if(busy) return;
    if(waiting){ slowSkip=(slowSkip+1)%3; if(slowSkip!==0) return; }
    poll();
  }
  // Back on this page, or back online: ask at once instead of at the next tick.
  function wake(){ if(off||document.visibilityState==='hidden') return; slowSkip=0; draw(); poll(); }
  document.addEventListener('visibilitychange',wake);
  window.addEventListener('online',wake);
  poll(); setInterval(tick,10000);
})();
</script>
`,
};
