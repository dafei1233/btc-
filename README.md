ptc-quant-simulator
index.htm1

<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>BINANCE QUANT LIVE</title>
<script src="https://unpkg.com/lightweight-charts@4.2.2/dist/lightweight-charts.standalone.production.js"></script>
<style>
:root{--bg:#0b0e11;--panel:#181a20;--line:#292d35;--yellow:#f0b90b;--green:#0ecb81;--red:#f6465d;--muted:#848e9c}
*{box-sizing:border-box}
body{margin:0;background:var(--bg);color:#eaecef;font:14px Arial,sans-serif}
header{height:58px;background:#181a20;border-bottom:1px solid var(--line);display:flex;align-items:center;justify-content:space-between;padding:0 15px;position:sticky;top:0;z-index:5}
.logo{font-size:19px;font-weight:bold;color:var(--yellow)}
.status{font-size:11px;color:var(--muted)}
.wrap{padding:12px;max-width:1450px;margin:auto}
.panel{background:var(--panel);border:1px solid var(--line);border-radius:9px;padding:13px;margin-bottom:12px;min-width:0}
h3{font-size:14px;margin:0 0 13px;color:#eaecef}
.muted{color:var(--muted);font-size:11px}
.price{font-size:30px;font-weight:bold;margin:8px 0}
.green{color:var(--green)!important}.red{color:var(--red)!important}.yellow{color:var(--yellow)!important}
.grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:9px}
.metric{background:#20232b;border-radius:7px;padding:11px;min-width:0}
.metric b{display:block;font-size:17px;margin-top:8px;overflow-wrap:anywhere}
.metric small{color:var(--muted);font-size:11px}
.flex{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap}
button,select{background:#252932;border:1px solid #343945;color:#eaecef;border-radius:5px;padding:9px 11px;font-size:12px}
button.active{background:var(--yellow);color:#111;border-color:var(--yellow);font-weight:bold}
button:active{opacity:.7}
#chart{height:310px;width:100%}
.signal{font-size:25px;font-weight:bold;margin:8px 0}
.bar{height:9px;border-radius:8px;background:#30343d;overflow:hidden;display:flex;margin:9px 0}
.buybar{background:var(--green);height:100%}
.sellbar{background:var(--red);height:100%}
table{width:100%;border-collapse:collapse;white-space:nowrap;font-size:12px}
th,td{padding:11px 8px;border-bottom:1px solid var(--line);text-align:right}
th{color:var(--muted);font-weight:normal}
td:first-child,th:first-child{text-align:left}
tbody tr{cursor:pointer}
tbody tr:hover{background:#252932}
.scroll{overflow:auto;max-height:390px}
.tag{padding:4px 7px;border-radius:4px;background:#282d35;font-size:11px}
.notice{color:var(--muted);font-size:11px;line-height:1.7}
.signalrow{padding:9px 0;border-bottom:1px solid var(--line);display:flex;justify-content:space-between;gap:8px}
@media(max-width:650px){
 .grid{grid-template-columns:repeat(2,minmax(0,1fr))}
 #chart{height:260px}
 .price{font-size:25px}
 header{padding:0 10px}
 .wrap{padding:8px}
 .panel{padding:11px}
}
</style>
</head>
<body>
<header>
 <div class="logo">BINANCE <span style="color:white">QUANT LIVE</span></div>
 <div class="status" id="connection">● 正在连接行情...</div>
</header>

<div class="wrap">
 <div class="panel">
  <div class="flex">
   <div>
    <div class="flex">
     <h3 style="margin:0">U本位永续合约</h3>
     <span class="tag">LIVE</span>
    </div>
    <select id="symbol">
     <option>BTCUSDT</option><option>ETHUSDT</option>
     <option>BNBUSDT</option><option>SOLUSDT</option>
     <option>XRPUSDT</option><option>DOGEUSDT</option>
     <option>ADAUSDT</option><option>LINKUSDT</option>
     <option>AVAXUSDT</option><option>TRXUSDT</option>
    </select>
   </div>
   <div class="muted">数据来源：Binance Futures</div>
  </div>
  <div class="price" id="price">等待行情...</div>
  <div id="change" class="muted">24小时涨跌：--</div>
 </div>

 <div class="grid">
  <div class="metric"><small>24小时成交额</small><b id="turnover">--</b></div>
  <div class="metric"><small>24小时成交量</small><b id="volume">--</b></div>
  <div class="metric"><small>资金费率</small><b id="funding">--</b></div>
  <div class="metric"><small>未平仓量 OI</small><b id="oi">--</b></div>
  <div class="metric"><small>主动买入量</small><b class="green" id="buy">--</b></div>
  <div class="metric"><small>主动卖出量</small><b class="red" id="sell">--</b></div>
  <div class="metric"><small>买卖成交差</small><b id="delta">--</b></div>
  <div class="metric"><small>当前成交活跃度</small><b id="activity">--</b></div>
 </div>

 <div class="panel" style="margin-top:12px">
  <div class="flex">
   <h3>K线实时监控</h3>
   <div class="flex">
    <button class="active tf" data-tf="1m">1分钟</button>
    <button class="tf" data-tf="5m">5分钟</button>
    <button class="tf" data-tf="15m">15分钟</button>
    <button class="tf" data-tf="1h">1小时</button>
   </div>
  </div>
  <div id="chart"></div>
  <div class="muted" style="margin-top:8px">绿色：上涨K线　红色：下跌K线　下方：成交量</div>
 </div>

 <div class="panel">
  <h3>未来60分钟方向分析</h3>
  <div class="grid">
   <div class="metric">
    <small>方向判断</small>
    <div class="signal" id="direction">计算中</div>
   </div>
   <div class="metric">
    <small>模型多头评分</small>
    <b class="green" id="bull">--</b>
   </div>
   <div class="metric">
    <small>模型空头评分</small>
    <b class="red" id="bear">--</b>
   </div>
   <div class="metric">
    <small>下次更新</small>
    <b id="countdown">60秒</b>
   </div>
  </div>
  <div style="margin-top:15px">
   <div class="flex"><span class="green">多头力量</span><span class="red">空头力量</span></div>
   <div class="bar">
    <div class="buybar" id="bullbar" style="width:50%"></div>
    <div class="sellbar" id="bearbar" style="width:50%"></div>
   </div>
  </div>
  <div class="signalrow"><span class="muted">RSI (14)</span><b id="rsi">--</b></div>
  <div class="signalrow"><span class="muted">MACD</span><b id="macd">--</b></div>
  <div class="signalrow"><span class="muted">EMA 趋势</span><b id="ema">--</b></div>
  <div class="signalrow"><span class="muted">成交量趋势</span><b id="voltrend">--</b></div>
  <div class="signalrow"><span class="muted">买卖力量</span><b id="flow">--</b></div>
  <div class="notice" style="margin-top:12px">
   评分是技术指标综合分数，不是真实胜率。未来60分钟方向判断属于模型估算，不构成交易保证。
  </div>
 </div>

 <div class="panel">
  <h3>实时成交量分析</h3>
  <div class="grid">
   <div class="metric"><small>近1分钟主动买入</small><b id="buy1" class="green">--</b></div>
   <div class="metric"><small>近1分钟主动卖出</small><b id="sell1" class="red">--</b></div>
   <div class="metric"><small>近1分钟总成交</small><b id="total1">--</b></div>
   <div class="metric"><small>成交买方占比</small><b id="buyratio">--</b></div>
  </div>
  <div class="notice" style="margin-top:10px">主动买入/卖出根据逐笔成交方向统计。这里只统计当前连接期间收到的成交，断线期间的数据不会自动补齐。</div>
 </div>

 <div class="panel">
  <div class="flex">
   <h3>主流币自动扫描</h3>
   <span class="tag" id="scanstatus">扫描中</span>
  </div>
  <div class="scroll">
   <table>
    <thead><tr><th>交易对</th><th>最新价格</th><th>24h涨跌</th><th>成交额</th><th>方向参考</th></tr></thead>
    <tbody id="coins"></tbody>
   </table>
  </div>
 </div>

 <div class="panel">
  <div class="flex">
   <h3>行情异动预警</h3>
   <button id="clear">清空记录</button>
  </div>
  <div id="alerts"><div class="muted">等待行情异动...</div></div>
 </div>

 <div class="panel">
  <h3>系统运行信息</h3>
  <div class="signalrow"><span class="muted">行情连接</span><b id="wsstate">连接中</b></div>
  <div class="signalrow"><span class="muted">当前监控</span><b id="current">BTCUSDT</b></div>
  <div class="signalrow"><span class="muted">最后更新时间</span><b id="updated">--</b></div>
  <div class="signalrow"><span class="muted">扫描币种数量</span><b id="scancount">--</b></div>
  <p class="notice">本程序仅使用币安公开行情接口，不需要填写 API Key，不会访问账户资产，也不会自动下单。刷新网页后重新连接。</p>
 </div>
</div>

<script>
const $=id=>document.getElementById(id);
const fmt=n=>Number(n).toLocaleString("en-US",{maximumFractionDigits:2});
const short=n=>n>=1e9?(n/1e9).toFixed(2)+"B":n>=1e6?(n/1e6).toFixed(2)+"M":n>=1e3?(n/1e3).toFixed(2)+"K":fmt(n);
const state={
 symbol:"BTCUSDT",tf:"1m",ticker:{},candles:[],
 trades:{buy:0,sell:0,buyQty:0,sellQty:0},
 minute:{buy:0,sell:0,buyQty:0,sellQty:0},
 lastMinute:Date.now(),priceHistory:[],alerts:[],
 ws:null,ws2:null,chart:null,candleSeries:null,volumeSeries:null,
 analysisTimer:60,previousVolume:0
};
const api="https://fapi.binance.com";

function alertMsg(msg,color="yellow"){
 const now=new Date().toLocaleTimeString();
 state.alerts.unshift({msg,color,now});
 state.alerts=state.alerts.slice(0,30);
 $("alerts").innerHTML=state.alerts.map(a=>
 `<div class="signalrow"><span class="${a.color}">${a.msg}</span><span class="muted">${a.now}</span></div>`
 ).join("");
}
$("clear").onclick=()=>{state.alerts=[];$("alerts").innerHTML='<div class="muted">暂无预警</div>';};

function setConnection(ok,msg){
 $("connection").textContent=ok?"● "+msg:"● "+msg;
 $("connection").style.color=ok?"#0ecb81":"#f6465d";
 $("wsstate").textContent=ok?"正常":"连接异常";
 $("wsstate").className=ok?"green":"red";
}
function socketMain(){
 const url="wss://fstream.binance.com/ws/!ticker@arr";
 try{
  state.ws=new WebSocket(url);
  state.ws.onopen=()=>setConnection(true,"币安行情已连接");
  state.ws.onmessage=e=>{
   const arr=JSON.parse(e.data);
   if(!Array.isArray(arr))return;
   arr.forEach(t=>{
    if(!t.s||!t.s.endsWith("USDT"))return;
    state.ticker[t.s]=t;
   });
   renderCoins();
   renderSelected();
  };
  state.ws.onclose=()=>{setConnection(false,"行情断开，尝试重连");setTimeout(socketMain,4000);};
  state.ws.onerror=()=>state.ws.close();
 }catch(e){setTimeout(socketMain,5000);}
}

function closeTradeSocket(){
 if(state.ws2){state.ws2.onclose=null;state.ws2.close();state.ws2=null;}
}
function connectSelected(){
 closeTradeSocket();
 const s=state.symbol.toLowerCase();
 const url=`wss://fstream.binance.com/stream?streams=${s}@aggTrade/${s}@kline_${state.tf}`;
 try{
  state.ws2=new WebSocket(url);
  state.ws2.onmessage=e=>{
   const msg=JSON.parse(e.data).data;
   if(msg.e==="aggTrade"){
    const qty=Number(msg.q),price=Number(msg.p),value=qty*price;
    const buyerIsMaker=msg.m;
    if(buyerIsMaker){state.trades.sell+=value;state.trades.sellQty+=qty;state.minute.sell+=value;state.minute.sellQty+=qty;}
    else{state.trades.buy+=value;state.trades.buyQty+=qty;state.minute.buy+=value;state.minute.buyQty+=qty;}
    renderTrades();
   }
   if(msg.e==="kline"){
    const k=msg.k;
    const candle={time:Math.floor(k.t/1000),open:+k.o,high:+k.h,low:+k.l,close:+k.c};
    state.candleSeries.update(candle);
    state.volumeSeries.update({time:candle.time,value:+k.v,color:+k.c>=+k.o?"rgba(14,203,129,.5)":"rgba(246,70,93,.5)"});
    state.candles[state.candles.length-1]=candle;
    analyze();
   }
  };
 }catch(e){alertMsg("成交数据连接失败");}
}

function initChart(){
 const el=$("chart");
 state.chart=LightweightCharts.createChart(el,{
  width:el.clientWidth,height:el.clientHeight,
  layout:{background:{color:"#181a20"},textColor:"#848e9c"},
  grid:{vertLines:{color:"#242832"},horzLines:{color:"#242832"}},
  rightPriceScale:{borderColor:"#333"},
  timeScale:{borderColor:"#333",timeVisible:true,secondsVisible:false},
  crosshair:{mode:0}
 });
 state.candleSeries=state.chart.addCandlestickSeries({
  upColor:"#0ecb81",downColor:"#f6465d",
  borderUpColor:"#0ecb81",borderDownColor:"#f6465d",
  wickUpColor:"#0ecb81",wickDownColor:"#f6465d"
 });
 state.volumeSeries=state.chart.addHistogramSeries({
  priceFormat:{type:"volume"},
  priceScaleId:"volume",
  scaleMargins:{top:.8,bottom:0}
 });
 state.chart.priceScale("volume").applyOptions({scaleMargins:{top:.82,bottom:0}});
 window.addEventListener("resize",()=>state.chart.applyOptions({width:el.clientWidth}));
}

async function loadKlines(){
 try{
  const r=await fetch(`${api}/fapi/v1/klines?symbol=${state.symbol}&interval=${state.tf}&limit=150`);
  if(!r.ok)throw Error("HTTP "+r.status);
  const a=await r.json();
  state.candles=a.map(k=>({
   time:Math.floor(k[0]/1000),open:+k[1],high:+k[2],low:+k[3],close:+k[4]
  }));
  state.candleSeries.setData(state.candles);
  state.volumeSeries.setData(a.map(k=>({
   time:Math.floor(k[0]/1000),value:+k[5],
   color:+k[4]>=+k[1]?"rgba(14,203,129,.5)":"rgba(246,70,93,.5)"
  })));
  state.chart.timeScale().fitContent();
  analyze();
 }catch(e){alertMsg("K线读取失败："+e.message,"red");}
}

async function loadContract(){
 const s=state.symbol;
 try{
  const [p,o]=await Promise.all([
   fetch(`${api}/fapi/v1/premiumIndex?symbol=${s}`),
   fetch(`${api}/fapi/v1/openInterest?symbol=${s}`)
  ]);
  if(p.ok){
   const x=await p.json();
   $("funding").textContent=(Number(x.lastFundingRate)*100).toFixed(4)+"%";
   $("funding").className=Number(x.lastFundingRate)>=0?"green":"red";
  }
  if(o.ok){
   const x=await o.json();
   $("oi").textContent=short(Number(x.openInterest));
  }
 }catch(e){$("funding").textContent="接口不可用";}
}

function renderSelected(){
 const t=state.ticker[state.symbol];
 if(!t)return;
 const price=Number(t.c);
 const change=Number(t.P);
 $("price").textContent=fmt(price);
 $("price").className="price "+(change>=0?"green":"red");
 $("change").textContent=`24小时涨跌 ${change>=0?"+":""}${change.toFixed(2)}%  |  最高 ${fmt(t.h)}  |  最低 ${fmt(t.l)}`;
 $("change").className=change>=0?"green":"red";
 $("turnover").textContent=short(Number(t.q))+" USDT";
 $("volume").textContent=short(Number(t.v));
 $("current").textContent=state.symbol;
 $("updated").textContent=new Date().toLocaleTimeString();
 state.priceHistory.push({time:Date.now(),price});
 if(state.priceHistory.length>180)state.priceHistory.shift();
}

function renderTrades(){
 const b=state.minute.buy,s=state.minute.sell,total=b+s;
 $("buy").textContent=short(state.trades.buy)+" USDT";
 $("sell").textContent=short(state.trades.sell)+" USDT";
 $("delta").textContent=(b-s>=0?"+":"")+short(b-s)+" USDT";
 $("delta").className=b>=s?"green":"red";
 $("buy1").textContent=short(b)+" USDT";
 $("sell1").textContent=short(s)+" USDT";
 $("total1").textContent=short(total)+" USDT";
 $("buyratio").textContent=total?(b/total*100).toFixed(1)+"%":"--";
 $("activity").textContent=total?"活跃":"等待成交";
}

function renderCoins(){
 const rows=Object.values(state.ticker)
 .filter(t=>t.s.endsWith("USDT")&&Number(t.q)>0)
 .sort((a,b)=>Number(b.q)-Number(a.q)).slice(0,40);
 $("scancount").textContent=rows.length;
 $("scanstatus").textContent="实时扫描 "+rows.length+" 个";
 $("coins").innerHTML=rows.map(t=>{
  const p=Number(t.P),price=fmt(t.c);
  const dir=p>1?"偏多":p< -1?"偏空":"震荡";
  return `<tr data-symbol="${t.s}">
  <td>${t.s}</td><td>${price}</td>
  <td class="${p>=0?"green":"red"}">${p>=0?"+":""}${p.toFixed(2)}%</td>
  <td>${short(t.q)}</td><td class="${p>1?"green":p< -1?"red":""}">${dir}</td>
  </tr>`;
 }).join("");
}

$("coins").addEventListener("click",e=>{
 const tr=e.target.closest("tr[data-symbol]");
 if(tr)selectSymbol(tr.dataset.symbol);
});

async function selectSymbol(s){
 state.symbol=s;
 state.trades={buy:0,sell:0,buyQty:0,sellQty:0};
 state.minute={buy:0,sell:0,buyQty:0,sellQty:0};
 state.priceHistory=[];
 state.previousVolume=0;
 $("symbol").value=s;
 await loadKlines();
 connectSelected();
 loadContract();
 renderSelected();
}

$("symbol").onchange=e=>selectSymbol(e.target.value);

document.querySelectorAll(".tf").forEach(b=>{
 b.onclick=()=>{
  document.querySelectorAll(".tf").forEach(x=>x.classList.remove("active"));
  b.classList.add("active");
  state.tf=b.dataset.tf;
  loadKlines();
  connectSelected();
 };
});

function ema(values,period){
 if(values.length<period)return [];
 const k=2/(period+1);
 let result=[values.slice(0,period).reduce((a,b)=>a+b,0)/period];
 for(let i=period;i<values.length;i++)
 result.push(values[i]*k+result[result.length-1]*(1-k));
 return result;
}
function getRSI(v){
 if(v.length<15)return 50;
 let gains=0,losses=0;
 for(let i=v.length-14;i<v.length;i++){
  const d=v[i]-v[i-1];
  if(d>0)gains+=d;else losses-=d;
 }
 if(!losses)return 100;
 return 100-100/(1+gains/losses);
}
function analyze(){
 const c=state.candles;
 if(c.length<30)return;
 const closes=c.map(x=>x.close);
 const volumes=c.map(x=>x.close);
 const e9=ema(closes,9),e21=ema(closes,21);
 const fast=ema(closes,12),slow=ema(closes,26);
 const rsi=getRSI(closes);
 const macd=fast.length&&slow.length?fast.at(-1)-slow.at(-1):0;
 const emaBull=e9.length&&e21.length&&e9.at(-1)>e21.at(-1);
 const last=c.at(-1),prev=c.at(-2);
 const move=(last.close-prev.close)/prev.close*100;
 const recent=c.slice(-5).reduce((a,x)=>a+x.close,0)/5;
 const older=c.slice(-15,-5).reduce((a,x)=>a+x.close,0)/10;
 const volRecent=c.slice(-5).reduce((a,x)=>a+x.close,0);
 const volOlder=c.slice(-15,-5).reduce((a,x)=>a+x.close,0);
 const volumeUp=recent>older;
 const delta=state.minute.buy-state.minute.sell;
 let bull=0,bear=0;
 if(emaBull)bull+=30;else bear+=30;
 if(macd>0)bull+=20;else bear+=20;
 if(rsi>50&&rsi<70)bull+=15;
 else if(rsi<50&&rsi>30)bear+=15;
 else if(rsi>=70)bear+=10;
 else bull+=10;
 if(volumeUp){if(last.close>prev.close)bull+=15;else bear+=15;}
 if(delta>0)bull+=20;else if(delta<0)bear+=20;
 const total=bull+bear||1;
 const bp=Math.round(bull/total*100),sp=100-bp;
 $("bull").textContent=bp+"/100";
 $("bear").textContent=sp+"/100";
 $("bullbar").style.width=bp+"%";
 $("bearbar").style.width=sp+"%";
 let direction="震荡观望",cls="yellow";
 if(bp>=60){direction="偏多";cls="green";}
 if(sp>=60){direction="偏空";cls="red";}
 $("direction").textContent=direction;
 $("direction").className="signal "+cls;
 $("rsi").textContent=rsi.toFixed(2);
 $("rsi").className=rsi>70?"red":rsi<30?"green":"";
 $("macd").textContent=macd>0?"多头":"空头";
 $("macd").className=macd>0?"green":"red";
 $("ema").textContent=emaBull?"多头排列":"空头排列";
 $("ema").className=emaBull?"green":"red";
 $("voltrend").textContent=volumeUp?"近期价格均值上升":"近期价格均值下降";
 $("flow").textContent=delta>0?"主动买入占优":delta<0?"主动卖出占优":"暂时均衡";
 $("flow").className=delta>0?"green":delta<0?"red":"";
 if(Math.abs(move)>0.5)alertMsg(state.symbol+" 单根K线波动 "+move.toFixed(2)+"%","yellow");
}

function rotateMinute(){
 const b=state.minute.buy,s=state.minute.sell,total=b+s;
 if(total>0){
  alertMsg(state.symbol+" 近一分钟成交 "+short(total)+" USDT","yellow");
 }
 state.minute={buy:0,sell:0,buyQty:0,sellQty:0};
 state.lastMinute=Date.now();
 renderTrades();
}

function countdown(){
 state.analysisTimer--;
 $("countdown").textContent=Math.max(0,state.analysisTimer)+"秒";
 if(state.analysisTimer<=0){
  analyze();
  state.analysisTimer=60;
 }
}

socketMain();
initChart();
selectSymbol("BTCUSDT");
setInterval(countdown,1000);
setInterval(rotateMinute,60000);
setInterval(loadContract,30000);
setInterval(renderSelected,3000);
</script>
</body>
</html>

