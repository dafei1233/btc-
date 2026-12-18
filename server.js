const express = require("express");
const WebSocket = require("ws");

const app = express();
const PORT = process.env.PORT || 3000;

const HOST = "https://www.okx.com";
const SYMBOLS = [
  "BTC-USDT-SWAP",
  "ETH-USDT-SWAP",
  "BNB-USDT-SWAP",
  "SOL-USDT-SWAP",
  "XRP-USDT-SWAP",
  "DOGE-USDT-SWAP",
  "ADA-USDT-SWAP",
  "LINK-USDT-SWAP",
  "AVAX-USDT-SWAP",
  "TRX-USDT-SWAP"
];

app.use(express.json());
app.use(express.static("public"));

let latest = {
  updatedAt: null,
  prices: {},
  indicators: {},
  candles: {},
  signals: {},
  records: [],
  logs: []
};

const clients = new Set();

async function getJSON(path) {
  const response = await fetch(HOST + path, {
    headers: { "User-Agent": "BTC-Quant-Monitor/1.0" }
  });

  if (!response.ok) {
    throw new Error("OKX HTTP " + response.status);
  }

  const json = await response.json();

  if (json.code !== "0") {
    throw new Error(json.msg || "OKX API error");
  }

  return json.data;
}

function log(message) {
  latest.logs.unshift({
    time: new Date().toLocaleTimeString("zh-CN", {
      hour12: false,
      timeZone: "Asia/Shanghai"
    }),
    message
  });

  latest.logs = latest.logs.slice(0, 100);
}

function average(values) {
  return values.reduce((a, b) => a + b, 0) / values.length;
}

function analyze(symbol, candles, funding, oi, price, volume) {
  const closes = candles.map(c => Number(c[4])).reverse();
  const highs = candles.map(c => Number(c[2])).reverse();
  const lows = candles.map(c => Number(c[3])).reverse();

  if (closes.length < 20) {
    return {
      direction: "观望",
      score: 0,
      reason: "K线数据不足"
    };
  }

  const recent = closes.slice(-5);
  const previous = closes.slice(-20, -5);

  const shortAvg = average(recent);
  const longAvg = average(previous);

  const change = ((closes.at(-1) - closes.at(-6)) / closes.at(-6)) * 100;
  const rangeHigh = Math.max(...highs.slice(-20));
  const rangeLow = Math.min(...lows.slice(-20));

  let score = 0;
  const reasons = [];

  if (shortAvg > longAvg) {
    score += 2;
    reasons.push("短期均线偏强");
  } else {
    score -= 2;
    reasons.push("短期均线偏弱");
  }

  if (change > 0.15) {
    score += 2;
    reasons.push("短线价格上涨");
  } else if (change < -0.15) {
    score -= 2;
    reasons.push("短线价格下跌");
  }

  const fundingRate = Number(funding.fundingRate);
  if (fundingRate > 0.0005) {
    score -= 1;
    reasons.push("正资金费率偏高");
  } else if (fundingRate < -0.0005) {
    score += 1;
    reasons.push("负资金费率偏低");
  }

  if (price >= rangeHigh * 0.998) {
    score += 1;
    reasons.push("接近近期高点");
  }

  if (price <= rangeLow * 1.002) {
    score -= 1;
    reasons.push("接近近期低点");
  }

  let direction = "观望";
  if (score >= 3) direction = "偏多";
  if (score <= -3) direction = "偏空";

  return {
    direction,
    score,
    change: Number(change.toFixed(3)),
    fundingRate,
    openInterest: Number(oi.oi),
    volume,
    price,
    rangeHigh,
    rangeLow,
    reason: reasons.join("；"),
    targetMinutes: 60,
    createdAt: Date.now()
  };
}

async function scan() {
  const next = {
    updatedAt: Date.now(),
    prices: {},
    indicators: {},
    candles: {},
    signals: {},
    records: latest.records,
    logs: latest.logs
  };

  for (const symbol of SYMBOLS) {
    try {
      const [ticker, candles, funding, oi] = await Promise.all([
        getJSON(`/api/v5/market/ticker?instId=${symbol}`),
        getJSON(`/api/v5/market/candles?instId=${symbol}&bar=1m&limit=60`),
        getJSON(`/api/v5/public/funding-rate?instId=${symbol}`),
        getJSON(`/api/v5/public/open-interest?instType=SWAP&instId=${symbol}`)
      ]);

      const t = ticker[0];
      const f = funding[0];
      const o = oi[0];

      const price = Number(t.last);
      const volume = Number(t.vol24h);

      next.prices[symbol] = price;

      next.indicators[symbol] = {
        fundingRate: Number(f.fundingRate),
        openInterest: Number(o.oi),
        openInterestUsd: Number(o.oiUsd),
        volume24h: volume,
        high24h: Number(t.high24h),
        low24h: Number(t.low24h),
        change24h: (
          (Number(t.last) - Number(t.open24h)) /
          Number(t.open24h) * 100
        ).toFixed(3)
      };

      next.candles[symbol] = candles;

      next.signals[symbol] = analyze(
        symbol,
        candles,
        f,
        o,
        price,
        volume
      );

    } catch (error) {
      log(symbol + " 扫描失败：" + error.message);
    }
  }

  latest = {
    ...next,
    records: latest.records,
    logs: latest.logs
  };

  log("完成一轮OKX市场扫描");
  savePredictionRecords();
  broadcast();
}

function savePredictionRecords() {
  const now = Date.now();

  for (const [symbol, signal] of Object.entries(latest.signals)) {
    if (!signal || signal.direction === "观望") continue;

    const last = latest.records.find(
      r => r.symbol === symbol && !r.finished
    );

    if (last && now - last.time < 60 * 60 * 1000) continue;

    latest.records.unshift({
      symbol,
      direction: signal.direction,
      price: signal.price,
      time: now,
      finishTime: now + 60 * 60 * 1000,
      finished: false,
      result: "等待复盘"
    });
  }

  latest.records = latest.records.slice(0, 300);

  for (const record of latest.records) {
    if (record.finished || now < record.finishTime) continue;

    const current = latest.prices[record.symbol];
    if (!current) continue;

    const up = current > record.price;
    record.result =
      (record.direction === "偏多" && up) ||
      (record.direction === "偏空" && !up)
        ? "判断正确"
        : "判断错误";

    record.finished = true;
    record.finalPrice = current;
    record.finishedAt = now;
  }
}

function broadcast() {
  const data = JSON.stringify({
    type: "snapshot",
    ...latest
  });

  for (const client of clients) {
    if (client.readyState === WebSocket.OPEN) {
      client.send(data);
    }
  }
}

app.get("/health", (req, res) => {
  res.json({
    status: "ok",
    source: "OKX",
    updatedAt: latest.updatedAt
  });
});

app.get("/api/status", (req, res) => {
  res.json(latest);
});

app.get("/api/klines", (req, res) => {
  const symbol = req.query.symbol || SYMBOLS[0];
  res.json(latest.candles[symbol] || []);
});

const server = app.listen(PORT, "0.0.0.0", () => {
  console.log("OKX量化监控后台启动，端口：" + PORT);
  scan();
  setInterval(scan, 10000);
});

const wss = new WebSocket.Server({ server, path: "/ws" });

wss.on("connection", ws => {
  clients.add(ws);

  ws.send(JSON.stringify({
    type: "snapshot",
    ...latest
  }));

  ws.on("close", () => clients.delete(ws));
});

process.on("unhandledRejection", error => {
  log("后台异常：" + error.message);
});
