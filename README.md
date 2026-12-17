ptc-quant-simulator
index.htm1

<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>BINANCE QUANT LIVE V4</title>
<style>
*{box-sizing:border-box}
body{margin:0;background:#080e19;color:#eaf0ff;font-family:Arial,sans-serif}
header{background:#111d30;padding:16px;position:sticky;top:0}
h2{font-size:17px}
main{padding:12px;max-width:1100px;margin:auto}
.grid{display:grid;grid-template-columns:repeat(2,1fr);gap:10px}
.card{background:#142139;padding:12px;border-radius:12px;border:1px solid #263957}
.name{font-weight:bold;font-size:16px}
.price{font-size:21px;font-weight:bold;margin:8px 0}
.green{color:#22d39a}.red{color:#ff647c}.yellow{color:#f4c451}
.small{font-size:12px;color:#9aabc5}
.signal{font-size:14px;font-weight:bold}
button{padding:10px 14px;background:#245ba8;color:white;border:0;border-radius:8px;margin:5px 4px 5px 0}
table{width:100%;font-size:12px;border-collapse:collapse}
td,th{padding:9px 5px;border-bottom:1px solid #293b58;text-align:left}
.panel{background:#142139;padding:12px;border-radius:12px;overflow:auto}
#log{font-size:11px;color:#a8b9d2;white-space:pre-wrap;max-height:160px;overflow:auto}
canvas{width:100%;height:160px}
@media(min-width:700px){.grid{grid-template-columns:repeat(3,1fr)}}
</style>
</head>
<body>
<header>
<h2>BINANCE QUANT LIVE V4</h2>
<div class="small" id="status">正在启动扫描...</div>
</header>
<main>
<button onclick="start()">启动扫描</button>
<button onclick="stop()">暂停扫描</button>
<button onclick="clearRecords()">清空记录</button>

<div class="grid">
<div class="card">监控币种<div class="price">10</div></div>
<div class="card">行情消息<div class="price" id="messages">0</div></div>
<div class="card">预测记录<div class="price" id="recordCount">0</div></div>
<div class="card">已结算准确率<div class="price" id="accuracy">--</div></div>
</div>

<h2>实时行情与分析</h2>
<div class="grid" id="coins"></div>

<h2>BTC 1分钟K线</h2>
<div class="panel">
<canvas id="chart" width="900" height="220"></canvas>
<div id="chartInfo" class="small">等待数据</div>
</div>

<h2>未来60分钟预测记录</h2>
<div class="panel">
<table>
<thead><tr><th>币种</th><th>方向</th><th>预测价格</th><th>状态</th><th>结果</th></tr></thead>
<tbody id="records"></tbody>
</table>
</div>

<h2>接口状态与日志</h2>
<div class="panel">
<div id="api" class="small">等待接口检测</div>
<div id="log"></div>
</div>
</main>

<script>
const symbols=[
"BTCUSDT","ETHUSDT","BNBUSDT","SOLUSDT",
"XRPUSDT","DOGEUSDT","ADAUSDT","LINKUSDT",
"AVAXUSDT","TRXUSDT"
];

const REST="https://fapi.binance.com";
const WS="wss://fstream.binance.com/market/stream?streams=";

let running=false;
let socket=null;
let retryTimer=null;
let scanTimer=null;
let restTimer=null;
let messages=0;

let data={};
let records=[];

symbols.forEach(s=>{
 data[s]={
  price:null,change:null,klines:[],
  funding:null,oi:null,oiChange:null,
  oldOI:null,buy:[],sell:[],
  direction:"等待数据",score:0,rsi:null
 };
});

try{
 records=JSON.parse(localStorage.getItem("bql4_records")||"[]");
}catch(e){records=[]}

function log(t){
 let el=document.getElementById("log");
 el.textContent=new Date().toLocaleTimeString()+" "+t+"\n"+el.textContent;
 el.textContent=el.textContent.slice(0,4000);
}

function fmt(v,n=3){
 return Number.isFinite(Number(v))
 ? Number(v).toLocaleString("en-US",{maximumFractionDigits:n})
 : "--";
}

async function api(url){
 const r=await fetch(url,{cache:"no-store"});
 if(!r.ok)throw Error("HTTP "+r.status);
 return r.json();
}

async function loadREST(){
 for(const s of symbols){
  const c=data[s];

  try{
   let k=await api(
    REST+"/fapi/v1/klines?symbol="+s+"&interval=1m&limit=100"
   );
   c.klines=k.map(x=>({
    t:x[0],o:+x[1],h:+x[2],
    l:+x[3],c:+x[4],v:+x[5]
   }));
  }catch(e){
   log(s+" K线失败 "+e.message);
  }

  try{
   let f=await api(REST+"/fapi/v1/premiumIndex?symbol="+s);
   c.funding=Number(f.lastFundingRate);
   c.mark=Number(f.markPrice);
  }catch(e){
   log(s+" 资金费率失败 "+e.message);
  }

  try{
   let o=await api(REST+"/fapi/v1/openInterest?symbol="+s);
   let current=Number(o.openInterest);
   c.oiChange=c.oldOI
    ?(current-c.oldOI)/c.oldOI*100:null;
   c.oldOI=current;
   c.oi=current;
  }catch(e){
   log(s+" 持仓量失败 "+e.message);
  }
 }
 render();
 updateAPI();
}

function connect(){
 if(!running)return;

 if(socket){
  try{socket.close()}catch(e){}
 }

 let streams=[];
 symbols.forEach(s=>{
  let x=s.toLowerCase();
  streams.push(
   x+"@ticker",
   x+"@kline_1m",
   x+"@aggTrade",
   x+"@markPrice@1s"
  );
 });

 socket=new WebSocket(WS+streams.join("/"));

 socket.onopen=()=>{
  document.getElementById("status").textContent="行情连接成功";
  log("WebSocket已连接");
 };

 socket.onmessage=e=>{
  messages++;
  document.getElementById("messages").textContent=messages;

  try{
   let m=JSON.parse(e.data);
   let d=m.data;
   if(!d)return;
   let c=data[d.s];
   if(!c)return;

   if(d.e==="24hrTicker"){
    c.price=Number(d.c);
    c.change=Number(d.P);
   }

   if(d.e==="kline"){
    let k=d.k;
    if(k){
     let item={
      t:k.t,o:+k.o,h:+k.h,
      l:+k.l,c:+k.c,v:+k.v
     };
     let a=c.klines;
     if(a.length&&a[a.length-1].t===item.t)
      a[a.length-1]=item;
     else a.push(item);
     if(a.length>150)a.shift();
     c.price=item.c;
    }
   }

   if(d.e==="aggTrade"){
    let item={time:d.T,qty:+d.q};
    if(d.m)c.sell.push(item);
    else c.buy.push(item);

    let cutoff=Date.now()-60000;
    c.buy=c.buy.filter(x=>x.time>=cutoff);
    c.sell=c.sell.filter(x=>x.time>=cutoff);
   }

  if(d.e==="markPriceUpdate"){
    c.funding=Number(d.r);
    c.mark=Number(d.p);
   }

   if(messages%20===0)render();

  }catch(e){
   log("行情解析错误 "+e.message);
  }
 };

 socket.onerror=()=>{
  document.getElementById("status").textContent="连接异常";
 };

 socket.onclose=()=>{
  document.getElementById("status").textContent="断线，等待重连";
  if(running){
   clearTimeout(retryTimer);
   retryTimer=setTimeout(connect,4000);
  }
 };
}

function EMA(a,n){
 if(a.length<n)return null;
 let v=a.slice(0,n).reduce((x,y)=>x+y,0)/n;
 let k=2/(n+1);
 for(let i=n;i<a.length;i++)v=a[i]*k+v*(1-k);
 return v;
}

function RSI(a){
 if(a.length<15)return null;
 let gain=0,loss=0;
 for(let i=a.length-14;i<a.length;i++){
  let d=a[i]-a[i-1];
  if(d>0)gain+=d;
  else loss-=d;
 }
 if(loss===0)return 100;
 return 100-100/(1+gain/loss);
}

function analyze(c){
 let a=c.klines.map(x=>x.c);
 if(a.length<25||!c.price)return;

 let e9=EMA(a.slice(-40),9);
 let e21=EMA(a.slice(-60),21);
 let r=RSI(a);

 let score=0;

 if(e9&&e21)score+=e9>e21?2:-2;

 if(r!==null){
  score+=r>55?1:r<45?-1:0;
 }

 let momentum=(a.at(-1)/a.at(-6)-1)*100;
 score+=momentum>0.12?1:momentum<-.12?-1:0;

 let b=c.buy.reduce((x,y)=>x+y.qty,0);
 let s=c.sell.reduce((x,y)=>x+y.qty,0);

 let flow=(b+s)?(b-s)/(b+s):0;
 score+=flow>.08?1:flow<-.08?-1:0;

 if(c.oiChange!==null){
  if(c.oiChange>.15&&momentum>0)score++;
  if(c.oiChange>.15&&momentum<0)score--;
 }

 if(c.funding!==null){
  if(c.funding>.0005)score--;
  if(c.funding<-.0005)score++;
 }

 c.score=score;
 c.rsi=r;
 c.ema9=e9;
 c.ema21=e21;
 c.direction=score>=3?"偏多":score<=-3?"偏空":"观望";
}

function makePredictions(){
 for(const s of symbols){
  let c=data[s];
  if(!c.price||c.direction==="观望")continue;

  let exists=records.find(p=>
   p.symbol===s&&!p.settled&&
   Date.now()-p.time<600000
  );
  if(exists)continue;

  records.unshift({
   symbol:s,
   direction:c.direction,
   price:c.price,
   time:Date.now(),
   due:Date.now()+3600000,
   settled:false,
   result:"等待验证"
  });
 }

 records=records.slice(0,300);
 save();
}

function settle(){
 for(const p of records){
  if(p.settled||Date.now()<p.due)continue;

  let c=data[p.symbol];
  if(!c.price)continue;

  let up=c.price>p.price;
  let correct=
   (p.direction==="偏多"&&up)||
   (p.direction==="偏空"&&!up);

  p.settled=true;
  p.finalPrice=c.price;
  p.result=correct?"正确":"错误";
 }
 save();
}

function save(){
 try{
  localStorage.setItem("bql4_records",JSON.stringify(records));
 }catch(e){}
}

function render(){
 let html="";

 for(const s of symbols){
  let c=data[s];
  let color=c.direction==="偏多"?"green":
   c.direction==="偏空"?"red":"yellow";

  let buy=c.buy.reduce((x,y)=>x+y.qty,0);
  let sell=c.sell.reduce((x,y)=>x+y.qty,0);

  html+=`
  <div class="card">
   <div class="name">${s.replace("USDT","")}</div>
   <div class="price">${fmt(c.price,c.price<1?6:2)}</div>
   <div class="${c.change>=0?"green":"red"}">
    24小时 ${fmt(c.change,2)}%
   </div>
   <p class="signal ${color}">${c.direction}</p>
   <div class="small">
    评分：${c.score}<br>
    RSI：${fmt(c.rsi,1)}<br>
    资金费率：${c.funding===null?"--":fmt(c.funding*100,4)+"%"}<br>
    持仓量：${fmt(c.oi,2)}<br>
    OI变化：${fmt(c.oiChange,3)}%<br>
    主动买量：${fmt(buy,3)}<br>
    主动卖量：${fmt(sell,3)}
   </div>
  </div>`;
 }

 document.getElementById("coins").innerHTML=html;

 let done=records.filter(x=>x.settled);
 let correct=done.filter(x=>x.result==="正确").length;

 document.getElementById("accuracy").textContent=
  done.length?Math.round(correct/done.length*100)+"%":"--";

 document.getElementById("recordCount").textContent=records.length;

 document.getElementById("records").innerHTML=
 records.slice(0,50).map(p=>`
 <tr>
 <td>${p.symbol.replace("USDT","")}</td>
 <td>${p.direction}</td>
 <td>${fmt(p.price,p.price<1?6:2)}</td>
 <td>${p.settled?"已结算":
 Math.max(0,Math.ceil((p.due-Date.now())/60000))+"分钟"}</td>
 <td>${p.result}</td>
 </tr>`).join("");

 drawChart();
 updateAPI();
}

function drawChart(){
 let c=data.BTCUSDT;
 let a=c.klines.slice(-60);
 let cv=document.getElementById("chart");
 let ctx=cv.getContext("2d");
 ctx.clearRect(0,0,cv.width,cv.height);

 if(a.length<2)return;

 let values=a.map(x=>x.c);
 let min=Math.min(...values);
 let max=Math.max(...values);
 let range=max-min||1;

 ctx.strokeStyle="#70a7ff";
 ctx.lineWidth=2;
 ctx.beginPath();

 values.forEach((v,i)=>{
  let x=i/(values.length-1)*cv.width;
  let y=cv.height-15-(v-min)/range*(cv.height-30);
  if(i===0)ctx.moveTo(x,y);
  else ctx.lineTo(x,y);
 });
 ctx.stroke();

 document.getElementById("chartInfo").textContent=
 "BTCUSDT 最近60根1分钟K线";
}

function updateAPI(){
 let price=symbols.filter(s=>data[s].price).length;
 let kline=symbols.filter(s=>data[s].klines.length>5).length;
 let fund=symbols.filter(s=>data[s].funding!==null).length;
 let oi=symbols.filter(s=>data[s].oi!==null).length;

 document.getElementById("api").textContent=
 `价格 ${price}/10 · K线 ${kline}/10 · 资金费率 ${fund}/10 · 持仓量 ${oi}/10 · WebSocket消息 ${messages}`;
}

function start(){
 if(running)return;
 running=true;
 connect();
 loadREST();
 restTimer=setInterval(loadREST,30000);
 scanTimer=setInterval(()=>{
  symbols.forEach(s=>analyze(data[s]));
  makePredictions();
  settle();
  render();
 },10000);
 log("自动扫描启动，每10秒分析");
}

function stop(){
 running=false;
 clearInterval(scanTimer);
 clearInterval(restTimer);
 clearTimeout(retryTimer);
 if(socket){
  socket.onclose=null;
  socket.close();
  socket=null;
 }
 document.getElementById("status").textContent="已暂停";
}

function clearRecords(){
 if(confirm("确定清空所有预测记录？")){
  records=[];
  save();
  render();
 }
}

document.addEventListener("visibilitychange",()=>{
 if(!document.hidden&&running&&(!socket||socket.readyState>1)){
  connect();
 }
});

render();
start();
</script>
</body>
</html>


