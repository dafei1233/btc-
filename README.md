ptc-quant-simulator
index.htm1

<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>BINANCE QUANT LIVE V3</title>
<script src="https://unpkg.com/lightweight-charts@4.2.2/dist/lightweight-charts.standalone.production.js"></script>
<style>
:root{--bg:#0b0e11;--panel:#181a20;--line:#30343b;--y:#f0b90b;--g:#0ecb81;--r:#f6465d;--m:#848e9c}
*{box-sizing:border-box}
body{margin:0;background:var(--bg);color:#eaecef;font:14px Arial,sans-serif}
header{position:sticky;top:0;z-index:9;background:#181a20;border-bottom:1px solid var(--line);padding:14px;display:flex;justify-content:space-between;align-items:center}
.logo{font-size:18px;font-weight:bold;color:var(--y)}
.wrap{max-width:1450px;margin:auto;padding:12px}
.panel{background:var(--panel);border:1px solid var(--line);border-radius:9px;padding:13px;margin-bottom:12px;min-width:0}
h3{font-size:14px;margin:0 0 13px}
small,.muted{color:var(--m);font-size:11px}
.grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:9px}
.metric{background:#20232b;border-radius:7px;padding:11px;min-width:0}
.metric b{display:block;font-size:17px;margin-top:8px;overflow-wrap:anywhere}
.price{font-size:29px;font-weight:bold;margin:9px 0}
.g{color:var(--g)}.r{color:var(--r)}.y{color:var(--y)}
.flex{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap}
button,select{background:#252932;color:#eee;border:1px solid #3b414b;border-radius:5px;padding:9px 11px;font-size:12px}
button.active{background:var(--y);color:#111;font-weight:bold}
#chart{height:285px;width:100%}
.bar{height:10px;background:#333;border-radius:8px;overflow:hidden;display:flex;margin:9px 0}
.buybar{background:var(--g);height:100%}
.sellbar{background:var(--r);height:100%}
.signal{font-size:24px;font-weight:bold;margin:8px 0}
.row{padding:9px 0;border-bottom:1px solid var(--line);display:flex;justify-content:space-between;gap:10px}
.scroll{overflow:auto;max-height:420px}
table{border-collapse:collapse;width:100%;white-space:nowrap;font-size:12px}
td,th{padding:10px 7px;text-align:right;border-bottom:1px solid var(--line)}
td:first-child,th:first-child{text-align:left}
th{color:var(--m);font-weight:normal}
tbody tr{cursor:pointer}tbody tr:hover{background:#252932}
.tag{background:#30343b;border-radius:4px;padding:4px 7px;font-size:11px}
.notice{font-size:11px;color:var(--m);line-height:1.7}
.dot{display:inline-block;width:7px;height:7px;border-radius:50%;background:var(--g);margin-right:5px}
@media(max-width:650px){
 .grid{grid-template-columns:repeat(2,minmax(0,1fr))}
 #chart{height:245px}
 .wrap{padding:8px}
 .panel{padding:10px}
 .price{font-size:24px}
}
</style>
</head>
<body>
<header>
 <div class="logo">BINANCE <span style="color:white">QUANT LIVE V3</span></div>
 <div id="topStatus" class="muted">正在启动...</div>
</header>

<div class="wrap">

<div class="panel">
 <div class="flex">
  <div>
   <h3>U本位永续合约 · 自动监控</h3>
   <select id="symbol">
    <option>BTCUSDT</option><option>ETHUSDT</option>
    <option>BNBUSDT</option><option>SOLUSDT</option>
    <option>XRPUSDT</option><option>DOGEUSDT</option>
    <option>ADAUSDT</option><option>LINKUSDT</option>
    <option>AVAXUSDT</option><option>TRXUSDT</option>
   </select>
  </div>
  <span class="tag"><span class="dot"></span>AUTO ENGINE</span>
 </div>
 <div id="price" class="price">等待真实行情</div>
 <div id="change" class="muted">24小时涨跌：--</div>
</div>

<div class="grid">
 <div class="metric"><small>24小时成交额</small><b id="turnover">--</b></div>
 <div class="metric"><small>24小时成交量</small><b id="volume24">--</b></div>
 <div class="metric"><small>资金费率</small><b id="funding">--</b></div>
 <div class="metric"><small>持仓量 OI</small><b id="oi">--</b></div>
 <div class="metric"><small>累计主动买入额</small><b id="buy" class="g">--</b></div>
 <div class="metric"><small>累计主动卖出额</small><b id="sell" class="r">--</b></div>
 <div class="metric"><small>成交买卖差</small><b id="delta">--</b></div>
 <div class="metric"><small>当前分析币种</small><b id="scanCount">0/10</b></div>
</div>

<div class="panel" style="margin-top:12px">
 <div class="flex">
  <h3>实时K线 / VOL</h3>
  <div class="flex">
   <button class="tf active" data-tf="1m">1分钟</button>
   <button class="tf" data-tf="5m">5分钟</button>
   <button class="tf" data-tf="15m">15分钟</button>
   <button class="tf" data-tf="1h">1小时</button>
  </div>
 </div>
 <div id="chart"></div>
</div>

<div class="panel">
 <div class="flex">
  <h3>未来60分钟自动方向判断</h3>
  <span class="tag" id="analysisStatus">初始化</span>
 </div>
 <div class="grid">
  <div class="metric"><small>AI规则模型方向</small><div id="direction" class="signal y">等待数据</div></div>
  <div class="metric"><small>多头评分</small><b id="bull" class="g">--</b></div>
  <div class="metric"><small>空头评分</small><b id="bear" class="r">--</b></div>
  <div class="metric"><small>下次分析</small><b id="countdown">10秒</b></div>
 </div>
 <div class="flex"><small class="g">多头力量</small><small class="r">空头力量</small></div>
 <div class="bar">
  <div id="bullbar" class="buybar" style="width:50%"></div>
  <div id="bearbar" class="sellbar" style="width:50%"></div>
 </div>
 <div class="row"><span class="muted">RSI 14</span><b id="rsi">--</b></div>
 <div class="row"><span class="muted">MACD</span><b id="macd">--</b></div>
 <div class="row"><span class="muted">EMA趋势</span><b id="ema">--</b></div>
 <div class="row"><span class="muted">成交量趋势</span><b id="volTrend">--</b></div>
 <div class="row"><span class="muted">主动买卖力量</span><b id="flow">--</b></div>
 <div class="notice">规则模型评分不是AI训练胜率，也不是保证未来60分钟涨跌。数据不足或接口异常时不会产生有效判断。</div>
</div>

<div class="panel">
 <h3>实时成交量监控</h3>
 <div class="grid">
  <div class="metric"><small>近一分钟主动买入</small><b id="buy1" class="g">--</b></div>
  <div class="metric"><small>近一分钟主动卖出</small><b id="sell1" class="r">--</b></div>
  <div class="metric"><small>买方成交比例</small><b id="buyRatio">--</b></div>
  <div class="metric"><small>成交笔数</small><b id="tradeCount">0</b></div>
 </div>
</div>

<div class="panel">
 <div class="flex">
  <h3>全主流币自动扫描</h3>
  <span class="tag" id="scanStatus">初始化</span>
 </div>
 <div class="scroll">
  <table>
   <thead>
    <tr><th>币种</th><th>最新价格</th><th>24h涨跌</th><th>成交额</th><th>多头分</th><th>判断</th></tr>
   </thead>
   <tbody id="coins"><tr><td colspan="6">正在加载</td></tr></tbody>
  </table>
 </div>
</div>

<div class="panel">
 <div class="flex">
  <h3>预测记录 / 准确率跟踪</h3>
  <button id="clearHistory">清空记录</button>
 </div>
 <div class="grid">
  <div class="metric"><small>预测总数</small><b id="recordCount">0</b></div>
  <div class="metric"><small>已验证数量</small><b id="verifiedCount">0</b></div>
  <div class="metric"><small>方向正确</small><b id="correctCount" class="g">0</b></div>
  <div class="metric"><small>已验证准确率</small><b id="accuracy">--</b></div>
 </div>
 <div class="scroll" style="margin-top:12px">
  <table>
   <thead><tr><th>时间</th><th>币种</th><th>当时价格</th><th>预测</th><th>评分</th><th>验证</th></tr></thead>
   <tbody id="history"><tr><td colspan="6">等待记录</td></tr></tbody>
  </table>
 </div>
 <div class="notice">预测结果以记录时的价格为基准，60分钟后比较价格方向。震荡信号不计入方向准确率。记录保存在本浏览器中。</div>
</div>

<div class="panel">
 <div class="flex">
  <h3>自动预警</h3>
  <button id="clearAlerts">清空</button>
 </div>
 <div id="alerts" class="muted">等待异动</div>
</div>

<div class="panel">
 <div class="flex">
  <h3>后台运行 / 接口诊断</h3>
  <button id="retry">重新连接</button>
 </div>
 <div class="row"><span>全市场行情</span><b id="tickerState">连接中</b></div>
 <div class="row"><span>逐笔成交</span><b id="tradeState">连接中</b></div>
 <div class="row"><span>历史K线</span><b id="klineState">加载中</b></div>
 <div class="row"><span>资金费率</span><b id="fundState">加载中</b></div>
 <div class="row"><span>持仓量</span><b id="oiState">加载中</b></div>
 <div class="row"><span>自动分析引擎</span><b id="engineState">启动中</b></div>
 <div class="row"><span>最后更新</span><b id="updated">--</b></div>
 <div class="notice">
  手机浏览器进入后台或锁屏时，操作系统可能暂停网页定时器和连接。恢复前台后自动重新检查连接。网页关闭后不会继续运行。
 </div>
</div>

</div>

<script>
"use strict";

/* ===== 基础配置 ===== */
const API="https://fapi.binance.com";
const WS="wss://fstream.binance.com/market/stream?streams=";
const SYMBOLS=[
 "BTCUSDT","ETHUSDT","BNBUSDT","SOLUSDT","XRPUSDT",
 "DOGEUSDT","ADAUSDT","LINKUSDT","AVAXUSDT","TRXUSDT"
];
const $=id=>document.getElementById(id);
const fmt=n=>Number(n).toLocaleString("en-US",{maximumFractionDigits:2});
const compact=n=>{
 n=Number(n)||0;
 if(n>=1e9)return(n/1e9).toFixed(2)+"B";
 if(n>=1e6)return(n/1e6).toFixed(2)+"M";
 if(n>=1e3)return(n/1e3).toFixed(2)+"K";
 return fmt(n);
};

const state={
 symbol:"BTCUSDT",tf:"1m",
 ticker:{},market:{},volumes:{},
 histories:{},
 buy:{},sell:{},buy1:{},sell1:{},trades:{},
 chart:null,candle:null,volSeries:null,
 ws:null,retry:null,
 timer:null,lastAnalysis:0,
 predictions:loadRecords(),
 alerts:[],
 selectedReady:false
};

function loadRecords(){
 try{return JSON.parse(localStorage.getItem("bqv3_records")||"[]");}
 catch(e){return [];}
}
function saveRecords(){
 try{
  state.predictions=state.predictions.slice(-1000);
  localStorage.setItem("bqv3_records",JSON.stringify(state.predictions));
 }catch(e){console.warn("本地记录保存失败",e);}
}
function setStatus(id,text,ok){
 $(id).textContent=text;
 $(id).className=ok?"g":"r";
}
function alertLog(text,color="y"){
 state.alerts.unshift({text,time:new Date().toLocaleTimeString(),color});
 state.alerts=state.alerts.slice(0,40);
 $("alerts").innerHTML=state.alerts.map(x=>
 `<div class="row"><span class="${x.color}">${x.text}</span><span class="muted">${x.time}</span></div>`
 ).join("");
}

/* ===== 网络接口 ===== */
async function request(url,id){
 const controller=new AbortController();
 const timeout=setTimeout(()=>controller.abort(),10000);
 try{
  const res=await fetch(url,{cache:"no-store",signal:controller.signal});
  const body=await res.text();
  let data;
  try{data=JSON.parse(body);}catch(e){throw Error("HTTP "+res.status+"，响应格式错误");}
  if(!res.ok)throw Error("HTTP "+res.status+"："+(data.msg||"请求失败"));
  setStatus(id,"正常",true);
  return data;
 }catch(e){
  setStatus(id,e.name==="AbortError"?"请求超时":e.message,false);
  throw e;
 }finally{clearTimeout(timeout);}
}

/* ===== 图表 ===== */
function initChart(){
 if(!window.LightweightCharts){
  setStatus("klineState","图表库加载失败",false);return;
 }
 const el=$("chart");
 state.chart=LightweightCharts.createChart(el,{
  width:el.clientWidth,height:el.clientHeight,
  layout:{background:{color:"#181a20"},textColor:"#848e9c"},
  grid:{vertLines:{color:"#292d35"},horzLines:{color:"#292d35"}},
  rightPriceScale:{borderColor:"#30343b"},
  timeScale:{borderColor:"#30343b",timeVisible:true},
  crosshair:{mode:0}
 });
 state.candle=state.chart.addCandlestickSeries({
  upColor:"#0ecb81",downColor:"#f6465d",
  borderUpColor:"#0ecb81",borderDownColor:"#f6465d",
  wickUpColor:"#0ecb81",wickDownColor:"#f6465d"
 });
 state.volSeries=state.chart.addHistogramSeries({
  priceFormat:{type:"volume"},priceScaleId:"volume"
 });
 state.chart.priceScale("volume").applyOptions({
  scaleMargins:{top:.82,bottom:0}
 });
 window.addEventListener("resize",()=>{
  if(state.chart)state.chart.applyOptions({width:el.clientWidth});
 });
}

/* ===== 历史K线 ===== */
async function loadHistory(symbol){
 const data=await request(
  `${API}/fapi/v1/klines?symbol=${symbol}&interval=1m&limit=150`,
  "klineState"
 );
 if(!Array.isArray(data)||data.length<30)throw Error("K线数量不足");
 state.histories[symbol]=data.map(k=>({
  time:Math.floor(k[0]/1000),
  open:+k[1],high:+k[2],low:+k[3],close:+k[4],
  volume:+k[5],quote:+k[7],trades:+k[8],
  takerBuy:+k[9],takerBuyQuote:+k[10]
 }));
 return state.histories[symbol];
}
async function loadAllHistory(){
 await Promise.all(SYMBOLS.map(async s=>{
  try{await loadHistory(s);}
  catch(e){console.warn(s,e.message);}
 }));
 $("scanCount").textContent=SYMBOLS.filter(s=>state.histories[s]).length+"/"+SYMBOLS.length;
 renderChart();
}

/* ===== 单币资金费率和持仓量 ===== */
async function loadContract(){
 const s=state.symbol;
 try{
  const p=await request(`${API}/fapi/v1/premiumIndex?symbol=${s}`,"fundState");
  $("funding").textContent=(Number(p.lastFundingRate)*100).toFixed(4)+"%";
  $("funding").className=Number(p.lastFundingRate)>=0?"g":"r";
 }catch(e){$("funding").textContent="不可用";}
 try{
  const o=await request(`${API}/fapi/v1/openInterest?symbol=${s}`,"oiState");
  $("oi").textContent=compact(o.openInterest);
 }catch(e){$("oi").textContent="不可用";}
}

/* ===== 统一WebSocket ===== */
function connectSocket(){
 if(state.retry)clearTimeout(state.retry);
 if(state.ws){
  state.ws.onclose=null;
  state.ws.close();
  state.ws=null;
 }
 const streams=["!ticker@arr"];
 SYMBOLS.forEach(s=>{
  const x=s.toLowerCase();
  streams.push(x+"@kline_1m");
  streams.push(x+"@aggTrade");
 });
 const url=WS+streams.join("/");
 try{
  const ws=new WebSocket(url);
  state.ws=ws;
  ws.onopen=()=>{
   setStatus("tickerState","正常",true);
   setStatus("tradeState","正常",true);
   $("topStatus").textContent="● 自动监控运行中";
   $("topStatus").className="g";
   alertLog("行情连接成功","g");
  };
  ws.onmessage=e=>{
   let msg;
   try{msg=JSON.parse(e.data);}catch{return;}
   const d=msg.data;
   if(!d)return;
   if(Array.isArray(d)){
    d.forEach(t=>{
     if(t.s&&SYMBOLS.includes(t.s))state.ticker[t.s]=t;
    });
    renderScan();
    renderSelectedPrice();
    return;
   }
   if(d.e==="24hrTicker"){
    if(SYMBOLS.includes(d.s))state.ticker[d.s]=d;
    renderScan();renderSelectedPrice();
   }
   if(d.e==="aggTrade")handleTrade(d);
   if(d.e==="kline")handleKline(d.s,d.k);
  };
  ws.onerror=()=>{
   setStatus("tickerState","连接异常",false);
   setStatus("tradeState","连接异常",false);
  };
  ws.onclose=()=>{
   setStatus("tickerState","断线重连",false);
   setStatus("tradeState","断线重连",false);
   $("topStatus").textContent="● 连接中断，正在重连";
   $("topStatus").className="r";
   state.retry=setTimeout(connectSocket,5000);
  };
 }catch(e){
  setStatus("tickerState",e.message,false);
  state.retry=setTimeout(connectSocket,5000);
 }
}

/* ===== 逐笔成交 ===== */
function handleTrade(t){
 const s=t.s;
 if(!SYMBOLS.includes(s))return;
 const value=Number(t.p)*Number(t.q);
 if(!t.m){
  state.buy[s]=(state.buy[s]||0)+value;
  state.buy1[s]=(state.buy1[s]||0)+value;
 }else{
  state.sell[s]=(state.sell[s]||0)+value;
  state.sell1[s]=(state.sell1[s]||0)+value;
 }
 state.trades[s]=(state.trades[s]||0)+1;
 if(s===state.symbol)renderTradeStats();
}

/* ===== 实时K线 ===== */
function handleKline(s,k){
 if(!SYMBOLS.includes(s))return;
 const list=state.histories[s];
 if(!list)return;
 const c={
  time:Math.floor(k.t/1000),
  open:+k.o,high:+k.h,low:+k.l,close:+k.c,
  volume:+k.v,quote:+k.q,trades:+k.n,
  takerBuy:+k.V,takerBuyQuote:+k.Q
 };
 const last=list[list.length-1];
 if(last&&last.time===c.time)list[list.length-1]=c;
 else{
  list.push(c);
  if(list.length>180)list.shift();
 }
 if(s===state.symbol){
  if(state.candle){
   state.candle.update({
    time:c.time,open:c.open,high:c.high,low:c.low,close:c.close
   });
   state.volSeries.update({
    time:c.time,value:c.volume,
    color:c.close>=c.open?"rgba(14,203,129,.55)":"rgba(246,70,93,.55)"
   });
  }
  renderTradeStats();
 }
}

/* ===== 当前币种图表 ===== */
function renderChart(){
 const list=state.histories[state.symbol];
 if(!list||!state.candle)return;
 state.candle.setData(list.map(c=>({
  time:c.time,open:c.open,high:c.high,low:c.low,close:c.close
 })));
 state.volSeries.setData(list.map(c=>({
  time:c.time,value:c.volume,
  color:c.close>=c.open?"rgba(14,203,129,.55)":"rgba(246,70,93,.55)"
 })));
 state.chart.timeScale().fitContent();
}

/* ===== 行情显示 ===== */
function renderSelectedPrice(){
 const t=state.ticker[state.symbol];
 if(!t)return;
 const change=Number(t.P);
 $("price").textContent=fmt(t.c);
 $("price").className="price "+(change>=0?"g":"r");
 $("change").textContent=`24小时涨跌 ${change>=0?"+":""}${change.toFixed(2)}% | 高 ${fmt(t.h)} | 低 ${fmt(t.l)}`;
 $("change").className=change>=0?"g":"r";
 $("turnover").textContent=compact(t.q)+" USDT";
 $("volume24").textContent=compact(t.v);
 $("updated").textContent=new Date().toLocaleTimeString();
}
function renderTradeStats(){
 const s=state.symbol;
 const b=state.buy1[s]||0;
 const v=state.sell1[s]||0;
 const total=b+v;
 $("buy").textContent=compact(state.buy[s]||0);
 $("sell").textContent=compact(state.sell[s]||0);
 $("delta").textContent=(b-v>=0?"+":"")+compact(b-v);
 $("delta").className=b>=v?"g":"r";
 $("buy1").textContent=compact(b);
 $("sell1").textContent=compact(v);
 $("buyRatio").textContent=total?(b/total*100).toFixed(1)+"%":"--";
 $("tradeCount").textContent=state.trades[s]||0;
}

/* ===== 技术指标 ===== */
function ema(values,n){
 if(values.length<n)return [];
 let current=values.slice(0,n).reduce((a,b)=>a+b,0)/n;
 const out=[current],k=2/(n+1);
 for(let i=n;i<values.length;i++){
  current=values[i]*k+current*(1-k);
  out.push(current);
 }
 return out;
}
function rsi(values){
 if(values.length<15)return 50;
 let gain=0,loss=0;
 for(let i=values.length-14;i<values.length;i++){
  const d=values[i]-values[i-1];
  if(d>0)gain+=d;else loss-=d;
 }
 if(loss===0)return 100;
 return 100-100/(1+gain/loss);
}

/* ===== 未来60分钟方向分析 ===== */
function analyze(s){
 const list=state.histories[s];
 if(!list||list.length<60)return null;
 const close=list.map(c=>c.close);
 const volume=list.map(c=>c.volume);
 const last=list[list.length-1];
 const e9=ema(close,9),e21=ema(close,21);
 const e12=ema(close,12),e26=ema(close,26);
 const rv=rsi(close);
 const macd=e12.at(-1)-e26.at(-1);
 const bullEMA=e9.at(-1)>e21.at(-1);

 const recent=volume.slice(-5).reduce((a,b)=>a+b,0)/5;
 const prior=volume.slice(-25,-5).reduce((a,b)=>a+b,0)/20;
 const volumeRatio=prior>0?recent/prior:1;

 const takerRatio=last.volume>0?last.takerBuy/last.volume:.5;
 const tradeBuy=state.buy1[s]||0;
 const tradeSell=state.sell1[s]||0;
 const flowRatio=tradeBuy+tradeSell>0?
  tradeBuy/(tradeBuy+tradeSell):takerRatio;

 let bull=0,bear=0;
 if(bullEMA)bull+=25;else bear+=25;
 if(macd>0)bull+=20;else bear+=20;
 if(rv>52&&rv<70)bull+=15;
 else if(rv<48&&rv>30)bear+=15;
 else if(rv>=70)bear+=10;
 else if(rv<=30)bull+=10;
 if(volumeRatio>1.2){
  if(last.close>=list.at(-2).close)bull+=15;
  else bear+=15;
 }
 if(takerRatio>.55)bull+=10;
 else if(takerRatio<.45)bear+=10;
 if(flowRatio>.55)bull+=15;
 else if(flowRatio<.45)bear+=15;

 const sum=bull+bear||1;
 const bp=Math.round(bull/sum*100);
 const sp=100-bp;
 const direction=bp>=60?"偏多":sp>=60?"偏空":"震荡";
 return{
  symbol:s,price:last.close,bull:bp,bear:sp,direction,
  rsi:rv,macd,emaBull,volumeRatio,takerRatio,flowRatio,
  time:Date.now()
 };
}

function renderAnalysis(a){
 if(!a||a.symbol!==state.symbol)return;
 $("direction").textContent=a.direction;
 $("direction").className="signal "+(a.direction==="偏多"?"g":a.direction==="偏空"?"r":"y");
 $("bull").textContent=a.bull+"/100";
 $("bear").textContent=a.bear+"/100";
 $("bullbar").style.width=a.bull+"%";
 $("bearbar").style.width=a.bear+"%";
 $("rsi").textContent=a.rsi.toFixed(1);
 $("macd").textContent=a.macd>0?"多头":"空头";
 $("macd").className=a.macd>0?"g":"r";
 $("ema").textContent=a.emaBull?"多头排列":"空头排列";
 $("ema").className=a.emaBull?"g":"r";
 $("volTrend").textContent=a.volumeRatio.toFixed(2)+"倍";
 $("flow").textContent=a.flowRatio>.55?"主动买入占优":a.flowRatio<.45?"主动卖出占优":"力量接近";
 $("analysisStatus").textContent="10秒自动分析";
}

/* ===== 自动扫描 ===== */
function renderScan(){
 const rows=SYMBOLS.map(s=>{
  const t=state.ticker[s],a=analyze(s);
  if(!t)return null;
  return {s,t,a};
 }).filter(Boolean);
 $("scanStatus").textContent="行情 "+rows.length+"/"+SYMBOLS.length;
 $("scanCount").textContent=rows.length+"/"+SYMBOLS.length;
 $("coins").innerHTML=rows.map(x=>{
  const p=Number(x.t.P),a=x.a;
  const dir=a?a.direction:"指标不足";
  return `<tr data-symbol="${x.s}">
   <td>${x.s}</td>
   <td>${fmt(x.t.c)}</td>
   <td class="${p>=0?"g":"r"}">${p>=0?"+":""}${p.toFixed(2)}%</td>
   <td>${compact(x.t.q)}</td>
   <td>${a?a.bull:"--"}</td>
   <td class="${dir==="偏多"?"g":dir==="偏空"?"r":"y"}">${dir}</td>
  </tr>`;
 }).join("")||'<tr><td colspan="6">等待行情数据</td></tr>';
}

/* ===== 预测记录 ===== */
function recordPredictions(){
 const now=Date.now();
 for(const s of SYMBOLS){
  const a=analyze(s);
  if(!a)continue;
  const last=state.predictions.filter(x=>x.symbol===s).at(-1);
  if(last&&now-last.time<60000)continue;
  if(a.direction==="震荡")continue;
  state.predictions.push({
   symbol:s,time:now,price:a.price,
   direction:a.direction,bull:a.bull,
   verified:false,correct:null
  });
 }
 verifyPredictions();
 saveRecords();
 renderHistory();
}
function verifyPredictions(){
 const now=Date.now();
 state.predictions.forEach(p=>{
  if(p.verified||now<p.time+60*60*1000)return;
  const t=state.ticker[p.symbol];
  if(!t)return;
  const current=Number(t.c);
  if(!current)return;
  p.verified=true;
  p.endPrice=current;
  p.correct=p.direction==="偏多"?current>p.price:current<p.price;
 });
}
function renderHistory(){
 const all=state.predictions;
 const done=all.filter(x=>x.verified);
 const correct=done.filter(x=>x.correct);
 $("recordCount").textContent=all.length;
 $("verifiedCount").textContent=done.length;
 $("correctCount").textContent=correct.length;
 $("accuracy").textContent=done.length?
  (correct.length/done.length*100).toFixed(1)+"%":"--";
 $("history").innerHTML=all.slice(-50).reverse().map(p=>
 `<tr>
 <td>${new Date(p.time).toLocaleTimeString()}</td>
 <td>${p.symbol}</td>
 <td>${fmt(p.price)}</td>
 <td class="${p.direction==="偏多"?"g":"r"}">${p.direction}</td>
 <td>${p.bull}</td>
 <td>${!p.verified?"等待60分钟":p.correct?"正确":"错误"}</td>
 </tr>`
 ).join("")||'<tr><td colspan="6">等待预测记录</td></tr>';
}
$("clearHistory").onclick=()=>{
 if(confirm("确定清空本地预测记录？")){
  state.predictions=[];saveRecords();renderHistory();
 }
};

/* ===== 每10秒执行 ===== */
function autoAnalyze(){
 let ready=0;
 SYMBOLS.forEach(s=>{
  const a=analyze(s);
  if(a)ready++;
  if(s===state.symbol&&a)renderAnalysis(a);
 });
 renderScan();
 verifyPredictions();
 recordPredictions();
 $("engineState").textContent=ready+"/10 已完成";
 $("engineState").className=ready?"g":"r";
 $("topStatus").textContent=ready?"● 自动分析运行中":"● 等待有效数据";
 $("topStatus").className=ready?"g":"y";
}
function resetMinuteFlow(){
 SYMBOLS.forEach(s=>{
  state.buy1[s]=0;
  state.sell1[s]=0;
 });
 renderTradeStats();
}

/* ===== 切换币种 ===== */
async function selectSymbol(s){
 state.symbol=s;
 $("symbol").value=s;
 $("price").textContent="读取行情...";
 $("funding").textContent="读取中";
 $("oi").textContent="读取中";
 renderChart();
 renderSelectedPrice();
 renderTradeStats();
 const list=state.histories[s];
 if(!list||list.length<60){
  try{await loadHistory(s);renderChart();}
  catch(e){console.error(e);}
 }
 await loadContract();
 const a=analyze(s);
 if(a)renderAnalysis(a);
}
$("symbol").onchange=e=>selectSymbol(e.target.value);
$("coins").addEventListener("click",e=>{
 const tr=e.target.closest("tr[data-symbol]");
 if(tr)selectSymbol(tr.dataset.symbol);
});

/* ===== 手动周期切换：图表显示 ===== */
document.querySelectorAll(".tf").forEach(b=>{
 b.onclick=async()=>{
  document.querySelectorAll(".tf").forEach(x=>x.classList.remove("active"));
  b.classList.add("active");
  state.tf=b.dataset.tf;
  try{
   const data=await request(
    `${API}/fapi/v1/klines?symbol=${state.symbol}&interval=${state.tf}&limit=150`,
    "klineState"
   );
   state.candle.setData(data.map(k=>({
    time:Math.floor(k[0]/1000),open:+k[1],high:+k[2],low:+k[3],close:+k[4]
   })));
   state.volSeries.setData(data.map(k=>({
    time:Math.floor(k[0]/1000),value:+k[5],
    color:+k[4]>=+k[1]?"rgba(14,203,129,.55)":"rgba(246,70,93,.55)"
   })));
   state.chart.timeScale().fitContent();
  }catch(e){alertLog("切换K线失败："+e.message,"r");}
 };
});

/* ===== 重新连接 ===== */
$("retry").onclick=()=>{
 connectSocket();
 loadAllHistory();
 loadContract();
};

/* ===== 手机返回前台后自动恢复 ===== */
document.addEventListener("visibilitychange",()=>{
 if(!document.hidden){
  if(!state.ws||state.ws.readyState!==WebSocket.OPEN)connectSocket();
  loadContract();
  autoAnalyze();
 }
});

/* ===== 启动 ===== */
async function boot(){
 initChart();
 renderHistory();
 setStatus("engineState","启动中",true);
 connectSocket();
 await loadAllHistory();
 await selectSymbol("BTCUSDT");
 autoAnalyze();
 setInterval(autoAnalyze,10000);
 setInterval(resetMinuteFlow,60000);
 setInterval(loadContract,60000);
}
boot();
</script>
</body>
</html>


