/**
 * Renders the placeholder Ledgerly case-study screens in public/work/ledgerly
 * (four iOS screens, four web screens) and its three-phone cover.
 *
 * Run: node scripts/generate-ledgerly-images.mjs
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright-core";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const OUT = path.join(ROOT, "public/work/ledgerly");
fs.mkdirSync(OUT, { recursive: true });
const CHROME = process.env.CHROME_PATH || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";

const reset = `*{box-sizing:border-box;margin:0;padding:0}html,body{width:100%;height:100%;overflow:hidden}
body{font-family:"Helvetica Neue",Helvetica,Arial,sans-serif;-webkit-font-smoothing:antialiased;text-rendering:geometricPrecision}`;

const chartPath = "M0 228 C58 214 92 196 142 202 S236 176 292 166 S386 120 450 128 S548 82 606 70 S694 44 744 24";
const chartArea = `${chartPath} L744 290 L0 290 Z`;

/* ============================================================ iOS screens */
const phoneCss = `${reset}
  body{background:#06070a;color:#f4f5f2;position:relative;padding:0 48px}
  .glow{position:absolute;left:-180px;top:-160px;width:720px;height:620px;background:radial-gradient(circle,rgba(72,104,255,.26),rgba(72,104,255,0) 66%);pointer-events:none}
  .glow.two{left:auto;right:-220px;top:520px;background:radial-gradient(circle,rgba(200,243,107,.12),rgba(200,243,107,0) 66%)}
  .status{position:relative;display:flex;justify-content:space-between;align-items:center;height:96px;padding:18px 14px 0;font-size:28px;font-weight:600;letter-spacing:-.01em;z-index:3}
  .island{position:absolute;left:50%;top:26px;transform:translateX(-50%);width:170px;height:48px;background:#000;border-radius:99px;z-index:4}
  .sig{display:flex;gap:6px;align-items:flex-end}
  .sig i{display:block;width:7px;border-radius:3px;background:#f4f5f2}
  .batt{width:44px;height:22px;border:2.5px solid #f4f5f2;border-radius:7px;padding:3px;margin-left:8px}
  .batt:after{content:"";display:block;width:76%;height:100%;background:#f4f5f2;border-radius:2px}
  .status>div{display:flex;align-items:center;gap:9px}
  .content{position:relative;z-index:2;margin-top:58px}
  .muted{color:#8a8f9c}
  .lime{color:#c8f36b}
  .row{display:flex;justify-content:space-between;align-items:center}
  .avatar{width:64px;height:64px;border-radius:50%;background:#232b4d;color:#b9c6ff;display:flex;align-items:center;justify-content:center;font-weight:600;font-size:23px}
  .total{font-size:128px;font-weight:700;letter-spacing:-7px;line-height:.94;margin-top:12px;font-stretch:expanded}
  .change{display:inline-flex;align-items:center;gap:12px;background:#16210f;color:#c8f36b;font-size:25px;font-weight:600;border-radius:99px;padding:11px 20px;margin-top:18px}
  .change small{color:#8a8f9c;font-weight:500;font-size:24px;margin-left:2px}
  .card{background:#0e1118;border:1px solid #ffffff12;border-radius:34px;padding:30px 32px}
  .label{font-size:22px;letter-spacing:.02em;color:#8a8f9c}
  .chip{display:inline-flex;align-items:center;gap:8px;border:1px solid #ffffff1c;border-radius:99px;padding:10px 20px;font-size:22px;color:#aeb3c0}
  .chip.on{background:#c8f36b;color:#0d1206;border-color:#c8f36b;font-weight:600}
  .homebar{position:absolute;left:50%;bottom:22px;transform:translateX(-50%);width:260px;height:9px;border-radius:9px;background:#f4f5f2;opacity:.9;z-index:5}
  .range{display:flex;gap:10px}
  .range span{font-size:21px;color:#7f8592;padding:8px 18px;border-radius:99px}
  .range span.on{background:#1b1f2a;color:#f4f5f2;font-weight:600}
`;

function phoneShell(content, extraCss = "") {
  return `<!doctype html><html><head><style>${phoneCss}${extraCss}</style></head><body>
    <div class="glow"></div><div class="glow two"></div>
    <div class="status"><span>9:41</span><div><div class="sig"><i style="height:10px"></i><i style="height:15px"></i><i style="height:20px"></i><i style="height:25px"></i></div><div class="batt"></div></div></div>
    <div class="island"></div>
    ${content}
    <div class="homebar"></div>
  </body></html>`;
}

const phones = {};

