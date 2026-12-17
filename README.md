ptc-quant-simulator
index.htm1
<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>BTC量化模拟器</title>
<style>
*{box-sizing:border-box}
body{
  margin:0;padding:18px;
  background:#10151f;color:#fff;
  font-family:-apple-system,BlinkMacSystemFont,sans-serif
}
.card{
  background:#1c2635;padding:17px;
  border-radius:14px;margin:14px 0
}
h2{margin:5px 0 18px}
.price{font-size:29px;font-weight:bold;color:#f5c542}
input,select{
  width:100%;padding:13px;margin:8px 0;
  border:0;border-radius:8px;
  background:#303c50;color:white;font-size:16px
}
button{
  padding:14px;border:0;border-radius:9px;
  color:white;font-size:16px;font-weight:bold;
  width:100%;margin:5px 0
}
.long{background:#16a36a}
.short{background:#d94b57}
.close{background:#52647d}
small{color:#aab6c8}
.green{color:#25d995}
.red{color:#ff6574}
.row{display:flex;justify-content:space-between;margin:12px 0}
</style>
</head>
<body>

<h2>₿ BTC 量化模拟交易</h2>

<div class="card">
  <small>BTC/USDT 最新参考价格</small>
  <div class="price" id="price">加载中...</div>
  <small id="status">正在获取公开行情</small>
  <button class="close" onclick="refresh()">刷新行情</button>
</div>

<div class="card">
  <h3>模拟账户</h3>
  <div class="row">
    <span>初始模拟资金</span><b>1000 USDT</b>
  </div>
  <div class="row">
    <span>可用余额</span><b id="balance">1000.00</b>
  </div>
  <div class="row">
    <span>累计模拟盈亏</span><b id="total">0.00</b>
  </div>
</div>

<div class="card">
  <h3>开仓设置</h3>

  <small>保证金 USDT</small>
  <input id="margin" type="number" value="10" min="1">

  <small>杠杆倍数</small>
  <select id="lev">
    <option>1</option>
    <option>5</option>
    <option>10</option>
    <option>20</option>
    <option>50</option>
    <option>100</option>
    <option selected>150</option>
  </select>

  <small>交易方向</small>
  <button class="long" onclick="openPosition('LONG')">
    模拟开多 LONG
  </button>
  <button class="short" onclick="openPosition('SHORT')">
    模拟开空 SHORT
  </button>
</div>

<div class="card">
  <h3>当前持仓</h3>
  <div id="position">暂无持仓</div>
  <button class="close" onclick="closePosition()">
    模拟平仓
  </button>
</div>

<div class="card">
  <h3>风险提示</h3>
  <div class="row">
    <span>手续费估算</span><b>单边0.05%</b>
  </div>
  <div class="row">
    <span>模拟维持保证金率</span><b>0.5%</b>
  </div>
  <small>
    本程序仅供学习。强平价格为简化估算，
    不代表币安真实合约强平规则。
    不包含资金费率、滑点和真实撮合。
  </small>
</div>

<script>
let price=0;
let balance=1000;
let total=0;
let position=null;

const feeRate=0.0005;
const maintenance=0.005;

async function refresh(){
  try{
    const r=await fetch(
      'https://data-api.binance.vision/api/v3/ticker/price?symbol=BTCUSDT'
    );
    if(!r.ok)throw Error('行情请求失败');
    const d=await r.json();
    price=Number(d.price);
    document.getElementById('price').textContent=
      price.toLocaleString('en-US',{
        minimumFractionDigits:2,
        maximumFractionDigits:2
      })+' USDT';
    document.getElementById('status').textContent=
      '公开行情连接成功';
    render();
  }catch(e){
    document.getElementById('status').textContent=
      '行情连接失败，可稍后重试';
  }
}

function openPosition(side){
  if(position)return alert('请先平掉当前仓位');
  if(!price)return alert('尚未获取行情');

  const margin=Number(
    document.getElementById('margin').value
  );
  const lev=Number(
    document.getElementById('lev').value
  );

  if(!Number.isFinite(margin)||margin<=0||margin>balance)
    return alert('保证金金额不正确或余额不足');

  if(!Number.isInteger(lev)||lev<1||lev>150)
    return alert('杠杆范围为1至150');

  const notional=margin*lev;
  const qty=notional/price;
  const fee=notional*feeRate;

  if(fee>=margin)return alert('保证金不足以覆盖开仓手续费');

  balance-=margin+fee;

  position={
    side,entry:price,margin,lev,qty,
    liq:side==='LONG'
      ?price*(1-1/lev+maintenance)
      :price*(1+1/lev-maintenance)
  };

  render();
}

function calc(){
  if(!position||!price)return null;

  const p=position;
  const direction=p.side==='LONG'?1:-1;
  const gross=direction*(price-p.entry)*p.qty;
  const closeFee=price*p.qty*feeRate;
  const net=gross-closeFee;

  return {gross,closeFee,net};
}

function closePosition(){
  if(!position)return alert('当前没有持仓');

  const p=position;
  const result=calc();

  balance+=p.margin+result.gross-result.closeFee;
  total+=result.net;

  position=null;
  render();
}

function render(){
  document.getElementById('balance').textContent=
    balance.toFixed(2)+' USDT';

  const t=document.getElementById('total');
  t.textContent=total.toFixed(2)+' USDT';
  t.className=total>=0?'green':'red';

  const el=document.getElementById('position');

  if(!position){
    el.innerHTML='暂无持仓';
    return;
  }

  const p=position;
  const r=calc();

  el.innerHTML=`
    <div class="row">
      <span>方向</span><b>${p.side}</b>
    </div>
    <div class="row">
      <span>开仓价格</span><b>${p.entry.toFixed(2)}</b>
    </div>
    <div class="row">
      <span>杠杆</span><b>${p.lev}倍</b>
    </div>
    <div class="row">
      <span>保证金</span><b>${p.margin.toFixed(2)} USDT</b>
    </div>
    <div class="row">
      <span>预估强平价格</span><b>${p.liq.toFixed(2)}</b>
    </div>
    <div class="row">
      <span>模拟净盈亏</span>
      <b class="${r.net>=0?'green':'red'}">
        ${r.net.toFixed(4)} USDT
      </b>
    </div>
  `;

  const liquidated=p.side==='LONG'
    ?price<=p.liq:price>=p.liq;

  if(liquidated){
    total-=p.margin;
    position=null;
    alert('模拟触及强平价，仓位已按简化模型清算');
    render();
  }
}

setInterval(refresh,10000);
refresh();
</script>

</body>
</html>
