
const express = require("express");
const http = require("http");
const WebSocket = require("ws");

const app = express();
const server = http.createServer(app);
const wss = new WebSocket.Server({ noServer: true });

const PORT = process.env.PORT || 3000;
const BINANCE = "https://fapi.binance.com";

app.use(express.static("."));
app.get("/health", (req, res) => {
  res.json({ ok: true, service: "BTC Cloud Quant Monitor" });
});

const symbols = [
  "BTCUSDT","ETHUSDT","BNBUSDT","SOLUSDT","XRPUSDT",
  "DOGEUSDT","ADAUSDT","LINKUSDT","AVAXUSDT","TRXUSDT"
];

const clients = new Set();
const market = {
  prices: {},
  indicators: {},
  candles: [],
  signals: {},
  updatedAt: null
};

async function getJSON(path) {
  const response = await fetch(BINANCE + path);
  if (!response.ok) throw new Error("Binance HTTP " + response.status);
  return response.json();
}

async function updatePrice(symbol) {
  try {
    const data = await getJSON(
      "/fapi/v1/ticker/price?symbol=" + symbol
    );
    market.prices[symbol] = Number(data.price);
  } catch (e) {
    console.log(symbol, "价格获取失败:", e.message);
  }
}

async function updateIndicators(symbol) {
  try {
    const results = await Promise.all([
      getJSON("/fapi/v1/premiumIndex?symbol=" + symbol),
      getJSON("/fapi/v1/openInterest?symbol=" + symbol),
      getJSON("/fapi/v1/ticker/24hr?symbol=" + symbol)
    ]);

    market.indicators[symbol] = {
      fundingRate: results[0].lastFundingRate,
      nextFundingTime: results[0].nextFundingTime,
      markPrice: results[0].markPrice,
      openInterest: results[1].openInterest,
      volume: results[2].volume,
      quoteVolume: results[2].quoteVolume,
      changePercent: results[2].priceChangePercent
    };
  } catch (e) {
    console.log(symbol, "指标获取失败:", e.message);
  }
}

async function updateCandles() {
  try {
    const data = await getJSON(
      "/fapi/v1/klines?symbol=BTCUSDT&interval=1m&limit=100"
    );

    market.candles = data.map(k => ({
      time: k[0],
      open: Number(k[1]),
      high: Number(k[2]),
      low: Number(k[3]),
      close: Number(k[4]),
      volume: Number(k[5])
    }));
  } catch (e) {
    console.log("K线获取失败:", e.message);
  }
}

function calculateSignals() {
  for (const symbol of symbols) {
    const price = market.prices[symbol];
    const candles = symbol === "BTCUSDT" ? market.candles : [];

    if (!price) continue;

    let direction = "观望";
    let strength = 0;

    if (candles.length >= 20) {
      const closes = candles.map(k => k.close);
      const shortAvg = closes.slice(-5).reduce((a,b)=>a+b,0)/5;
      const longAvg = closes.slice(-20).reduce((a,b)=>a+b,0)/20;

      if (shortAvg > longAvg * 1.001) {
        direction = "上涨";
        strength = 65;
      } else if (shortAvg < longAvg * 0.999) {
        direction = "下跌";
        strength = 65;
      }
    }

    market.signals[symbol] = {
      direction,
      strength,
      price,
      time: new Date().toLocaleTimeString("zh-CN"),
      horizon: "60分钟",
      type: "技术指标启发式信号"
    };
  }
}

function broadcast() {
  const message = JSON.stringify({
    type: "snapshot",
    prices: market.prices,
    indicators: market.indicators,
    candles: market.candles,
    signals: market.signals,
    updatedAt: market.updatedAt
  });

  for (const client of clients) {
    if (client.readyState === WebSocket.OPEN) {
      client.send(message);
    }
  }
}

async function scan() {
  await Promise.all(symbols.map(updatePrice));
  await Promise.all(symbols.map(updateIndicators));
  await updateCandles();

  calculateSignals();
  market.updatedAt = new Date().toISOString();
  broadcast();

  console.log("扫描完成", market.updatedAt);
}

app.get("/api/status", (req, res) => {
  res.json({
    ok: true,
    updatedAt: market.updatedAt,
    symbols,
    prices: market.prices,
    indicators: market.indicators,
    candles: market.candles,
    signals: market.signals
  });
});

app.get("/api/klines", async (req, res) => {
  try {
    const symbol = String(req.query.symbol || "BTCUSDT").toUpperCase();
    if (!symbols.includes(symbol)) {
      return res.status(400).json({ error: "不支持的币种" });
    }
    const interval = String(req.query.interval || "1m");
    const allowed = ["1m","3m","5m","15m","30m","1h","4h"];
    if (!allowed.includes(interval)) {
      return res.status(400).json({ error: "不支持的周期" });
    }
    const data = await getJSON(
      "/fapi/v1/klines?symbol=" + symbol +
      "&interval=" + interval + "&limit=100"
    );
    res.json(data);
  } catch (e) {
    res.status(502).json({ error: e.message });
  }
});

server.on("upgrade", (request, socket, head) => {
  if (request.url !== "/ws") {
    socket.destroy();
    return;
  }

  wss.handleUpgrade(request, socket, head, ws => {
    wss.emit("connection", ws, request);
  });
});

wss.on("connection", ws => {
  clients.add(ws);

  ws.send(JSON.stringify({
    type: "snapshot",
    prices: market.prices,
    indicators: market.indicators,
    candles: market.candles,
    signals: market.signals,
    updatedAt: market.updatedAt
  }));

  ws.on("close", () => clients.delete(ws));
  ws.on("error", () => clients.delete(ws));
});

server.listen(PORT, () => {
  console.log("云端量化监控后台启动，端口:", PORT);
  scan();
  setInterval(scan, 10000);
});