phones["ios-home"] = phoneShell(
  `<div class="content">
    <div class="row"><div><div style="font-size:27px;font-weight:600;letter-spacing:-.02em">Good evening, Arjun</div><div class="muted" style="font-size:23px;margin-top:5px">Sunday · 3 November</div></div><div class="avatar">AS</div></div>
    <div class="label" style="margin-top:54px">Net worth</div>
    <div class="total">$128,450</div>
    <div class="change">+ $2,140 <small>since 1 Nov</small></div>
    <svg width="732" height="300" viewBox="0 0 744 300" style="margin-top:30px;overflow:visible">
      <defs><linearGradient id="area" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5b8cff" stop-opacity=".38"/><stop offset="1" stop-color="#5b8cff" stop-opacity="0"/></linearGradient></defs>
      <g stroke="#ffffff12" stroke-width="1.5"><line x1="0" y1="80" x2="744" y2="80"/><line x1="0" y1="160" x2="744" y2="160"/><line x1="0" y1="240" x2="744" y2="240"/></g>
      <path d="${chartArea}" fill="url(#area)"/>
      <path d="${chartPath}" fill="none" stroke="#7da2ff" stroke-width="5" stroke-linecap="round"/>
      <circle cx="744" cy="24" r="12" fill="#c8f36b" stroke="#06070a" stroke-width="5"/>
      <g fill="#6f7582" font-size="21" font-family="Helvetica Neue"><text x="0" y="298">Jun</text><text x="180" y="298">Sep</text><text x="360" y="298">Dec</text><text x="540" y="298">Mar</text><text x="690" y="298">Now</text></g>
    </svg>
    <div class="row" style="margin-top:8px"><div class="range"><span>6M</span><span class="on">1Y</span><span>All</span></div><span class="muted" style="font-size:21px">Updated 4 days ago</span></div>
    <div class="card" style="margin-top:28px;padding:26px 30px">
      <div class="row"><div style="display:flex;gap:20px;align-items:center"><div style="width:62px;height:62px;border-radius:50%;border:3px solid #c8f36b;display:flex;align-items:center;justify-content:center;font-size:24px;color:#c8f36b">↗</div><div><div style="font-size:27px;font-weight:600;letter-spacing:-.02em">Japan trip</div><div class="muted" style="font-size:22px;margin-top:4px">Goal $25,000 · Jun 2027</div></div></div><div style="font-size:27px;font-weight:600;color:#c8f36b">67% →</div></div>
    </div>
    <div class="row" style="margin-top:36px"><div class="label" style="color:#f4f5f2;font-weight:600;font-size:27px">Accounts</div><span class="muted" style="font-size:23px">Add +</span></div>
    ${[
      ["R", "#5b8cff", "#1a2447", "Revolut", "USD · Everyday", "$24,860", "+$420"],
      ["N", "#c8f36b", "#1c2612", "N26", "EUR · Savings", "€18,400", "+€150"],
      ["H", "#ffb35c", "#2a1e10", "HDFC", "INR · Salary", "₹4,20,000", "+₹6,200"],
    ]
      .map(
        ([l, c, b, name, sub, amount, up]) => `<div class="row" style="margin-top:24px"><div style="display:flex;gap:22px;align-items:center"><div style="width:74px;height:74px;border-radius:24px;background:${b};color:${c};display:flex;align-items:center;justify-content:center;font-weight:700;font-size:30px">${l}</div><div><div style="font-size:29px;font-weight:600;letter-spacing:-.02em">${name}</div><div class="muted" style="font-size:22px;margin-top:4px">${sub}</div></div></div><div style="text-align:right"><div style="font-size:29px;font-weight:600;letter-spacing:-.02em">${amount}</div><div style="font-size:21px;color:#c8f36b;margin-top:4px">${up}</div></div></div>`,
      )
      .join("")}
  </div>`,
  `.total{font-size:122px}`,
);

phones["ios-checkin"] = phoneShell(
  `<div class="content" style="margin-top:34px">
    <div class="row" style="padding:0 4px"><span class="muted" style="font-size:26px">Close</span><span style="font-size:27px;font-weight:600">Check-in</span><span class="muted" style="font-size:26px">1 of 5</span></div>
    <div class="row" style="margin-top:22px;gap:14px"><div class="chip" style="flex:1;justify-content:center;padding:16px 0">◉ &nbsp;Dictate all</div><div class="chip" style="flex:1;justify-content:center;padding:16px 0">▣ &nbsp;Screenshots <span class="lime" style="font-size:18px">New</span></div></div>
    <div class="card" style="margin-top:28px;padding:30px 32px">
      <div class="row"><div style="display:flex;gap:16px;align-items:center"><div style="width:58px;height:58px;border-radius:18px;background:#16305c;color:#8fb4ff;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:25px">C</div><div><div style="font-size:27px;font-weight:600">Cash</div><div class="muted" style="font-size:21px;margin-top:2px">Balance · 4 days ago</div></div></div><span class="muted" style="font-size:28px">⌄</span></div>
      <div style="font-size:104px;font-weight:700;letter-spacing:-5px;line-height:1;margin-top:28px">$3,200</div>
      <div class="muted" style="font-size:23px;line-height:1.4;margin-top:10px">Type a new amount, or use + and − on the keypad.</div>
    </div>
    <div style="display:flex;gap:12px;margin-top:22px;flex-wrap:wrap"><span class="chip on">Same as before</span><span class="chip">+ 100</span><span class="chip">+ 1,000</span><span class="chip">− 50</span></div>
    <div style="display:grid;grid-template-columns:repeat(3,1fr) 118px;gap:14px;margin-top:24px">
      ${["1", "2", "3", "4", "5", "6", "7", "8", "9", ".", "0", "⌫"]
        .map(
          (k) =>
            `<div style="height:96px;border-radius:24px;background:#11141c;border:1px solid #ffffff0d;display:flex;align-items:center;justify-content:center;font-size:38px;font-weight:500">${k}</div>`,
        )
        .join("")}
      <div style="grid-column:4;grid-row:1/4;display:grid;grid-template-rows:1fr 1fr 1.35fr;gap:14px">
        <div style="border-radius:24px;background:#11141c;border:1px solid #ffffff0d;display:flex;align-items:center;justify-content:center;font-size:36px;color:#c8f36b">+</div>
        <div style="border-radius:24px;background:#11141c;border:1px solid #ffffff0d;display:flex;align-items:center;justify-content:center;font-size:38px;color:#ff8d7a">−</div>
        <div style="border-radius:24px;background:#5b7cff;display:flex;align-items:center;justify-content:center;font-size:24px;font-weight:700;color:#fff;text-align:center;line-height:1.1">Same<br>&nbsp;→</div>
      </div>
    </div>
    <div class="muted" style="text-align:center;font-size:22px;margin-top:24px">Balance in USD · updates your total instantly</div>
  </div>`,
  `.content .card{margin-top:26px}`,
);

