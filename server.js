const express = require('express');
const http = require('http');
const { Server } = require('socket.io');

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: '*' } });

const HTML = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1.0,maximum-scale=1.0,user-scalable=no">
<title>TD Draft</title>
<link rel="icon" href="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><text y='.9em' font-size='90'>🏈</text></svg>">
<style>
*{margin:0;padding:0;box-sizing:border-box}
body{background:#0a0a0f;color:#f0f0f5;font-family:'DM Sans',-apple-system,BlinkMacSystemFont,sans-serif;min-height:100vh;overflow-x:hidden}
#root{max-width:480px;margin:0 auto;padding:14px;min-height:100vh;display:flex;flex-direction:column;position:relative}
.bg{position:fixed;inset:0;background:radial-gradient(ellipse at 20% 0%,rgba(0,230,138,0.06) 0%,transparent 50%),radial-gradient(ellipse at 80% 100%,rgba(68,136,255,0.04) 0%,transparent 50%);pointer-events:none;z-index:0}
.scr{flex:1;display:flex;flex-direction:column;position:relative;z-index:1}
input{padding:11px 12px;background:#12121a;border:1px solid #2a2a3d;border-radius:7px;color:#f0f0f5;font-family:inherit;font-size:15px;outline:none;width:100%}
input:focus{border-color:#00e68a44}
.btn{display:flex;align-items:center;justify-content:center;gap:6px;padding:13px 20px;border:none;border-radius:9px;font-size:12px;font-weight:700;cursor:pointer;letter-spacing:1px;font-family:inherit;transition:opacity 0.15s;width:100%}
.btn:disabled{opacity:0.4;cursor:default}
.btn-p{background:#00e68a;color:#0a0a0f}
.btn-s{background:#1a1a26;color:#f0f0f5;border:1px solid #2a2a3d}
.btn-sm{padding:6px 12px;font-size:10px;width:auto}
.btn-d{background:#1a1a26;color:#ff4466;border:1px solid rgba(255,68,102,0.3)}
.lbl{font-size:9px;font-weight:600;letter-spacing:1.5px;color:#8888aa}
.err{background:rgba(255,68,102,0.1);border:1px solid rgba(255,68,102,0.3);color:#ff4466;padding:8px 12px;border-radius:7px;font-size:12px;text-align:center}
.brand{font-family:'Bebas Neue',Impact,sans-serif}
.av{border-radius:50%;display:flex;align-items:center;justify-content:center;font-family:'Bebas Neue',Impact,sans-serif;color:#0a0a0f;font-weight:700;flex-shrink:0}
.card{background:#12121a;border:1px solid #2a2a3d;border-radius:10px;padding:12px}
.chip{padding:5px 10px;border-radius:6px;border:none;cursor:pointer;font-size:11px;font-family:inherit}
.sh{display:flex;justify-content:space-between;align-items:center;margin-bottom:8px}
.modal-bg{position:fixed;inset:0;background:rgba(0,0,0,0.7);display:flex;align-items:center;justify-content:center;z-index:50;padding:16px}
.modal{background:#1a1a26;border:1px solid #2a2a3d;border-radius:14px;padding:20px;width:100%;max-width:340}
.toast{position:fixed;bottom:20px;left:50%;transform:translateX(-50%);background:#1a1a26;border:1px solid #2a2a3d;color:#f0f0f5;padding:10px 20px;border-radius:10px;font-size:13px;font-weight:500;box-shadow:0 8px 32px rgba(0,0,0,0.5);z-index:100;white-space:nowrap}
@keyframes pulse{0%,100%{opacity:1}50%{opacity:.3}}
.dot{width:5px;height:5px;border-radius:50%;background:#8888aa;display:inline-block;animation:pulse 1.4s ease-in-out infinite}
@keyframes cfall{0%{transform:translateY(-10vh) rotate(0deg);opacity:1}100%{transform:translateY(110vh) rotate(720deg);opacity:0}}
.confetti{position:fixed;border-radius:50%;animation:cfall 3s ease-in forwards;pointer-events:none;z-index:200}
</style>
</head>
<body>
<div class="bg"></div>
<div id="root"></div>

<script src="https://cdnjs.cloudflare.com/ajax/libs/react/18.2.0/umd/react.production.min.js"></script>
<script src="https://cdnjs.cloudflare.com/ajax/libs/react-dom/18.2.0/umd/react-dom.production.min.js"></script>
<script src="/socket.io/socket.io.js"></script>
<script>
const{useState,useEffect,useCallback,useRef,createElement:h}=React;
const e=h; // alias

// NFL Teams
const TMS=[
{id:"ARI",n:"Cardinals",c:"Arizona",cl:"#97233F"},{id:"ATL",n:"Falcons",c:"Atlanta",cl:"#A71930"},
{id:"BAL",n:"Ravens",c:"Baltimore",cl:"#241773"},{id:"BUF",n:"Bills",c:"Buffalo",cl:"#00338D"},
{id:"CAR",n:"Panthers",c:"Carolina",cl:"#0085CA"},{id:"CHI",n:"Bears",c:"Chicago",cl:"#C83803"},
{id:"CIN",n:"Bengals",c:"Cincinnati",cl:"#FB4F14"},{id:"CLE",n:"Browns",c:"Cleveland",cl:"#FF3C00"},
{id:"DAL",n:"Cowboys",c:"Dallas",cl:"#003594"},{id:"DEN",n:"Broncos",c:"Denver",cl:"#FB4F14"},
{id:"DET",n:"Lions",c:"Detroit",cl:"#0076B6"},{id:"GB",n:"Packers",c:"Green Bay",cl:"#203731"},
{id:"HOU",n:"Texans",c:"Houston",cl:"#03202F"},{id:"IND",n:"Colts",c:"Indianapolis",cl:"#002C5F"},
{id:"JAX",n:"Jaguars",c:"Jacksonville",cl:"#006778"},{id:"KC",n:"Chiefs",c:"Kansas City",cl:"#E31837"},
{id:"LV",n:"Raiders",c:"Las Vegas",cl:"#000"},{id:"LAC",n:"Chargers",c:"Los Angeles",cl:"#0080C6"},
{id:"LAR",n:"Rams",c:"Los Angeles",cl:"#003594"},{id:"MIA",n:"Dolphins",c:"Miami",cl:"#008E97"},
{id:"MIN",n:"Vikings",c:"Minnesota",cl:"#4F2683"},{id:"NE",n:"Patriots",c:"New England",cl:"#002244"},
{id:"NO",n:"Saints",c:"New Orleans",cl:"#D3BC8D"},{id:"NYG",n:"Giants",c:"New York",cl:"#0B2265"},
{id:"NYJ",n:"Jets",c:"New York",cl:"#125740"},{id:"PHI",n:"Eagles",c:"Philadelphia",cl:"#004C54"},
{id:"PIT",n:"Steelers",c:"Pittsburgh",cl:"#FFB612"},{id:"SF",n:"49ers",c:"San Francisco",cl:"#AA0000"},
{id:"SEA",n:"Seahawks",c:"Seattle",cl:"#002244"},{id:"TB",n:"Buccaneers",c:"Tampa Bay",cl:"#D50A0A"},
{id:"TEN",n:"Titans",c:"Tennessee",cl:"#0C2340"},{id:"WAS",n:"Commanders",c:"Washington",cl:"#5A1414"},
];
const tm=id=>TMS.find(t=>t.id===id)||{id,n:id,c:id,cl:"#888"};
const AC=["#00e68a","#4488ff","#ffd700","#ff4466","#ff8844","#aa66ff","#44dddd","#ff66aa"];
const PC={QB:"#ff4466",RB:"#4488ff",WR:"#00e68a",TE:"#ffd700"};

// Socket
const socket=io();

// ━━━ MAIN APP ━━━
function App(){
  const[scr,setScr]=useState("home");
  const[room,setRoom]=useState(null);
  const[myId,setMyId]=useState(null);
  const[err,setErr]=useState(null);
  const[toast,setToast]=useState(null);
  const[timer,setTimer]=useState(60);
  const[confetti,setConf]=useState(false);

  const msg=useCallback(m=>{setToast(m);setTimeout(()=>setToast(null),3e3);},[]);

  useEffect(()=>{
    socket.on("room:update",r=>{setRoom(r);});
    socket.on("timer:tick",t=>{setTimer(t);});
    socket.on("kicked",()=>{setScr("home");setRoom(null);setMyId(null);msg("You were removed.");});
    socket.on("toast",m=>{msg(m);});
    socket.on("td:scored",()=>{setConf(true);setTimeout(()=>setConf(false),4e3);});
    return()=>{socket.off("room:update");socket.off("timer:tick");socket.off("kicked");socket.off("toast");socket.off("td:scored");};
  },[]);

  const create=name=>{
    socket.emit("room:create",{name},(res)=>{
      if(res.ok){setMyId(res.mgrId);setScr("lobby");setErr(null);}
      else setErr(res.err);
    });
  };
  const join=(code,name)=>{
    socket.emit("room:join",{code,name},(res)=>{
      if(res.ok){setMyId(res.mgrId);setScr("lobby");setErr(null);}
      else setErr(res.err);
    });
  };
  const leave=()=>{socket.disconnect();socket.connect();setScr("home");setRoom(null);setMyId(null);};

  const isA=room?.mgrs.find(m=>m.id===myId)?.admin||false;
  const me=room?.mgrs.find(m=>m.id===myId);

  let content;
  if(scr==="home") content=h(Home,{onCreate:create,onJoin:join,err,setErr});
  else if(scr==="teams") content=h(Teams,{onPick:(hh,aa)=>{socket.emit("teams:select",{homeId:hh,awayId:aa});setScr("lobby");msg("Teams locked!");},onBack:()=>setScr("lobby"),msg});
  else if(room?.phase==="lobby") content=h(Lobby,{room,myId,isA,leave,msg,next:()=>setScr("teams")});
  else if(room?.phase==="setup") content=h(Setup,{room,myId,isA,leave,msg});
  else if(room?.phase==="draft") content=h(Draft,{room,myId,isA,timer,leave,msg});
  else if(room?.phase==="live") content=h(Live,{room,myId,isA,leave,msg});
  else if(room?.phase==="celeb") content=h(Celeb,{room,myId,isA,leave,confetti});
  else if(room?.phase==="end") content=h(End,{room,myId,leave});
  else content=h(Home,{onCreate:create,onJoin:join,err,setErr});

  return h("div",{className:"scr"},
    content,
    confetti&&h(Confetti),
    toast&&h("div",{className:"toast"},toast)
  );
}

// ━━━ HOME ━━━
function Home({onCreate,onJoin,err,setErr}){
  const[m,setM]=useState(null);
  const[n,sN]=useState("");
  const[c,sC]=useState("");
  return h("div",{className:"scr",style:{justifyContent:"center"}},
    h("div",{style:{textAlign:"center",marginBottom:40}},
      h("div",{className:"brand",style:{fontSize:64,letterSpacing:6}},
        h("span",{style:{color:"#00e68a"}},"TD")," DRAFT"),
      h("div",{style:{fontSize:11,color:"#8888aa",letterSpacing:3,marginTop:8}},"DRAFT PLAYERS · SCORE TOUCHDOWNS · WIN TOKENS"),
      h("div",{style:{fontSize:28,marginTop:16}},"🏈")
    ),
    !m&&h("div",{style:{display:"flex",flexDirection:"column",gap:12}},
      h("button",{className:"btn btn-p",onClick:()=>{setM("c");setErr(null);}},"🏈 CREATE ROOM"),
      h("button",{className:"btn btn-s",onClick:()=>{setM("j");setErr(null);}},"JOIN ROOM")),
    m==="c"&&h("div",{style:{display:"flex",flexDirection:"column",gap:14}},
      h("div",null,h("div",{className:"lbl"},"YOUR NAME"),h("input",{value:n,onChange:ev=>sN(ev.target.value),placeholder:"Display name",autoFocus:true,maxLength:20,onKeyDown:ev=>ev.key==="Enter"&&n.trim()&&onCreate(n.trim())})),
      err&&h("div",{className:"err"},err),
      h("button",{className:"btn btn-p",onClick:()=>n.trim()&&onCreate(n.trim()),disabled:!n.trim()},"CREATE"),
      h("button",{className:"btn btn-s",onClick:()=>{setM(null);sN("");}},"BACK")),
    m==="j"&&h("div",{style:{display:"flex",flexDirection:"column",gap:14}},
      h("div",null,h("div",{className:"lbl"},"ROOM CODE"),h("input",{value:c,onChange:ev=>sC(ev.target.value.toUpperCase().replace(/[^A-Z0-9]/g,"").slice(0,4)),placeholder:"XKFG",autoFocus:true,style:{fontFamily:"'Bebas Neue',Impact",fontSize:28,textAlign:"center",letterSpacing:10}})),
      h("div",null,h("div",{className:"lbl"},"YOUR NAME"),h("input",{value:n,onChange:ev=>sN(ev.target.value),placeholder:"Display name",maxLength:20,onKeyDown:ev=>ev.key==="Enter"&&n.trim()&&c.length===4&&onJoin(c,n.trim())})),
      err&&h("div",{className:"err"},err),
      h("button",{className:"btn btn-p",onClick:()=>n.trim()&&c.length===4&&onJoin(c,n.trim()),disabled:!n.trim()||c.length!==4},"JOIN"),
      h("button",{className:"btn btn-s",onClick:()=>{setM(null);sN("");sC("");}},"BACK"))
  );
}

// ━━━ LOBBY ━━━
function Lobby({room,myId,isA,leave,msg,next}){
  const[cp,sCp]=useState(false);
  const me=room.mgrs.find(m=>m.id===myId);
  return h("div",{className:"scr"},
    h(Hdr,{isA,name:me?.name,leave}),
    h("div",{style:{textAlign:"center",padding:20,background:"linear-gradient(135deg,#12121a,#1a1a2e)",border:"1px dashed #3d3d5c",borderRadius:12,cursor:"pointer"},onClick:()=>{navigator.clipboard?.writeText(room.code);sCp(true);setTimeout(()=>sCp(false),2e3);}},
      h("div",{style:{fontSize:9,letterSpacing:2,color:"#8888aa",fontWeight:600,marginBottom:4}},cp?"✓ COPIED":"ROOM CODE · TAP TO COPY"),
      h("div",{className:"brand",style:{fontSize:56,letterSpacing:14,color:"#00e68a",lineHeight:1}},room.code)),
    h("div",{style:{marginTop:16}},
      h("div",{className:"sh"},h("span",{className:"brand",style:{fontSize:18,letterSpacing:2}},"PLAYERS"),h("span",{style:{fontFamily:"monospace",fontSize:12,color:"#8888aa"}},room.mgrs.length+"/8")),
      room.mgrs.map((m,i)=>h(MgrRow,{key:m.id,m,i,myId,isA,onKick:()=>{socket.emit("mgr:kick",{targetId:m.id});msg(m.name+" removed");}}))
    ),
    h("div",{style:{marginTop:"auto",paddingTop:20}},
      isA?h("div",null,
        h("div",{style:{fontSize:12,color:"#8888aa",textAlign:"center",marginBottom:10}},"When everyone's in, select the NFL teams."),
        h("button",{className:"btn btn-p",onClick:next,disabled:room.mgrs.length<2},"🏈 SELECT TEAMS →"))
      :h(Wait,{t:"Waiting for admin to select teams"}))
  );
}

// ━━━ TEAM PICKER ━━━
function Teams({onPick,onBack,msg}){
  const[hm,sH]=useState(null);const[aw,sA]=useState(null);const[step,sS]=useState("h");const[q,sQ]=useState("");
  const ts=TMS.filter(t=>{if(q&&!(t.c+" "+t.n).toLowerCase().includes(q.toLowerCase()))return false;if(step==="a"&&hm&&t.id===hm.id)return false;return true;});
  const pick=t=>{if(step==="h"){sH(t);sS("a");sQ("");msg("Home: "+t.n);}else{sA(t);sS("ok");msg("Away: "+t.n);}};
  return h("div",{className:"scr"},
    h("div",{style:{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:12}},
      h("div",null,h("div",{className:"brand",style:{fontSize:26}},h("span",{style:{color:"#00e68a"}},"TD")," DRAFT"),h("div",{style:{fontSize:9,color:"#555570",letterSpacing:1,fontWeight:600}},"SELECT TEAMS")),
      h("button",{className:"btn btn-s btn-sm",onClick:onBack},"← BACK")),
    h("div",{style:{display:"flex",gap:8,marginBottom:12}},
      h(TChip,{t:hm,l:"HOME",onClick:()=>{sH(null);sA(null);sS("h");}}),
      h("div",{className:"brand",style:{display:"flex",alignItems:"center",fontSize:16,color:"#555570"}},"VS"),
      h(TChip,{t:aw,l:"AWAY",onClick:()=>{sA(null);sS("a");}})),
    step!=="ok"?h("div",{style:{flex:1,display:"flex",flexDirection:"column"}},
      h("div",{style:{textAlign:"center",fontSize:12,color:"#8888aa",marginBottom:8}},step==="h"?"Select HOME team":"Select AWAY team"),
      h("input",{placeholder:"Search...",value:q,onChange:ev=>sQ(ev.target.value),style:{marginBottom:8,fontSize:13,padding:"8px 10px"}}),
      h("div",{style:{flex:1,overflowY:"auto",display:"grid",gridTemplateColumns:"1fr 1fr",gap:5}},
        ts.map(t=>h("button",{key:t.id,onClick:()=>pick(t),style:{display:"flex",alignItems:"center",gap:8,padding:8,background:"#12121a",border:"1px solid "+t.cl+"44",borderRadius:8,cursor:"pointer",textAlign:"left"}},
          h("div",{style:{width:28,height:28,borderRadius:6,background:t.cl,display:"flex",alignItems:"center",justifyContent:"center",fontFamily:"'Bebas Neue',Impact",fontSize:10,color:"#fff",fontWeight:700,flexShrink:0}},t.id),
          h("div",null,h("div",{style:{fontSize:9,color:"#8888aa"}},t.c),h("div",{style:{fontWeight:700,fontSize:12,color:"#f0f0f5"}},t.n))
        ))))
    :h("div",{style:{flex:1,display:"flex",flexDirection:"column",justifyContent:"center",alignItems:"center",gap:20}},
      h("div",{style:{fontSize:11,letterSpacing:3,color:"#8888aa",fontWeight:600}},"TONIGHT'S MATCHUP"),
      h("div",{style:{display:"flex",alignItems:"center",gap:14}},
        h(TBadge,{t:hm,l:"HOME"}),h("div",{className:"brand",style:{fontSize:24,color:"#555570"}},"VS"),h(TBadge,{t:aw,l:"AWAY"})),
      h("button",{className:"btn btn-p",onClick:()=>onPick(hm.id,aw.id)},"✓ LOCK IN TEAMS"),
      h("button",{className:"btn btn-s",onClick:()=>{sH(null);sA(null);sS("h");}},"CHANGE"))
  );
}

// ━━━ SETUP (Tokens) ━━━
function Setup({room,myId,isA,leave,msg}){
  const[gt,sGt]=useState(null);const[ga,sGa]=useState("");
  const me=room.mgrs.find(m=>m.id===myId);
  const ht=tm(room.ht),at=tm(room.at),ante=room.ante;
  const ok=room.mgrs.every(m=>m.tk>=ante)||ante===0;
  const doGrant=()=>{const v=parseInt(ga);if(!v||!gt)return;socket.emit("tokens:grant",{targetId:gt.id,amount:v});msg((v>0?"+":"")+v+" → "+gt.name);sGt(null);sGa("");};
  return h("div",{className:"scr"},
    h(Hdr,{isA,name:me?.name,tk:me?.tk,leave}),
    h("div",{style:{display:"flex",alignItems:"center",justifyContent:"center",gap:8,marginBottom:10}},
      h("span",{className:"brand",style:{fontSize:15,color:ht.cl}},ht.n),h("span",{className:"brand",style:{fontSize:13,color:"#555570"}},"VS"),h("span",{className:"brand",style:{fontSize:15,color:at.cl}},at.n)),
    h("div",{className:"card",style:{marginBottom:10}},
      h("div",{style:{display:"flex",justifyContent:"space-between"}},
        h("div",null,h("div",{className:"lbl"},"ANTE"),h("div",{className:"brand",style:{fontSize:24,color:"#ffd700"}},ante+" 🪙")),
        h("div",{style:{textAlign:"right"}},h("div",{className:"lbl"},"POT"),h("div",{className:"brand",style:{fontSize:24,color:"#00e68a"}},(ante*room.mgrs.length)+" 🪙"))),
      isA&&h("div",{style:{display:"flex",gap:4,marginTop:8}},[1,2,5,10].map(v=>h("button",{key:v,className:"chip",onClick:()=>{socket.emit("ante:set",{value:v});msg("Ante → "+v);},style:{flex:1,background:ante===v?"#ffd700":"#1a1a26",color:ante===v?"#0a0a0f":"#8888aa",fontWeight:700}},v)))),
    h("div",{style:{flex:1,overflowY:"auto"}},
      h("div",{className:"sh"},h("span",{className:"brand",style:{fontSize:18,letterSpacing:2}},"BALANCES")),
      room.mgrs.map((m,i)=>{const fine=m.tk>=ante||ante===0;return h("div",{key:m.id,style:{display:"flex",alignItems:"center",gap:8,padding:"7px 10px",background:"#12121a",border:"1px solid "+(fine?"#2a2a3d":"rgba(255,68,102,0.3)"),borderRadius:8,marginBottom:3}},
        h("div",{className:"av",style:{width:28,height:28,fontSize:12,background:AC[i%8]}},m.name[0].toUpperCase()),
        h("div",{style:{flex:1}},h("div",{style:{fontWeight:600,fontSize:12}},m.name,m.id===myId&&h("span",{style:{color:"#555570",fontSize:10,marginLeft:3}},"(you)")),!fine&&h("div",{style:{fontSize:9,color:"#ff4466"}},"Needs "+(ante-m.tk))),
        h("span",{className:"brand",style:{fontSize:18,color:fine?"#ffd700":"#ff4466"}},m.tk),
        isA&&h("button",{style:{borderRadius:6,border:"1px solid #2a2a3d",background:"#1a1a26",width:24,height:24,display:"flex",alignItems:"center",justifyContent:"center",cursor:"pointer",fontSize:13,color:"#00e68a"},onClick:()=>{sGt(m);sGa("");}},"+")
      );})),
    isA&&h("div",{style:{paddingTop:6}},h("div",{style:{display:"flex",gap:5,justifyContent:"center"}},[10,20,50].map(v=>h("button",{key:v,className:"chip",onClick:()=>{socket.emit("tokens:grantAll",{amount:v});msg("+"+v+" all");},style:{background:"#1a1a26",color:"#ffd700",border:"1px solid #2a2a3d",fontWeight:700}},"+"+v+" all")))),
    h("div",{style:{paddingTop:8}},
      !ok&&ante>0&&h("div",{className:"err",style:{marginBottom:6,fontSize:11}},"⚠️ Some players can't cover ante"),
      isA?h("div",null,
        h("button",{className:"btn btn-p",onClick:()=>socket.emit("draft:start"),disabled:!ok&&ante>0},"🏈 START DRAFT →"),
        h("button",{className:"btn btn-s",style:{marginTop:6},onClick:()=>socket.emit("teams:change")},"← CHANGE TEAMS"))
      :h(Wait,{t:me?.tk>=ante?"Ready — waiting for admin":"Waiting for tokens..."})),
    gt&&h(Modal,{onClose:()=>sGt(null)},
      h("h3",{className:"brand",style:{fontSize:22,marginBottom:12,letterSpacing:1}},"Grant Tokens"),
      h("div",{style:{display:"flex",alignItems:"center",gap:8,marginBottom:12,padding:"8px 10px",background:"#0f0f18",borderRadius:8}},
        h("div",{className:"av",style:{width:32,height:32,fontSize:15,background:AC[room.mgrs.indexOf(gt)%8]}},gt.name[0].toUpperCase()),
        h("div",null,h("div",{style:{fontWeight:600,fontSize:13}},gt.name),h("div",{style:{fontSize:11,color:"#ffd700"}},gt.tk+" 🪙"))),
      h("div",null,h("div",{className:"lbl"},"AMOUNT"),h("input",{value:ga,onChange:ev=>sGa(ev.target.value.replace(/[^0-9-]/g,"").slice(0,5)),placeholder:"0",autoFocus:true,style:{textAlign:"center",fontFamily:"monospace",fontSize:22},onKeyDown:ev=>ev.key==="Enter"&&doGrant()})),
      h("div",{style:{display:"flex",gap:5,marginTop:10,flexWrap:"wrap",justifyContent:"center"}},[5,10,20,50,-5,-10].map(v=>h("button",{key:v,className:"chip",onClick:()=>sGa(String(v)),style:{background:ga===String(v)?(v>0?"#00e68a":"#ff4466"):"#1a1a26",color:ga===String(v)?"#0a0a0f":(v>0?"#00e68a":"#ff4466"),fontWeight:700}},(v>0?"+":"")+v))),
      h("div",{style:{display:"flex",gap:8,marginTop:16}},h("button",{className:"btn btn-s",style:{flex:1},onClick:()=>sGt(null)},"CANCEL"),h("button",{className:"btn btn-p",style:{flex:1},onClick:doGrant,disabled:!ga||parseInt(ga)===0},"GRANT")))
  );
}

// ━━━ DRAFT ━━━
function Draft({room,myId,isA,timer,leave,msg}){
  const d=room.ds;if(!d)return null;
  const me=room.mgrs.find(m=>m.id===myId);
  const cid=d.ord[d.ci];const cur=room.mgrs.find(m=>m.id===cid);
  const myTurn=cid===myId;const side=d.side;
  const at=tm(side==="home"?room.ht:room.at);
  const roster=side==="home"?room.hr:room.ar;
  const drafted=room.mgrs.map(m=>side==="home"?m.hp:m.ap).filter(Boolean).map(p=>p.name);
  const avail=(roster||[]).filter(p=>!drafted.includes(p.name));
  return h("div",{className:"scr"},
    h(Hdr,{isA,name:me?.name,tk:me?.tk,leave}),
    h("div",{style:{background:at.cl+"22",border:"1px solid "+at.cl+"44",borderRadius:10,padding:10,marginBottom:10,textAlign:"center"}},
      h("div",{style:{fontSize:8,letterSpacing:2,color:"#8888aa",fontWeight:600}},"PHASE "+d.ph+" — "+side.toUpperCase()+" DRAFT"),
      h("div",{className:"brand",style:{fontSize:20,color:at.cl}},at.c+" "+at.n),
      h("div",{style:{fontSize:10,color:"#8888aa"}},"Round "+room.rnd+" · Pot: "+room.pot+" 🪙")),
    h("div",{style:{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:10,padding:"8px 12px",background:myTurn?"rgba(0,230,138,0.1)":"#12121a",border:"1px solid "+(myTurn?"#00e68a44":"#2a2a3d"),borderRadius:10}},
      h("div",null,h("div",{style:{fontSize:9,letterSpacing:2,color:"#8888aa",fontWeight:600}},"NOW PICKING"),
        h("div",{style:{fontWeight:700,fontSize:15,color:myTurn?"#00e68a":"#f0f0f5"}},cur?.name+(myTurn?" (YOU)":"")),
        h("div",{style:{fontSize:10,color:"#555570"}},"Pick "+(d.ci+1)+"/"+d.ord.length)),
      h("div",{style:{textAlign:"center"}},h("div",{className:"brand",style:{fontSize:36,color:timer<=10?"#ff4466":timer<=20?"#ffd700":"#f0f0f5",lineHeight:1}},timer),
        h("div",{style:{fontSize:8,letterSpacing:2,color:"#555570",fontWeight:600}},"SEC"))),
    h("div",{style:{display:"flex",gap:3,marginBottom:10,overflowX:"auto"}},
      d.ord.map((id,i)=>{const m=room.mgrs.find(x=>x.id===id);const pk=side==="home"?m?.hp:m?.ap;
        return h("div",{key:id,style:{padding:"3px 8px",borderRadius:6,fontSize:10,fontWeight:600,whiteSpace:"nowrap",
          background:i===d.ci?"#00e68a":pk?"#1a1a26":"#12121a",color:i===d.ci?"#0a0a0f":pk?"#555570":"#f0f0f5",
          border:"1px solid "+(i===d.ci?"#00e68a":"#2a2a3d")}},(m?.name||"").slice(0,7)+(pk?" ✓":""));})),
    h("div",{style:{flex:1,overflowY:"auto"}},
      avail.map((p,i)=>h("div",{key:p.name,onClick:()=>myTurn&&socket.emit("draft:pick",{player:p}),style:{display:"flex",alignItems:"center",gap:8,padding:"8px 10px",background:i%2===0?"#12121a":"#0f0f18",borderRadius:6,marginBottom:2,cursor:myTurn?"pointer":"default",opacity:myTurn?1:0.5}},
        h("div",{style:{width:24,height:24,borderRadius:5,background:PC[p.pos]+"22",border:"1px solid "+PC[p.pos]+"44",display:"flex",alignItems:"center",justifyContent:"center",fontFamily:"monospace",fontSize:8,fontWeight:700,color:PC[p.pos]}},p.pos),
        h("div",{style:{flex:1,fontWeight:600,fontSize:12}},p.name),
        h("div",{style:{fontSize:10,color:"#555570",fontFamily:"monospace"}},"#"+p.num),
        myTurn&&h("div",{style:{fontSize:10,color:"#00e68a",fontWeight:700}},"PICK"))))
  );
}

// ━━━ LIVE DASHBOARD ━━━
function Live({room,myId,isA,leave,msg}){
  const[tf,sTf]=useState(null);const[hist,sHist]=useState(false);
  const me=room.mgrs.find(m=>m.id===myId);
  const ht=tm(room.ht),at=tm(room.at);
  return h("div",{className:"scr"},
    h(Hdr,{isA,name:me?.name,tk:me?.tk,leave}),
    h("div",{className:"card",style:{marginBottom:10}},
      h("div",{style:{display:"flex",justifyContent:"space-between",alignItems:"center"}},
        h("div",{className:"brand",style:{fontSize:15,color:ht.cl}},ht.n),
        h("div",{style:{textAlign:"center"}},h("div",{style:{fontSize:8,letterSpacing:2,color:"#8888aa",fontWeight:600}},"R"+room.rnd+" POT"),h("div",{className:"brand",style:{fontSize:24,color:"#00e68a"}},room.pot+" 🪙")),
        h("div",{className:"brand",style:{fontSize:15,color:at.cl}},at.n))),
    h("div",{style:{flex:1,overflowY:"auto"}},
      h("div",{className:"sh"},h("span",{className:"brand",style:{fontSize:18,letterSpacing:2}},"PICKS"),
        h("button",{className:"chip",style:{fontSize:9,padding:"3px 8px"},onClick:()=>sHist(true)},"📜 LOG")),
      room.mgrs.map((m,i)=>h("div",{key:m.id,style:{display:"flex",alignItems:"center",gap:6,padding:"6px 8px",background:"#12121a",borderRadius:8,marginBottom:3,border:"1px solid "+(m.id===myId?"#00e68a33":"#2a2a3d")}},
        h("div",{className:"av",style:{width:26,height:26,fontSize:11,background:AC[i%8]}},m.name[0].toUpperCase()),
        h("div",{style:{flex:1,minWidth:0}},h("div",{style:{fontWeight:600,fontSize:11}},m.name,m.id===myId&&h("span",{style:{color:"#555570",fontSize:9,marginLeft:3}},"(you)"))),
        h(PBadge,{p:m.hp,c:ht.cl}),h(PBadge,{p:m.ap,c:at.cl}),
        h("span",{style:{fontFamily:"monospace",fontSize:11,color:"#ffd700",minWidth:24,textAlign:"right"}},m.tk)))),
    isA&&!tf&&h("div",{style:{paddingTop:10}},
      h("div",{style:{display:"flex",gap:6,marginBottom:6}},
        h("button",{onClick:()=>sTf({s:"ask",side:"home"}),style:{flex:1,padding:"14px 6px",borderRadius:10,border:"2px solid "+ht.cl,background:ht.cl+"22",cursor:"pointer",textAlign:"center"}},
          h("div",{className:"brand",style:{fontSize:18,color:ht.cl}},ht.n),h("div",{style:{fontSize:10,color:"#8888aa"}},"TD 🏈")),
        h("button",{onClick:()=>sTf({s:"ask",side:"away"}),style:{flex:1,padding:"14px 6px",borderRadius:10,border:"2px solid "+at.cl,background:at.cl+"22",cursor:"pointer",textAlign:"center"}},
          h("div",{className:"brand",style:{fontSize:18,color:at.cl}},at.n),h("div",{style:{fontSize:10,color:"#8888aa"}},"TD 🏈"))),
      h("button",{className:"btn btn-d",onClick:()=>socket.emit("game:end")},"END GAME")),
    !isA&&h(Wait,{t:"Watching for touchdowns..."}),
    // TD Step 1
    tf?.s==="ask"&&h(Modal,{onClose:()=>sTf(null)},
      h("h3",{className:"brand",style:{fontSize:22,marginBottom:12}},(tf.side==="home"?ht.n:at.n)+" Touchdown?"),
      h("div",{style:{fontSize:13,color:"#8888aa",marginBottom:16}},"Confirm "+( tf.side==="home"?ht.n:at.n)+" scored a TD?"),
      h("div",{style:{display:"flex",gap:8}},h("button",{className:"btn btn-s",style:{flex:1},onClick:()=>sTf(null)},"CANCEL"),h("button",{className:"btn btn-p",style:{flex:1},onClick:()=>sTf({s:"who",side:tf.side})},"YES"))),
    // TD Step 2
    tf?.s==="who"&&h(Modal,{onClose:()=>sTf(null)},
      h("h3",{className:"brand",style:{fontSize:22,marginBottom:12}},"Who Scored?"),
      h("div",{style:{fontSize:11,color:"#8888aa",marginBottom:12}},(tf.side==="home"?ht.n:at.n)+" TD — select scorer:"),
      room.mgrs.map((m,i)=>{const pk=tf.side==="home"?m.hp:m.ap;if(!pk)return null;
        return h("button",{key:m.id,onClick:()=>sTf({...tf,s:"ok",mid:m.id,pl:pk}),style:{display:"flex",alignItems:"center",gap:8,padding:"8px 12px",background:"#0f0f18",border:"1px solid #2a2a3d",borderRadius:8,marginBottom:4,cursor:"pointer",width:"100%",textAlign:"left"}},
          h("div",{className:"av",style:{width:28,height:28,fontSize:12,background:AC[i%8]}},m.name[0].toUpperCase()),
          h("div",{style:{flex:1}},h("div",{style:{fontWeight:600,fontSize:12}},m.name),h("div",{style:{fontSize:10,color:PC[pk.pos]}},pk.pos+" — "+pk.name)),
          h("div",{style:{fontSize:10,color:"#00e68a"}},"SELECT"));}),
      h("button",{className:"btn btn-s",style:{marginTop:10},onClick:()=>sTf(null)},"CANCEL")),
    // TD Step 3
    tf?.s==="ok"&&h(Modal,{onClose:()=>sTf(null)},
      h("h3",{className:"brand",style:{fontSize:22,marginBottom:12}},"Confirm TD"),
      h("div",{style:{textAlign:"center",padding:"16px 0"}},
        h("div",{style:{fontSize:14,marginBottom:6}},"🏈"),
        h("div",{className:"brand",style:{fontSize:20,color:"#00e68a"}},tf.pl.name),
        h("div",{style:{fontSize:12,color:"#8888aa",marginTop:4}},"scored a touchdown!"),
        h("div",{className:"brand",style:{fontSize:16,color:"#ffd700",marginTop:10}},(room.mgrs.find(m=>m.id===tf.mid)?.name||"")+" wins "+room.pot+" 🪙")),
      h("div",{style:{display:"flex",gap:8}},h("button",{className:"btn btn-s",style:{flex:1},onClick:()=>sTf(null)},"CANCEL"),
        h("button",{className:"btn btn-p",style:{flex:1},onClick:()=>{socket.emit("td:confirm",{side:tf.side,mgrId:tf.mid,player:tf.pl});sTf(null);}},"✓ CONFIRM"))),
    // History
    hist&&h(Modal,{onClose:()=>sHist(false)},
      h("h3",{className:"brand",style:{fontSize:22,marginBottom:12}},"Game Log"),
      room.hist.length===0?h("div",{style:{color:"#555570",textAlign:"center",padding:16}},"No TDs yet"):
      room.hist.map((hh,i)=>h("div",{key:i,style:{padding:"6px 10px",background:"#0f0f18",borderRadius:6,marginBottom:3,fontSize:11}},
        h("div",{style:{display:"flex",justifyContent:"space-between"}},h("span",{style:{fontWeight:600}},"R"+hh.rnd),h("span",{style:{color:"#ffd700",fontWeight:700}},hh.pot+" 🪙")),
        h("div",{style:{color:"#8888aa"}},hh.team+" — "+hh.player),h("div",{style:{color:"#00e68a"}},"→ "+hh.winner))),
      h("button",{className:"btn btn-s",style:{marginTop:10},onClick:()=>sHist(false)},"CLOSE"))
  );
}

// ━━━ CELEBRATION ━━━
function Celeb({room,myId,isA,leave,confetti}){
  const info=room.tdi;const me=room.mgrs.find(m=>m.id===myId);const won=room.lw===myId;
  return h("div",{className:"scr",style:{justifyContent:"center",alignItems:"center",textAlign:"center"}},
    h("div",{style:{fontSize:42,marginBottom:6}},"🏈🎉"),
    h("div",{className:"brand",style:{fontSize:32,color:"#00e68a"}},"TOUCHDOWN!"),
    h("div",{style:{fontSize:13,color:"#8888aa",marginBottom:16}},info?.tn),
    h("div",{style:{background:"#12121a",border:"1px solid #2a2a3d",borderRadius:14,padding:20,marginBottom:20,width:"100%",maxWidth:300}},
      h("div",{className:"brand",style:{fontSize:20,color:"#ffd700"}},info?.pn),
      h("div",{style:{fontSize:12,color:"#8888aa",marginTop:2}},"scored the TD"),
      h("div",{style:{height:1,background:"#2a2a3d",margin:"12px 0"}}),
      h("div",{className:"brand",style:{fontSize:16,color:won?"#00e68a":"#f0f0f5"}},info?.wn+" wins "+info?.pot+" 🪙"),
      won&&h("div",{style:{fontSize:13,color:"#00e68a",marginTop:6,fontWeight:700}},"🎉 That's you!")),
    h("div",{style:{fontSize:11,color:"#555570",marginBottom:12}},"Balance: ",h("span",{style:{color:"#ffd700",fontWeight:700}},me?.tk+" 🪙")),
    isA?h("div",{style:{width:"100%"}},
      h("button",{className:"btn btn-p",onClick:()=>socket.emit("draft:start",{redraft:true,side:info?.side,winnerId:room.lw})},"🏈 REDRAFT ("+info?.tn+") →"),
      h("div",{style:{fontSize:10,color:"#555570",marginTop:6,textAlign:"center"}},"Only "+info?.side+" side redrafted"))
    :h(Wait,{t:"Waiting for redraft..."})
  );
}

// ━━━ END GAME ━━━
function End({room,myId,leave}){
  const sorted=[...room.mgrs].sort((a,b)=>b.tk-a.tk);
  return h("div",{className:"scr",style:{justifyContent:"center"}},
    h("div",{style:{textAlign:"center",marginBottom:20}},
      h("div",{style:{fontSize:28}},"🏆"),
      h("div",{className:"brand",style:{fontSize:32,color:"#ffd700",marginTop:6}},"GAME OVER"),
      h("div",{style:{fontSize:12,color:"#8888aa"}},room.rnd+" rounds")),
    h("div",{style:{background:"#12121a",border:"1px solid #2a2a3d",borderRadius:14,padding:14,marginBottom:16}},
      sorted.map((m,i)=>h("div",{key:m.id,style:{display:"flex",alignItems:"center",gap:8,padding:"8px 0",borderBottom:i<sorted.length-1?"1px solid #2a2a3d":"none"}},
        h("div",{className:"brand",style:{fontSize:20,color:i===0?"#ffd700":i===1?"#A5ACAF":"#555570",width:24,textAlign:"center"}},i+1),
        h("div",{className:"av",style:{width:30,height:30,fontSize:13,background:AC[room.mgrs.indexOf(m)%8]}},m.name[0].toUpperCase()),
        h("div",{style:{flex:1,fontWeight:600,fontSize:13}},m.name,m.id===myId&&h("span",{style:{color:"#555570",fontSize:10,marginLeft:3}},"(you)")),
        h("span",{className:"brand",style:{fontSize:20,color:"#ffd700"}},m.tk)))),
    room.hist.length>0&&h("div",{style:{background:"#12121a",border:"1px solid #2a2a3d",borderRadius:14,padding:14,marginBottom:16}},
      h("div",{className:"brand",style:{fontSize:16,marginBottom:8}},"GAME LOG"),
      room.hist.map((hh,i)=>h("div",{key:i,style:{fontSize:11,color:"#8888aa",padding:"3px 0"}},
        h("span",{style:{color:"#f0f0f5",fontWeight:600}},"R"+hh.rnd)," ",hh.team," — ",hh.player," → ",h("span",{style:{color:"#00e68a"}},hh.winner)," ",h("span",{style:{color:"#ffd700"}},"+"+hh.pot)))),
    h("button",{className:"btn btn-p",onClick:leave},"🏈 NEW GAME")
  );
}

// ━━━ SHARED ━━━
function Hdr({isA,name,tk,leave}){
  return h("div",{style:{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:14}},
    h("div",null,h("div",{className:"brand",style:{fontSize:26}},h("span",{style:{color:"#00e68a"}},"TD")," DRAFT"),
      h("div",{style:{fontSize:9,color:"#555570",marginTop:2,letterSpacing:1,fontWeight:600}},(isA?"👑 ADMIN":"MANAGER")+" · "+name)),
    h("div",{style:{display:"flex",gap:5,alignItems:"center"}},
      tk!=null&&h("div",{style:{background:"#12121a",border:"1px solid #2a2a3d",borderRadius:7,padding:"3px 8px",display:"flex",alignItems:"center",gap:3}},
        h("span",{style:{fontSize:11}},"🪙"),h("span",{className:"brand",style:{fontSize:15,color:"#ffd700"}},tk)),
      h("button",{className:"btn btn-s btn-sm",onClick:leave},"LEAVE")));
}

function MgrRow({m,i,myId,isA,onKick}){
  return h("div",{style:{display:"flex",alignItems:"center",gap:8,padding:"8px 12px",background:"#12121a",border:"1px solid "+(m.id===myId?"#00e68a33":"#2a2a3d"),borderRadius:8,marginBottom:3,opacity:m.conn?1:0.4}},
    h("div",{className:"av",style:{width:30,height:30,fontSize:13,background:AC[i%8]}},m.name[0].toUpperCase()),
    h("div",{style:{flex:1}},h("div",{style:{fontWeight:600,fontSize:12}},m.name,m.id===myId&&h("span",{style:{color:"#555570",fontSize:10,marginLeft:3}},"(you)")),
      h("div",{style:{fontSize:9,color:m.conn?"#00e68a":"#ff4466"}},m.conn?"● Connected":"● Offline")),
    m.admin&&h("span",{style:{fontSize:8,fontWeight:700,letterSpacing:1,padding:"2px 8px",borderRadius:5,background:"rgba(0,230,138,0.12)",color:"#00e68a"}},"ADMIN"),
    isA&&!m.admin&&h("button",{style:{borderRadius:6,border:"1px solid #2a2a3d",background:"#1a1a26",width:22,height:22,display:"flex",alignItems:"center",justifyContent:"center",cursor:"pointer",fontSize:10,color:"#ff4466"},onClick:onKick},"✕"));
}

function PBadge({p,c}){
  if(!p)return h("div",{style:{padding:"2px 6px",borderRadius:5,background:"#1a1a26",border:"1px solid #2a2a3d",fontSize:9,color:"#555570"}},"—");
  return h("div",{style:{padding:"2px 6px",borderRadius:5,background:c+"22",border:"1px solid "+c+"44",fontSize:9,color:"#f0f0f5",maxWidth:80,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}},
    h("span",{style:{color:PC[p.pos],fontWeight:700,marginRight:2}},p.pos),p.name.split(" ").pop());
}

function TChip({t,l,onClick}){
  return h("div",{style:{padding:"8px 10px",borderRadius:10,textAlign:"center",flex:1,border:"2px solid "+(t?t.cl:"#2a2a3d"),background:t?t.cl+"22":"#12121a",cursor:t?"pointer":"default"},onClick:()=>t&&onClick?.()},
    h("div",{style:{fontSize:8,letterSpacing:2,color:"#8888aa",fontWeight:600}},l),
    h("div",{className:"brand",style:{fontSize:16,color:t?t.cl:"#555570"}},t?t.c+" "+t.n:"Select..."));
}

function TBadge({t,l}){
  return h("div",{style:{textAlign:"center"}},
    h("div",{style:{width:56,height:56,borderRadius:12,background:t.cl,display:"flex",alignItems:"center",justifyContent:"center",fontFamily:"'Bebas Neue',Impact",fontSize:16,color:"#fff",margin:"0 auto 4px"}},t.id),
    h("div",{className:"brand",style:{fontSize:20,color:t.cl}},t.n),
    h("div",{style:{fontSize:9,letterSpacing:2,color:"#555570"}},l));
}

function Modal({children,onClose}){
  return h("div",{className:"modal-bg",onClick:onClose},h("div",{className:"modal",onClick:ev=>ev.stopPropagation()},children));
}

function Wait({t}){
  return h("div",{style:{textAlign:"center",padding:"20px 0",color:"#8888aa",fontSize:13}},
    h("div",null,t),
    h("div",{style:{display:"inline-flex",gap:4,marginTop:8}},
      h("span",{className:"dot"}),h("span",{className:"dot",style:{animationDelay:"0.2s"}}),h("span",{className:"dot",style:{animationDelay:"0.4s"}})));
}

function Confetti(){
  const cs=["#00e68a","#ffd700","#ff4466","#4488ff","#ff8844","#aa66ff"];
  const ps=Array.from({length:35},(_,i)=>({i,l:Math.random()*100,d:Math.random()*2,c:cs[i%6],sz:3+Math.random()*5}));
  return h("div",{style:{position:"fixed",inset:0,pointerEvents:"none",zIndex:200,overflow:"hidden"}},
    ps.map(p=>h("div",{key:p.i,className:"confetti",style:{left:p.l+"%",top:0,width:p.sz,height:p.sz,background:p.c,animationDelay:p.d+"s",animationDuration:(2+Math.random()*2)+"s"}})));
}

// Mount
ReactDOM.createRoot(document.getElementById("root")).render(h(App));
</script>
</body>
</html>
`;

app.get('/', (_, res) => { res.type('html').send(HTML); });

// ━━━ NFL Rosters (QB/RB/WR/TE only) ━━━
const RD = {
ARI:[["Kyler Murray","QB",1],["James Conner","RB",6],["Trey Benson","RB",23],["Marvin Harrison Jr.","WR",18],["Michael Wilson","WR",14],["Greg Dortch","WR",2],["Trey McBride","TE",85]],
ATL:[["Kirk Cousins","QB",18],["Bijan Robinson","RB",7],["Tyler Allgeier","RB",25],["Drake London","WR",5],["Darnell Mooney","WR",11],["Kyle Pitts","TE",8]],
BAL:[["Lamar Jackson","QB",8],["Derrick Henry","RB",22],["Justice Hill","RB",43],["Zay Flowers","WR",4],["Rashod Bateman","WR",7],["Mark Andrews","TE",89],["Isaiah Likely","TE",80]],
BUF:[["Josh Allen","QB",17],["James Cook","RB",4],["Ray Davis","RB",22],["Keon Coleman","WR",0],["Khalil Shakir","WR",10],["Dalton Kincaid","TE",86]],
CAR:[["Bryce Young","QB",9],["Chuba Hubbard","RB",30],["Adam Thielen","WR",19],["Diontae Johnson","WR",5],["Jonathan Mingo","WR",15],["Tommy Tremble","TE",82]],
CHI:[["Caleb Williams","QB",18],["D'Andre Swift","RB",4],["DJ Moore","WR",2],["Keenan Allen","WR",13],["Rome Odunze","WR",15],["Cole Kmet","TE",85]],
CIN:[["Joe Burrow","QB",9],["Joe Mixon","RB",28],["Chase Brown","RB",30],["Ja'Marr Chase","WR",1],["Tee Higgins","WR",5],["Mike Gesicki","TE",88]],
CLE:[["Deshaun Watson","QB",4],["Nick Chubb","RB",24],["Jerome Ford","RB",34],["Amari Cooper","WR",2],["Jerry Jeudy","WR",3],["David Njoku","TE",85]],
DAL:[["Dak Prescott","QB",4],["Rico Dowdle","RB",23],["CeeDee Lamb","WR",88],["Brandin Cooks","WR",3],["Jalen Tolbert","WR",1],["Jake Ferguson","TE",87]],
DEN:[["Bo Nix","QB",10],["Javonte Williams","RB",33],["Courtland Sutton","WR",14],["Marvin Mims Jr.","WR",19],["Adam Trautman","TE",82]],
DET:[["Jared Goff","QB",16],["David Montgomery","RB",5],["Jahmyr Gibbs","RB",26],["Amon-Ra St. Brown","WR",14],["Jameson Williams","WR",9],["Sam LaPorta","TE",87]],
GB:[["Jordan Love","QB",10],["Josh Jacobs","RB",8],["Jayden Reed","WR",11],["Christian Watson","WR",9],["Romeo Doubs","WR",87],["Tucker Kraft","TE",85]],
HOU:[["C.J. Stroud","QB",7],["Joe Mixon","RB",28],["Nico Collins","WR",12],["Stefon Diggs","WR",1],["Tank Dell","WR",3],["Dalton Schultz","TE",86]],
IND:[["Anthony Richardson","QB",5],["Jonathan Taylor","RB",28],["Michael Pittman Jr.","WR",11],["Josh Downs","WR",1],["Mo Alie-Cox","TE",81]],
JAX:[["Trevor Lawrence","QB",16],["Travis Etienne Jr.","RB",1],["Tank Bigsby","RB",4],["Calvin Ridley","WR",0],["Christian Kirk","WR",13],["Evan Engram","TE",17]],
KC:[["Patrick Mahomes","QB",15],["Isiah Pacheco","RB",10],["Rashee Rice","WR",4],["Xavier Worthy","WR",1],["Travis Kelce","TE",87]],
LV:[["Aidan O'Connell","QB",12],["Zamir White","RB",35],["Davante Adams","WR",17],["Jakobi Meyers","WR",16],["Michael Mayer","TE",87]],
LAC:[["Justin Herbert","QB",10],["Gus Edwards","RB",35],["Quentin Johnston","WR",1],["Joshua Palmer","WR",5],["Will Dissly","TE",80]],
LAR:[["Matthew Stafford","QB",9],["Kyren Williams","RB",23],["Cooper Kupp","WR",10],["Puka Nacua","WR",17],["Tyler Higbee","TE",89]],
MIA:[["Tua Tagovailoa","QB",1],["De'Von Achane","RB",28],["Raheem Mostert","RB",31],["Tyreek Hill","WR",10],["Jaylen Waddle","WR",17],["Jonnu Smith","TE",81]],
MIN:[["Sam Darnold","QB",14],["Aaron Jones","RB",33],["Justin Jefferson","WR",18],["Jordan Addison","WR",3],["T.J. Hockenson","TE",87]],
NE:[["Drake Maye","QB",10],["Rhamondre Stevenson","RB",38],["DeMario Douglas","WR",3],["Ja'Lynn Polk","WR",1],["Hunter Henry","TE",85]],
NO:[["Derek Carr","QB",4],["Alvin Kamara","RB",41],["Chris Olave","WR",12],["Rashid Shaheed","WR",89],["Juwan Johnson","TE",83]],
NYG:[["Daniel Jones","QB",8],["Saquon Barkley","RB",26],["Malik Nabers","WR",1],["Darius Slayton","WR",86],["Darren Waller","TE",83]],
NYJ:[["Aaron Rodgers","QB",8],["Breece Hall","RB",20],["Garrett Wilson","WR",5],["Mike Williams","WR",18],["Tyler Conklin","TE",83]],
PHI:[["Jalen Hurts","QB",1],["Saquon Barkley","RB",26],["A.J. Brown","WR",11],["DeVonta Smith","WR",6],["Dallas Goedert","TE",88]],
PIT:[["Russell Wilson","QB",3],["Najee Harris","RB",22],["George Pickens","WR",14],["Van Jefferson","WR",12],["Pat Freiermuth","TE",88]],
SF:[["Brock Purdy","QB",13],["Christian McCaffrey","RB",23],["Jordan Mason","RB",24],["Deebo Samuel","WR",19],["Brandon Aiyuk","WR",11],["George Kittle","TE",85]],
SEA:[["Geno Smith","QB",7],["Kenneth Walker III","RB",9],["Zach Charbonnet","RB",26],["DK Metcalf","WR",14],["Jaxon Smith-Njigba","WR",11],["Noah Fant","TE",87]],
TB:[["Baker Mayfield","QB",6],["Rachaad White","RB",1],["Bucky Irving","RB",7],["Mike Evans","WR",13],["Chris Godwin","WR",14],["Cade Otton","TE",88]],
TEN:[["Will Levis","QB",8],["Tony Pollard","RB",20],["Tyjae Spears","RB",2],["DeAndre Hopkins","WR",10],["Treylon Burks","WR",16],["Chig Okonkwo","TE",85]],
WAS:[["Jayden Daniels","QB",5],["Brian Robinson Jr.","RB",8],["Austin Ekeler","RB",30],["Terry McLaurin","WR",17],["Luke McCaffrey","WR",12],["Zach Ertz","TE",86]],
};
function getRoster(id) { return (RD[id]||[]).map(([name,pos,num])=>({name,pos,num})); }

// ━━━ UTILS ━━━
function genCode() { const c="ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; let o=""; for(let i=0;i<4;i++) o+=c[Math.floor(Math.random()*c.length)]; return o; }
function shuffle(a) { const b=[...a]; for(let i=b.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1));[b[i],b[j]]=[b[j],b[i]]; } return b; }

// ━━━ GAME STATE ━━━
const rooms = {}; // code -> room object
const socketToRoom = {}; // socketId -> { code, mgrId }

function emitRoom(code) {
  const r = rooms[code];
  if (!r) return;
  // Send full state to everyone in the room (minus internal fields)
  io.to(code).emit("room:update", sanitize(r));
}

function sanitize(r) {
  return {
    code: r.code, phase: r.phase, mgrs: r.mgrs.map(m => ({
      id: m.id, name: m.name, admin: m.admin, conn: m.conn, tk: m.tk,
      hp: m.hp, ap: m.ap
    })),
    ante: r.ante, ht: r.ht, at: r.at, hr: r.hr, ar: r.ar,
    pot: r.pot, ds: r.ds, hist: r.hist, rnd: r.rnd, lw: r.lw, tdi: r.tdi
  };
}

// ━━━ TIMER ━━━
const timers = {}; // code -> interval

function startTimer(code) {
  clearTimer(code);
  const r = rooms[code];
  if (!r || !r.ds) return;
  r._timer = 60;

  timers[code] = setInterval(() => {
    const room = rooms[code];
    if (!room || !room.ds) { clearTimer(code); return; }
    room._timer--;
    io.to(code).emit("timer:tick", room._timer);

    if (room._timer <= 0) {
      // Skip current picker
      const d = room.ds;
      const skippedId = d.ord[d.ci];
      const skipped = room.mgrs.find(m => m.id === skippedId);
      d.ord.splice(d.ci, 1);
      d.ord.push(skippedId);

      if (d.ci >= d.ord.length) {
        if (d.ph === "A") {
          d.ph = "B"; d.ord = [...d.ord].reverse(); d.ci = 0; d.side = "away";
        } else {
          room.ds = null; room.phase = "live"; clearTimer(code);
        }
      }

      room._timer = 60;
      io.to(code).emit("toast", `${skipped?.name || "Player"} was skipped!`);
      emitRoom(code);

      if (!room.ds) clearTimer(code);
    }
  }, 1000);
}

function clearTimer(code) {
  if (timers[code]) { clearInterval(timers[code]); delete timers[code]; }
}

// ━━━ SOCKET HANDLERS ━━━
io.on("connection", (socket) => {
  console.log(`[+] ${socket.id}`);

  // ── Create Room ──
  socket.on("room:create", ({ name }, cb) => {
    let code;
    do { code = genCode(); } while (rooms[code]);
    const mgrId = socket.id;
    rooms[code] = {
      code, phase: "lobby",
      mgrs: [{ id: mgrId, name, admin: true, conn: true, tk: 0, hp: null, ap: null, socketId: socket.id }],
      ante: 2, ht: null, at: null, hr: null, ar: null,
      pot: 0, ds: null, hist: [], rnd: 0, lw: null, tdi: null, _timer: 0
    };
    socketToRoom[socket.id] = { code, mgrId };
    socket.join(code);
    cb?.({ ok: true, code, mgrId });
    emitRoom(code);
  });

  // ── Join Room ──
  socket.on("room:join", ({ code, name }, cb) => {
    const uc = code.toUpperCase();
    const r = rooms[uc];
    if (!r) return cb?.({ ok: false, err: "Room not found." });

    // Reconnect?
    const existing = r.mgrs.find(m => m.name.toLowerCase() === name.toLowerCase());
    if (existing) {
      if (!existing.conn || existing.socketId === socket.id) {
        existing.conn = true;
        existing.socketId = socket.id;
        existing.id = existing.id; // keep original id
        socketToRoom[socket.id] = { code: uc, mgrId: existing.id };
        socket.join(uc);
        cb?.({ ok: true, code: uc, mgrId: existing.id });
        emitRoom(uc);
        return;
      }
      return cb?.({ ok: false, err: "Name taken." });
    }

    if (r.mgrs.length >= 8) return cb?.({ ok: false, err: "Room full." });

    const mgrId = socket.id;
    r.mgrs.push({ id: mgrId, name, admin: false, conn: true, tk: 0, hp: null, ap: null, socketId: socket.id });
    socketToRoom[socket.id] = { code: uc, mgrId };
    socket.join(uc);
    cb?.({ ok: true, code: uc, mgrId });
    emitRoom(uc);
  });

  // ── Select Teams ──
  socket.on("teams:select", ({ homeId, awayId }) => {
    const info = socketToRoom[socket.id]; if (!info) return;
    const r = rooms[info.code]; if (!r) return;
    const mgr = r.mgrs.find(m => m.id === info.mgrId);
    if (!mgr?.admin) return;
    r.ht = homeId; r.at = awayId;
    r.hr = getRoster(homeId); r.ar = getRoster(awayId);
    r.phase = "setup";
    emitRoom(info.code);
  });

  socket.on("teams:change", () => {
    const info = socketToRoom[socket.id]; if (!info) return;
    const r = rooms[info.code]; if (!r) return;
    const mgr = r.mgrs.find(m => m.id === info.mgrId);
    if (!mgr?.admin) return;
    r.ht = null; r.at = null; r.hr = null; r.ar = null; r.phase = "lobby";
    emitRoom(info.code);
  });

  // ── Token Management ──
  socket.on("tokens:grant", ({ targetId, amount }) => {
    const info = socketToRoom[socket.id]; if (!info) return;
    const r = rooms[info.code]; if (!r) return;
    const mgr = r.mgrs.find(m => m.id === info.mgrId);
    if (!mgr?.admin) return;
    const target = r.mgrs.find(m => m.id === targetId);
    if (target) { target.tk = Math.max(0, target.tk + amount); }
    emitRoom(info.code);
  });

  socket.on("tokens:grantAll", ({ amount }) => {
    const info = socketToRoom[socket.id]; if (!info) return;
    const r = rooms[info.code]; if (!r) return;
    const mgr = r.mgrs.find(m => m.id === info.mgrId);
    if (!mgr?.admin) return;
    r.mgrs.forEach(m => { m.tk = Math.max(0, m.tk + amount); });
    emitRoom(info.code);
  });

  socket.on("ante:set", ({ value }) => {
    const info = socketToRoom[socket.id]; if (!info) return;
    const r = rooms[info.code]; if (!r) return;
    const mgr = r.mgrs.find(m => m.id === info.mgrId);
    if (!mgr?.admin) return;
    r.ante = Math.max(0, Math.floor(value));
    emitRoom(info.code);
  });

  // ── Start Draft ──
  socket.on("draft:start", ({ redraft, side, winnerId } = {}) => {
    const info = socketToRoom[socket.id]; if (!info) return;
    const r = rooms[info.code]; if (!r) return;
    const mgr = r.mgrs.find(m => m.id === info.mgrId);
    if (!mgr?.admin) return;

    // Collect antes
    r.mgrs.forEach(m => { m.tk -= r.ante; });
    r.pot = r.ante * r.mgrs.length;
    r.rnd++;

    if (redraft && side) {
      let ord = shuffle(r.mgrs.map(m => m.id));
      if (winnerId) { ord = ord.filter(x => x !== winnerId); ord.push(winnerId); }
      r.mgrs.forEach(m => { if (side === "home") m.hp = null; else m.ap = null; });
      r.ds = { ph: side === "home" ? "A" : "B", ord, ci: 0, side };
    } else {
      const ord = shuffle(r.mgrs.map(m => m.id));
      r.mgrs.forEach(m => { m.hp = null; m.ap = null; });
      r.ds = { ph: "A", ord, ci: 0, side: "home" };
    }
    r.phase = "draft";
    r.lw = null;
    emitRoom(info.code);
    startTimer(info.code);
  });

  // ── Make Pick ──
  socket.on("draft:pick", ({ player }) => {
    const info = socketToRoom[socket.id]; if (!info) return;
    const r = rooms[info.code]; if (!r || !r.ds) return;
    const d = r.ds;
    if (d.ord[d.ci] !== info.mgrId) return; // Not your turn

    const mgr = r.mgrs.find(m => m.id === info.mgrId);
    if (!mgr) return;

    if (d.side === "home") mgr.hp = player; else mgr.ap = player;
    d.ci++;
    r._timer = 60;

    if (d.ci >= d.ord.length) {
      if (d.ph === "A") {
        d.ph = "B"; d.ord = [...d.ord].reverse(); d.ci = 0; d.side = "away";
        r._timer = 60;
      } else {
        r.ds = null; r.phase = "live";
        clearTimer(info.code);
      }
    }
    emitRoom(info.code);
    if (r.ds) { r._timer = 60; } // Reset timer for next pick
  });

  // ── Confirm TD ──
  socket.on("td:confirm", ({ side, mgrId, player }) => {
    const info = socketToRoom[socket.id]; if (!info) return;
    const r = rooms[info.code]; if (!r) return;
    const admin = r.mgrs.find(m => m.id === info.mgrId);
    if (!admin?.admin) return;

    const winner = r.mgrs.find(m => m.id === mgrId);
    if (!winner) return;

    const pot = r.pot;
    winner.tk += pot;

    const teamName = side === "home"
      ? (r.ht || "Home")
      : (r.at || "Away");

    r.hist.push({ rnd: r.rnd, team: teamName, side, player: player.name, winner: winner.name, pot });
    r.pot = 0;
    r.lw = mgrId;
    r.phase = "celeb";
    r.tdi = { wn: winner.name, pn: player.name, tn: teamName, pot, side };

    io.to(info.code).emit("td:scored", r.tdi);
    emitRoom(info.code);
  });

  // ── End Game ──
  socket.on("game:end", () => {
    const info = socketToRoom[socket.id]; if (!info) return;
    const r = rooms[info.code]; if (!r) return;
    const mgr = r.mgrs.find(m => m.id === info.mgrId);
    if (!mgr?.admin) return;
    r.phase = "end";
    clearTimer(info.code);
    emitRoom(info.code);
  });

  // ── Kick ──
  socket.on("mgr:kick", ({ targetId }) => {
    const info = socketToRoom[socket.id]; if (!info) return;
    const r = rooms[info.code]; if (!r) return;
    const mgr = r.mgrs.find(m => m.id === info.mgrId);
    if (!mgr?.admin) return;
    const target = r.mgrs.find(m => m.id === targetId);
    if (target) {
      r.mgrs = r.mgrs.filter(m => m.id !== targetId);
      if (target.socketId) {
        io.to(target.socketId).emit("kicked");
      }
    }
    emitRoom(info.code);
  });

  // ── Disconnect ──
  socket.on("disconnect", () => {
    const info = socketToRoom[socket.id];
    if (info) {
      const r = rooms[info.code];
      if (r) {
        const mgr = r.mgrs.find(m => m.socketId === socket.id);
        if (mgr) { mgr.conn = false; }
        emitRoom(info.code);
        // Cleanup empty rooms after 30 min
        if (r.mgrs.every(m => !m.conn)) {
          setTimeout(() => {
            const room = rooms[info.code];
            if (room && room.mgrs.every(m => !m.conn)) {
              delete rooms[info.code];
              clearTimer(info.code);
              console.log(`[x] Room ${info.code} cleaned up`);
            }
          }, 30 * 60 * 1000);
        }
      }
      delete socketToRoom[socket.id];
    }
    console.log(`[-] ${socket.id}`);
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`\n  🏈 TD Draft running on http://localhost:${PORT}\n`);
});