phones["ios-asset"] = phoneShell(
  `<div class="content" style="margin-top:34px">
    <div class="row"><span style="font-size:27px;color:#c8f36b">‹ Accounts</span><span class="chip" style="padding:8px 18px">Edit</span></div>
    <div style="display:flex;gap:22px;align-items:center;margin-top:34px"><div style="width:84px;height:84px;border-radius:26px;background:#1a2447;color:#8fb4ff;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:34px">R</div><div><div style="font-size:33px;font-weight:600;letter-spacing:-.02em">Revolut</div><div class="muted" style="font-size:23px;margin-top:4px">USD · Everyday account</div></div></div>
    <div class="label" style="margin-top:42px">Balance</div>
    <div class="total" style="margin-top:6px">$24,860</div>
    <div class="row" style="margin-top:12px"><span class="muted" style="font-size:27px">≈ €22,910</span><span class="change" style="margin:0;font-size:22px;padding:8px 16px">+ $420 this month</span></div>
    <div class="card" style="margin-top:32px;padding:26px 26px 18px">
      <div class="row"><span style="font-size:24px;font-weight:600">Last 6 months</span><div class="range"><span>1M</span><span class="on" style="padding:6px 14px;font-size:19px">6M</span><span style="padding:6px 14px;font-size:19px">1Y</span></div></div>
      <svg width="676" height="250" viewBox="0 0 744 300" style="margin-top:12px;overflow:visible">
        <defs><linearGradient id="ar2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c8f36b" stop-opacity=".3"/><stop offset="1" stop-color="#c8f36b" stop-opacity="0"/></linearGradient></defs>
        <g stroke="#ffffff0d" stroke-width="1.5"><line x1="0" y1="80" x2="744" y2="80"/><line x1="0" y1="160" x2="744" y2="160"/><line x1="0" y1="240" x2="744" y2="240"/></g>
        <path d="${chartArea}" fill="url(#ar2)"/><path d="${chartPath}" fill="none" stroke="#c8f36b" stroke-width="5" stroke-linecap="round"/>
      </svg>
    </div>
    <div class="label" style="color:#f4f5f2;font-weight:600;font-size:27px;margin-top:34px">History</div>
    ${[
      ["1 Nov", "Weekly check-in", "+$420", "#c8f36b"],
      ["25 Oct", "Weekly check-in", "−$80", "#ff8d7a"],
      ["18 Oct", "Weekly check-in", "+$150", "#c8f36b"],
      ["11 Oct", "Weekly check-in", "+$260", "#c8f36b"],
      ["4 Oct", "Balance corrected", "−$35", "#ff8d7a"],
    ]
      .map(
        ([d, t, v, c]) =>
          `<div class="row" style="padding:21px 2px;border-bottom:1px solid #ffffff0f"><div><div style="font-size:26px;font-weight:600">${t}</div><div class="muted" style="font-size:21px;margin-top:4px">${d}</div></div><span style="font-size:27px;font-weight:600;color:${c}">${v}</span></div>`,
      )
      .join("")}
  </div>`,
  `.total{font-size:118px}`,
);

phones["ios-insights"] = phoneShell(
  `<div class="content" style="margin-top:38px">
    <div class="row"><div><div style="font-size:54px;font-weight:700;letter-spacing:-.04em">Insights</div><div class="muted" style="font-size:25px;margin-top:4px">November 2026</div></div><div class="chip" style="padding:12px 20px">This year ⌄</div></div>
    <div class="card" style="margin-top:36px;padding:34px 34px 28px;background:linear-gradient(160deg,#101823,#0d1016)">
      <div class="row"><span class="label" style="font-size:24px">Added this month</span><span class="lime" style="font-size:21px;background:#16210f;padding:7px 14px;border-radius:99px">▲ 12%</span></div>
      <div style="font-size:88px;font-weight:700;letter-spacing:-4px;color:#c8f36b;margin-top:14px;line-height:1">+$2,140</div>
      <div style="font-size:23px;color:#9aa0ad;line-height:1.45;margin-top:10px">Above your 12-month average of $1,910. Every bar is one month.</div>
      <svg width="664" height="220" viewBox="0 0 664 220" style="margin-top:26px">
        ${[62, 84, 74, 108, 96, 122, 110, 140, 128, 152, 168, 196]
          .map((h, i) => `<rect x="${i * 56}" y="${208 - h}" width="38" height="${h}" rx="10" fill="${i === 11 ? "#c8f36b" : i === 10 ? "#3c5122" : "#1d2230"}"/>`)
          .join("")}
        <g fill="#6f7582" font-size="18" font-family="Helvetica Neue"><text x="0" y="218">D</text><text x="112" y="218">F</text><text x="224" y="218">A</text><text x="336" y="218">J</text><text x="448" y="218">A</text><text x="560" y="218">O</text><text x="630" y="218">N</text></g>
      </svg>
    </div>
    <div class="card" style="margin-top:24px;padding:32px 34px">
      <div class="row"><span style="font-size:30px;font-weight:600;letter-spacing:-.02em">Where your money is</span><span class="muted" style="font-size:22px">4 currencies</span></div>
      ${[
        ["USD", "US Dollar", "48%", "#5b8cff"],
        ["EUR", "Euro", "31%", "#c8f36b"],
        ["INR", "Indian Rupee", "14%", "#ffb35c"],
        ["GBP", "Pound Sterling", "7%", "#c78bff"],
      ]
        .map(
          ([c, n, p, col]) =>
            `<div style="margin-top:24px"><div class="row"><div style="display:flex;gap:12px;align-items:center"><span style="width:18px;height:18px;border-radius:50%;background:${col};display:block"></span><span style="font-size:26px;font-weight:600">${c}</span><span class="muted" style="font-size:22px">${n}</span></div><span style="font-size:26px;font-weight:600">${p}</span></div><div style="height:12px;border-radius:99px;background:#1a1e28;margin-top:12px;overflow:hidden"><i style="display:block;width:${p};height:100%;background:${col};border-radius:99px"></i></div></div>`,
        )
        .join("")}
    </div>
    <div class="card" style="margin-top:24px;padding:28px 34px;display:flex;justify-content:space-between;align-items:center"><div><div class="label" style="font-size:22px">Biggest move</div><div style="font-size:29px;font-weight:600;margin-top:6px">Revolut · +$420</div></div><div style="width:62px;height:62px;border-radius:50%;background:#16210f;color:#c8f36b;display:flex;align-items:center;justify-content:center;font-size:28px">↗</div></div>
  </div>`,
  `.content{padding-bottom:40px}`,
);

/* ============================================================ Desktop web screens */
const webCss = `${reset}
  body{background:#06070b;color:#f3f5f0;position:relative}
  .app{display:grid;grid-template-columns:262px 1fr;height:1202px}
  .side{border-right:1px solid #ffffff0f;padding:34px 24px;display:flex;flex-direction:column;background:#080a0f}
  .brand{display:flex;gap:12px;align-items:center;font-size:25px;font-weight:700;letter-spacing:-.04em;padding:0 12px;margin-bottom:42px}
  .brand i{width:30px;height:30px;border-radius:10px;background:#c8f36b;display:flex;align-items:center;justify-content:center;color:#0d1206;font-style:normal;font-size:18px;font-weight:800}
  .navitem{display:flex;align-items:center;gap:14px;padding:14px 14px;border-radius:14px;color:#8d93a1;font-size:17px;margin-bottom:6px}
  .navitem.on{background:#141923;color:#f3f5f0;font-weight:600}
  .navitem i{font-style:normal;width:20px;text-align:center;opacity:.9}
  .side .grow{flex:1}
  .side .user{display:flex;gap:12px;align-items:center;padding:14px;border-radius:18px;background:#0e1118;border:1px solid #ffffff0d}
  .side .user b{display:block;font-size:15px}
  .side .user small{color:#7e8492;font-size:13px}
  .av{width:38px;height:38px;border-radius:50%;background:#232b4d;color:#b9c6ff;display:flex;align-items:center;justify-content:center;font-weight:600;font-size:14px;flex:none}
  .main{padding:30px 44px 40px;overflow:hidden;position:relative}
  .top{display:flex;justify-content:space-between;align-items:center;margin-bottom:34px}
  .search{display:flex;align-items:center;gap:12px;background:#0e1118;border:1px solid #ffffff0d;border-radius:14px;height:46px;padding:0 16px;width:360px;color:#7f8592;font-size:15px}
  .search kbd{margin-left:auto;background:#1a1e29;border-radius:7px;padding:3px 8px;font-size:12px;font-family:"SF Mono",Menlo,monospace;color:#aab0bd}
  .top .right{display:flex;gap:14px;align-items:center}
  .top .pill{border:1px solid #ffffff12;border-radius:99px;padding:11px 17px;font-size:14px;color:#aeb3c0}
  .top .add{background:#c8f36b;color:#0d1206;border-radius:99px;padding:12px 19px;font-size:15px;font-weight:600}
  h1{font-size:42px;font-weight:700;letter-spacing:-.045em}
  .sub{color:#868c99;font-size:17px;margin-top:5px}
  .grid{display:grid;gap:22px}
  .card{background:#0c0f16;border:1px solid #ffffff0e;border-radius:26px;padding:28px 30px;position:relative;overflow:hidden}
  .card .label{font-size:14px;color:#878d9a;letter-spacing:.01em}
  .big{font-size:78px;font-weight:700;letter-spacing:-4px;line-height:1;margin-top:10px}
  .delta{display:inline-flex;align-items:center;gap:8px;background:#16210f;color:#c8f36b;border-radius:99px;padding:7px 13px;font-size:14px;font-weight:600}
  .muted{color:#868c99}
  .listrow{display:flex;justify-content:space-between;align-items:center;padding:15px 0;border-bottom:1px solid #ffffff0b}
  .listrow:last-child{border:0;padding-bottom:0}
  .ico{width:42px;height:42px;border-radius:13px;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:16px;flex:none}
  .grow{flex:1}
  .row{display:flex;justify-content:space-between;align-items:center}
  .chart-labels{display:flex;justify-content:space-between;color:#6d7380;font-size:13px;margin-top:6px}
  .range{display:flex;gap:4px;background:#11151d;border-radius:99px;padding:4px}
  .range span{font-size:13px;color:#7e8492;padding:6px 13px;border-radius:99px}
  .range span.on{background:#222836;color:#f3f5f0;font-weight:600}
  table{width:100%;border-collapse:collapse}
  th{text-align:left;font-size:12px;letter-spacing:.1em;text-transform:uppercase;color:#6f7582;font-weight:500;padding:0 0 14px}
  td{padding:19px 0;border-top:1px solid #ffffff0b;font-size:16px;vertical-align:middle}
  td.num{text-align:right;font-variant-numeric:tabular-nums}
  .group{font-size:11px;letter-spacing:.14em;text-transform:uppercase;color:#6f7582;padding:22px 0 6px}
  .overlay{position:absolute;inset:0;background:#04050ac2;backdrop-filter:blur(7px);z-index:8;display:flex;justify-content:center;padding-top:190px}
  .palette{width:760px;height:fit-content;background:#10131b;border:1px solid #ffffff1c;border-radius:22px;box-shadow:0 40px 90px #000000aa;overflow:hidden}
  .palette .input{display:flex;align-items:center;gap:14px;padding:22px 26px;font-size:20px;border-bottom:1px solid #ffffff0f;color:#dfe3ea}
  .palette .input span{color:#6f7582}
  .palette .sec{font-size:11px;letter-spacing:.14em;text-transform:uppercase;color:#6f7582;padding:18px 26px 8px}
  .pitem{display:flex;align-items:center;gap:14px;padding:13px 26px;font-size:17px;color:#c9ced8}
  .pitem.on{background:#1a2030;color:#fff}
  .pitem .ic{width:32px;height:32px;border-radius:9px;background:#202637;display:flex;align-items:center;justify-content:center;font-size:15px;color:#c8f36b}
  .pitem kbd{margin-left:auto;font-size:12px;color:#7f8592;font-family:"SF Mono",Menlo,monospace}
`;

function webShell(active, content, extraCss = "") {
  const nav = [
    ["Overview", "◉"],
    ["Assets", "▤"],
    ["Goals", "◎"],
    ["Insights", "↗"],
    ["Reports", "▦"],
  ];
  return `<!doctype html><html><head><style>${webCss}${extraCss}</style></head><body>
    <div class="app">
      <aside class="side">
        <div class="brand"><i>l</i>ledgerly</div>
        ${nav.map(([n, i]) => `<div class="navitem ${n === active ? "on" : ""}"><i>${i}</i>${n}</div>`).join("")}
        <div class="grow"></div>
        <div class="navitem"><i>⚙</i>Settings</div>
        <div class="user" style="margin-top:12px"><div class="av">AS</div><div><b>Arjun Shah</b><small>Base currency · USD</small></div></div>
      </aside>
      <main class="main">
        <div class="top">
          <div class="search">⌕ <span>Search accounts, goals, reports…</span><kbd>⌘ K</kbd></div>
          <div class="right"><div class="pill">1 – 30 November 2026</div><div class="add">+ Add account</div></div>
        </div>
        ${content}
      </main>
    </div>
  </body></html>`;
}

const web = {};

const overviewChart = `
  <svg width="100%" height="286" viewBox="0 0 820 286" preserveAspectRatio="none" style="margin-top:22px;overflow:visible">
    <defs><linearGradient id="wg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5b8cff" stop-opacity=".34"/><stop offset="1" stop-color="#5b8cff" stop-opacity="0"/></linearGradient></defs>
    <g stroke="#ffffff0c" stroke-width="1"><line x1="0" y1="60" x2="820" y2="60"/><line x1="0" y1="130" x2="820" y2="130"/><line x1="0" y1="200" x2="820" y2="200"/></g>
    <path d="M0 238 C64 226 100 214 152 216 S248 188 306 178 S404 136 464 142 S566 96 626 84 S720 62 758 46 S800 34 820 24 L820 286 L0 286 Z" fill="url(#wg)"/>
    <path d="M0 238 C64 226 100 214 152 216 S248 188 306 178 S404 136 464 142 S566 96 626 84 S720 62 758 46 S800 34 820 24" fill="none" stroke="#7da2ff" stroke-width="4" stroke-linecap="round"/>
    <circle cx="820" cy="24" r="8" fill="#c8f36b" stroke="#0c0f16" stroke-width="4"/>
  </svg>
  <div class="chart-labels"><span>Jun</span><span>Jul</span><span>Aug</span><span>Sep</span><span>Oct</span><span>Nov</span></div>`;

const overviewContent = `
  <div class="row" style="align-items:flex-end;margin-bottom:24px">
    <div><h1>Overview</h1><div class="sub">Good evening, Arjun. Your money moved up $2,140 this month.</div></div>
    <div class="range"><span class="on">1M</span><span>6M</span><span>1Y</span><span>All</span></div>
  </div>
  <div class="grid" style="grid-template-columns:1.58fr 1fr;align-items:start">
    <div style="display:flex;flex-direction:column;gap:22px">
      <div class="card">
        <div class="row"><span class="label">Net worth</span><span class="delta">▲ 1.7% this month</span></div>
        <div class="row" style="align-items:flex-end;margin-top:6px"><div class="big">$128,450</div><div style="text-align:right"><div class="label">In EUR</div><div style="font-size:22px;font-weight:600;margin-top:4px">€118,420</div></div></div>
        ${overviewChart}
      </div>
      <div class="grid" style="grid-template-columns:repeat(3,1fr)">
        <div class="card" style="padding:22px 24px"><div class="label">Savings rate</div><div style="font-size:34px;font-weight:700;letter-spacing:-.03em;margin-top:8px">38%</div><div class="muted" style="font-size:13px;margin-top:5px">Above your 6-month average</div></div>
        <div class="card" style="padding:22px 24px"><div class="label">Monthly change</div><div style="font-size:34px;font-weight:700;letter-spacing:-.03em;margin-top:8px;color:#c8f36b">+$2,140</div><div class="muted" style="font-size:13px;margin-top:5px">Across 6 accounts</div></div>
        <div class="card" style="padding:22px 24px"><div class="label">Goal pace</div><div style="font-size:34px;font-weight:700;letter-spacing:-.03em;margin-top:8px">On track</div><div class="muted" style="font-size:13px;margin-top:5px">Japan trip · 67% funded</div></div>
      </div>
    </div>
    <div style="display:flex;flex-direction:column;gap:22px">
      <div class="card">
        <div class="row"><span style="font-size:18px;font-weight:600">Japan trip</span><span class="delta" style="background:#1b2030;color:#aebfff">Goal</span></div>
        <div class="row" style="margin-top:18px;align-items:flex-end"><div><div class="label">Saved so far</div><div style="font-size:40px;font-weight:700;letter-spacing:-.04em;margin-top:4px">$16,750</div></div><div style="font-size:36px;font-weight:700;color:#c8f36b;letter-spacing:-.03em">67%</div></div>
        <div style="height:10px;border-radius:99px;background:#1a1e28;margin-top:16px;overflow:hidden"><i style="display:block;width:67%;height:100%;background:linear-gradient(90deg,#5b8cff,#c8f36b);border-radius:99px"></i></div>
        <div class="row muted" style="font-size:14px;margin-top:12px"><span>$16,750 of $25,000</span><span>Forecast · Jun 2027</span></div>
      </div>
      <div class="card">
        <div class="row" style="margin-bottom:6px"><span style="font-size:18px;font-weight:600">Accounts</span><span class="muted" style="font-size:14px">See all →</span></div>
        ${[
          ["R", "#5b8cff", "#1a2447", "Revolut", "USD · Everyday", "$24,860", "+$420"],
          ["N", "#c8f36b", "#1c2612", "N26", "EUR · Savings", "€18,400", "+€150"],
          ["H", "#ffb35c", "#2a1e10", "HDFC", "INR · Salary", "₹4,20,000", "+₹6,200"],
          ["W", "#c78bff", "#251938", "Wise", "GBP · Travel", "£3,120", "−£40"],
        ]
          .map(
            ([l, c, b, name, sub, amt, ch]) =>
              `<div class="listrow"><div style="display:flex;gap:14px;align-items:center"><div class="ico" style="background:${b};color:${c}">${l}</div><div><div style="font-size:16px;font-weight:600">${name}</div><div class="muted" style="font-size:13px;margin-top:2px">${sub}</div></div></div><div style="text-align:right"><div style="font-size:16px;font-weight:600">${amt}</div><div style="font-size:13px;margin-top:2px;color:${ch.includes("−") ? "#ff8d7a" : "#c8f36b"}">${ch}</div></div></div>`,
          )
          .join("")}
      </div>
    </div>
  </div>`;

web["web-overview"] = webShell("Overview", overviewContent);

web["web-assets"] = webShell(
  "Assets",
  `<div class="row" style="align-items:flex-end;margin-bottom:24px"><div><h1>Assets</h1><div class="sub">6 accounts across 4 currencies, grouped by what they are for.</div></div><div class="range"><span class="on">By purpose</span><span>By currency</span><span>By owner</span></div></div>
  <div class="grid" style="grid-template-columns:1.42fr 1fr;align-items:start">
    <div class="card" style="padding:18px 28px 14px">
      <table>
        <thead><tr><th>Account</th><th>Currency</th><th style="text-align:right">Balance</th><th style="text-align:right">This month</th></tr></thead>
      </table>
      <div class="group" style="padding-top:8px">Savings</div>
      <table>
        ${[
          ["N26", "n", "#c8f36b", "#1c2612", "Instant Savings", "EUR", "€18,400", "+€150", false],
          ["HDFC", "H", "#ffb35c", "#2a1e10", "Fixed Deposit", "INR", "₹2,40,000", "+₹2,100", false],
          ["Revolut", "R", "#5b8cff", "#1a2447", "Vault · USD", "USD", "$16,750", "+$320", true],
        ]
          .map(
            ([n, l, c, b, sub, cur, amt, ch, on]) =>
              `<tr style="${on ? "background:#121824" : ""}"><td><div style="display:flex;gap:13px;align-items:center"><div class="ico" style="background:${b};color:${c}">${l}</div><div><div style="font-weight:600">${n}</div><div class="muted" style="font-size:13px;margin-top:2px">${sub}</div></div></div></td><td class="muted">${cur}</td><td class="num" style="font-weight:600">${amt}</td><td class="num" style="color:#c8f36b">${ch}</td></tr>`,
          )
          .join("")}
      </table>
      <div class="group">Everyday</div>
      <table>
        ${[
          ["Revolut", "R", "#5b8cff", "#1a2447", "Main account", "USD", "$24,860", "+$420"],
          ["Wise", "W", "#c78bff", "#251938", "Travel card", "GBP", "£3,120", "−£40"],
        ]
          .map(
            ([n, l, c, b, sub, cur, amt, ch]) =>
              `<tr><td><div style="display:flex;gap:13px;align-items:center"><div class="ico" style="background:${b};color:${c}">${l}</div><div><div style="font-weight:600">${n}</div><div class="muted" style="font-size:13px;margin-top:2px">${sub}</div></div></div></td><td class="muted">${cur}</td><td class="num" style="font-weight:600">${amt}</td><td class="num" style="color:${ch.includes("−") ? "#ff8d7a" : "#c8f36b"}">${ch}</td></tr>`,
          )
          .join("")}
      </table>
      <div class="group">Credit</div>
      <table>
        <tr><td><div style="display:flex;gap:13px;align-items:center"><div class="ico" style="background:#2c1517;color:#ff8d7a">A</div><div><div style="font-weight:600">Amex Gold</div><div class="muted" style="font-size:13px;margin-top:2px">Credit card</div></div></div></td><td class="muted">USD</td><td class="num" style="font-weight:600;color:#ff8d7a">−$2,180</td><td class="num" style="color:#ff8d7a">−$310</td></tr>
      </table>
    </div>
    <div style="display:flex;flex-direction:column;gap:22px">
      <div class="card">
        <div class="row"><div style="display:flex;gap:14px;align-items:center"><div class="ico" style="background:#1a2447;color:#5b8cff;width:48px;height:48px">R</div><div><div style="font-size:20px;font-weight:600">Revolut · Vault</div><div class="muted" style="font-size:14px;margin-top:2px">Savings · USD · Goal: Japan trip</div></div></div><span class="muted">•••</span></div>
        <div class="label" style="margin-top:26px">Balance</div>
        <div class="big" style="font-size:56px;letter-spacing:-3px">$16,750</div>
        <div style="display:flex;gap:10px;margin-top:12px"><span class="delta">▲ $320 this month</span><span class="muted" style="font-size:14px;align-self:center">≈ €15,440</span></div>
        <svg width="100%" height="200" viewBox="0 0 640 200" preserveAspectRatio="none" style="margin-top:20px;overflow:visible">
          <defs><linearGradient id="ag" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c8f36b" stop-opacity=".28"/><stop offset="1" stop-color="#c8f36b" stop-opacity="0"/></linearGradient></defs>
          <path d="M0 166 C60 154 96 150 150 146 S248 120 310 118 S410 82 470 74 S560 46 640 30 L640 200 L0 200 Z" fill="url(#ag)"/>
          <path d="M0 166 C60 154 96 150 150 146 S248 120 310 118 S410 82 470 74 S560 46 640 30" fill="none" stroke="#c8f36b" stroke-width="4" stroke-linecap="round"/>
        </svg>
        <div class="chart-labels"><span>Jun</span><span>Aug</span><span>Oct</span><span>Nov</span></div>
      </div>
      <div class="card">
        <div class="row"><span style="font-size:18px;font-weight:600">Recent updates</span><span class="muted" style="font-size:14px">History →</span></div>
        ${[
          ["1 Nov", "Weekly check-in", "+$320"],
          ["25 Oct", "Weekly check-in", "−$40"],
          ["18 Oct", "Weekly check-in", "+$180"],
        ]
          .map(
            ([d, t, v]) =>
              `<div class="listrow"><div><div style="font-size:16px;font-weight:500">${t}</div><div class="muted" style="font-size:13px;margin-top:2px">${d}</div></div><span style="font-weight:600;color:${v.includes("−") ? "#ff8d7a" : "#c8f36b"}">${v}</span></div>`,
          )
          .join("")}
      </div>
    </div>
  </div>`,
);

web["web-goals"] = webShell(
  "Goals",
  `<div class="row" style="align-items:flex-end;margin-bottom:24px"><div><h1>Goals</h1><div class="sub">Three things you are saving towards, and how close you are to each.</div></div><div class="add" style="background:#141923;color:#f3f5f0;border:1px solid #ffffff14">+ New goal</div></div>
  <div class="grid" style="grid-template-columns:1.55fr 1fr;align-items:start">
    <div style="display:flex;flex-direction:column;gap:22px">
      <div class="card" style="padding:32px 34px">
        <div class="row"><div><div class="label">Primary goal</div><div style="font-size:34px;font-weight:700;letter-spacing:-.035em;margin-top:6px">Japan trip · Spring 2027</div></div><span class="delta">On track</span></div>
        <div class="row" style="align-items:center;gap:44px;margin-top:30px">
          <div style="position:relative;width:214px;height:214px;flex:none">
            <svg width="214" height="214" viewBox="0 0 214 214" style="transform:rotate(-90deg)">
              <circle cx="107" cy="107" r="90" fill="none" stroke="#1a1e28" stroke-width="20"/>
              <circle cx="107" cy="107" r="90" fill="none" stroke="#c8f36b" stroke-width="20" stroke-linecap="round" stroke-dasharray="565" stroke-dashoffset="186"/>
            </svg>
            <div style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center"><b style="font-size:50px;letter-spacing:-.04em">67%</b><span class="muted" style="font-size:14px">funded</span></div>
          </div>
          <div style="flex:1">
            <div class="row" style="align-items:flex-end"><div><div class="label">Saved so far</div><div style="font-size:46px;font-weight:700;letter-spacing:-.04em;margin-top:4px">$16,750</div></div><div style="text-align:right"><div class="label">Target</div><div style="font-size:24px;font-weight:600;margin-top:8px">$25,000</div></div></div>
            <div style="height:10px;border-radius:99px;background:#1a1e28;margin-top:20px;overflow:hidden"><i style="display:block;width:67%;height:100%;background:linear-gradient(90deg,#5b8cff,#c8f36b);border-radius:99px"></i></div>
            <div class="row muted" style="font-size:14px;margin-top:12px"><span>$8,250 to go</span><span>≈ 11 more months</span></div>
            <div style="display:flex;gap:10px;margin-top:22px"><span class="range" style="display:inline-flex"><span>−</span><span class="on">$300 / mo</span><span>+</span></span><span class="muted" style="font-size:14px;align-self:center">At this pace you arrive in <b style="color:#c8f36b">June 2027</b></span></div>
          </div>
        </div>
      </div>
      <div class="card">
        <div class="row"><div><div style="font-size:19px;font-weight:600">Forecast</div><div class="muted" style="font-size:14px;margin-top:3px">If you keep adding $300 a month</div></div><div class="range"><span>6M</span><span class="on">1Y</span><span>All</span></div></div>
        <svg width="100%" height="250" viewBox="0 0 820 250" preserveAspectRatio="none" style="margin-top:24px;overflow:visible">
          <defs><linearGradient id="fg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5b8cff" stop-opacity=".3"/><stop offset="1" stop-color="#5b8cff" stop-opacity="0"/></linearGradient></defs>
          <line x1="0" y1="40" x2="820" y2="40" stroke="#c8f36b" stroke-width="1.5" stroke-dasharray="5 8" opacity=".7"/>
          <text x="740" y="28" fill="#c8f36b" font-size="13" font-family="Helvetica Neue">Target $25,000</text>
          <path d="M0 214 C90 196 150 184 220 172 S360 134 440 120 S570 76 650 56 S760 34 820 24 L820 250 L0 250 Z" fill="url(#fg)"/>
          <path d="M0 214 C90 196 150 184 220 172 S360 134 440 120 S570 76 650 56 S760 34 820 24" fill="none" stroke="#7da2ff" stroke-width="4" stroke-linecap="round"/>
          <line x1="470" y1="0" x2="470" y2="250" stroke="#ffffff22" stroke-width="1" stroke-dasharray="4 6"/>
          <circle cx="470" cy="110" r="7" fill="#c8f36b" stroke="#0c0f16" stroke-width="4"/>
        </svg>
        <div class="chart-labels"><span>Now</span><span>Mar 27</span><span>Jul 27</span><span>Nov 27</span><span>Mar 28</span></div>
      </div>
    </div>
    <div style="display:flex;flex-direction:column;gap:22px">
      ${[
        ["Home deposit", "€60,000", "24%", "#5b8cff", "$14,400 saved · N26"],
        ["New camera", "$4,000", "81%", "#ffb35c", "$3,240 saved · Wise"],
      ]
        .map(
          ([name, target, pct, col, note]) =>
            `<div class="card"><div class="row"><div><div class="label">Goal</div><div style="font-size:25px;font-weight:700;letter-spacing:-.03em;margin-top:5px">${name}</div></div><span style="font-size:26px;font-weight:700;color:${col};letter-spacing:-.03em">${pct}</span></div><div style="height:10px;border-radius:99px;background:#1a1e28;margin-top:20px;overflow:hidden"><i style="display:block;width:${pct};height:100%;background:${col};border-radius:99px"></i></div><div class="row muted" style="font-size:14px;margin-top:12px"><span>${note}</span><span>Target ${target} →</span></div></div>`,
        )
        .join("")}
      <div class="card" style="background:linear-gradient(150deg,#131a12,#0c0f16)">
        <div style="font-size:19px;font-weight:600">A note on pace</div>
        <div class="muted" style="font-size:15px;line-height:1.55;margin-top:10px">Forecasts use your last three months of check-ins. If a month is skipped, the plan stays where it was rather than guessing.</div>
        <div style="margin-top:18px;font-size:15px;color:#c8f36b;font-weight:600">How forecasts work →</div>
      </div>
    </div>
  </div>`,
);

web["web-cmdk"] = webShell(
  "Overview",
  `${overviewContent}
  <div class="overlay">
    <div class="palette">
      <div class="input">⌕ <span>Update a balance, open a report, or jump to…</span><kbd style="margin-left:auto;font-size:12px;color:#7f8592;font-family:'SF Mono',Menlo,monospace">ESC</kbd></div>
      <div class="sec">Quick actions</div>
      <div class="pitem on"><span class="ic">↻</span>Update balance — Revolut · USD<span style="margin-left:auto;color:#8d93a1;font-size:14px">⏎</span></div>
      <div class="pitem"><span class="ic">✓</span>Start weekly check-in<span style="margin-left:auto;color:#8d93a1;font-size:14px">5 accounts</span></div>
      <div class="pitem"><span class="ic">＋</span>Add a new account</div>
      <div class="sec">Reports</div>
      <div class="pitem"><span class="ic">▦</span>Net worth statement · November 2026<kbd>PDF</kbd></div>
      <div class="pitem"><span class="ic">▦</span>Currency exposure<kbd>PDF</kbd></div>
      <div class="sec">Jump to</div>
      <div class="pitem"><span class="ic">▤</span>Assets &nbsp;<span class="muted" style="font-size:14px">6 accounts</span></div>
      <div class="pitem"><span class="ic">◎</span>Goals &nbsp;<span class="muted" style="font-size:14px">Japan trip · 67%</span></div>
    </div>
  </div>`,
);

/* ============================================================ Render */
const browser = await chromium.launch({ executablePath: CHROME, headless: true });

const phonePage = await browser.newPage({ viewport: { width: 828, height: 1738 }, deviceScaleFactor: 1 });
for (const [name, html] of Object.entries(phones)) {
  await phonePage.setContent(html, { waitUntil: "load" });
  await phonePage.waitForTimeout(100);
  const file = path.join(OUT, `${name}.jpg`);
  await phonePage.screenshot({ path: file, type: "jpeg", quality: 88 });
  console.log("wrote", path.relative(ROOT, file));
}

const webPage = await browser.newPage({ viewport: { width: 1920, height: 1202 }, deviceScaleFactor: 1 });
for (const [name, html] of Object.entries(web)) {
  await webPage.setContent(html, { waitUntil: "load" });
  await webPage.waitForTimeout(100);
  const file = path.join(OUT, `${name}.jpg`);
  await webPage.screenshot({ path: file, type: "jpeg", quality: 86 });
  console.log("wrote", path.relative(ROOT, file));
}

// Cover: three overlapping phones on a soft paper stage.
const enc = (f) => `data:image/jpeg;base64,${fs.readFileSync(path.join(OUT, f)).toString("base64")}`;
const coverHtml = `<!doctype html><html><head><style>${reset}
  body{background:radial-gradient(1000px 600px at 50% 20%,#ffffff 0%,rgba(255,255,255,0) 60%),linear-gradient(160deg,#f5f5f2 0%,#e9e9e4 100%);position:relative;overflow:hidden}
  .top{position:absolute;left:64px;right:64px;top:46px;display:flex;justify-content:space-between;align-items:center;color:#14171c}
  .top b{font-size:30px;letter-spacing:-.04em;display:flex;align-items:center;gap:11px}
  .top b i{width:32px;height:32px;border-radius:10px;background:#0d1206;color:#c8f36b;display:flex;align-items:center;justify-content:center;font-style:normal;font-size:19px}
  .top span{font-size:16px;letter-spacing:.12em;text-transform:uppercase;color:#6e727b}
  .stage{position:absolute;left:0;right:0;top:120px;bottom:0}
  .phone{position:absolute;border-radius:64px;overflow:hidden;box-shadow:0 50px 90px -30px rgba(15,25,40,.55),0 0 0 10px #15171d,0 0 0 12px #3c3f48;background:#06070a}
  .phone img{width:100%;display:block}
  .center{width:418px;left:50%;top:0;transform:translateX(-50%);z-index:3}
  .left{width:366px;left:calc(50% - 500px);top:96px;transform:rotate(-5deg);z-index:2}
  .right{width:366px;left:calc(50% + 134px);top:84px;transform:rotate(5deg);z-index:2}
  .caption{position:absolute;left:64px;bottom:44px;font-size:22px;font-weight:600;letter-spacing:-.02em;color:#14171c;z-index:5;max-width:270px;line-height:1.22}
  .caption small{display:block;font-size:13px;letter-spacing:.14em;text-transform:uppercase;color:#777b84;font-weight:500;margin-bottom:8px}
</style></head><body>
  <div class="top"><b><i>l</i>ledgerly</b><span>iOS app &amp; Web · Placeholder case study</span></div>
  <div class="stage">
    <div class="phone left"><img src="${enc("ios-checkin.jpg")}"></div>
    <div class="phone right"><img src="${enc("ios-insights.jpg")}"></div>
    <div class="phone center"><img src="${enc("ios-home.jpg")}"></div>
  </div>
  <div class="caption"><small>Net worth, calmly</small>One number. Every currency. Updated once a week.</div>
</body></html>`;

const coverPage = await browser.newPage({ viewport: { width: 1600, height: 900 }, deviceScaleFactor: 1 });
await coverPage.setContent(coverHtml, { waitUntil: "load" });
await coverPage.waitForTimeout(220);
await coverPage.screenshot({ path: path.join(ROOT, "public/work/ledgerly-cover.jpg"), type: "jpeg", quality: 86 });
console.log("wrote public/work/ledgerly-cover.jpg");

await browser.close();
