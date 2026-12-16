/**
 * Renders the placeholder project artwork in public/work as designed mockups.
 * Swap the generated images for real project photography whenever you like.
 *
 * Run: node scripts/generate-work-images.mjs
 * (set CHROME_PATH if Chrome is installed somewhere other than the macOS default)
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright-core";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const OUT = path.join(ROOT, "public/work");
fs.mkdirSync(OUT, { recursive: true });

const CHROME = process.env.CHROME_PATH || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";

const base = `
  *{box-sizing:border-box;margin:0;padding:0}
  html,body{width:100%;height:100%;overflow:hidden}
  body{font-family:"Helvetica Neue",Helvetica,Arial,sans-serif;-webkit-font-smoothing:antialiased;text-rendering:geometricPrecision}
  .mono{font-family:"SF Mono",Menlo,Consolas,monospace}
  .serif{font-family:Georgia,"Times New Roman",serif}
`;

const covers = {};

/* ---------------------------------------------------------------- Orbit Health */
covers["orbit-health"] = `<!doctype html><html><head><style>${base}
  body{background:
    radial-gradient(900px 620px at 18% 10%,#f4fbff 0%,rgba(244,251,255,0) 60%),
    radial-gradient(900px 700px at 92% 88%,#c3ddd2 0%,rgba(195,221,210,0) 62%),
    linear-gradient(135deg,#dfeaf3 0%,#c9dbe9 48%,#d8e6e1 100%);
    position:relative}
  .blob{position:absolute;border-radius:50%;filter:blur(2px)}
  .b1{width:520px;height:520px;left:-150px;top:430px;background:radial-gradient(circle at 35% 30%,#a8cfc9,#7fb3ad 55%,#5f9894);opacity:.75}
  .b2{width:260px;height:260px;right:80px;top:90px;background:radial-gradient(circle at 35% 30%,#f7d9c9,#e8ae92);opacity:.8}
  .b3{width:110px;height:110px;left:150px;top:640px;background:#f6b38e;opacity:.65}
  nav{position:absolute;left:64px;right:64px;top:44px;display:flex;justify-content:space-between;align-items:center;color:#143747;font-size:19px;z-index:5}
  .logo{display:flex;gap:10px;align-items:center;font-weight:700;font-size:24px;letter-spacing:-.03em}
  .logo i{width:22px;height:22px;border:3px solid #143747;border-radius:50%;display:block;position:relative}
  .logo i:after{content:"";position:absolute;width:7px;height:7px;background:#e8683c;border-radius:50%;right:-4px;top:-3px}
  .links{display:flex;gap:34px;color:#2b5162}
  .device{position:absolute;left:50%;top:132px;transform:translateX(-50%);width:1280px;z-index:2}
  .lid{width:100%;background:#14222b;border-radius:30px 30px 0 0;padding:15px 15px 0;box-shadow:0 60px 100px -30px rgba(20,46,62,.55),0 18px 40px rgba(20,46,62,.25)}
  .screen{height:636px;background:#f8fbfc;border-radius:18px 18px 0 0;overflow:hidden;display:flex;flex-direction:column}
  .chrome{height:38px;background:#eef4f7;display:flex;align-items:center;gap:8px;padding:0 18px;border-bottom:1px solid #dfeaef}
  .chrome b{width:10px;height:10px;border-radius:50%;background:#c7d6de}
  .url{margin-left:18px;background:#fff;border-radius:8px;height:22px;width:260px;font-size:11px;color:#7a96a3;display:flex;align-items:center;padding:0 10px}
  .app{flex:1;display:grid;grid-template-columns:206px 1fr}
  .side{background:#eef5f7;border-right:1px solid #dfeaef;padding:26px 20px;display:flex;flex-direction:column;gap:8px}
  .side .brand{font-weight:700;color:#143747;font-size:17px;margin-bottom:18px;display:flex;gap:8px;align-items:center}
  .side .brand span{width:20px;height:20px;border-radius:50%;background:#1d5b6d;display:inline-block;position:relative}
  .side .brand span:after{content:"";position:absolute;inset:5px;border-radius:50%;background:#f6b38e}
  .nav-item{font-size:13px;color:#54707d;padding:10px 12px;border-radius:9px;display:flex;gap:10px;align-items:center}
  .nav-item.on{background:#143747;color:#fff;font-weight:600}
  .side .help{margin-top:auto;background:#fff;border:1px solid #dbe9ef;border-radius:14px;padding:14px;font-size:12px;color:#54707d;line-height:1.45}
  .main{padding:28px 34px;overflow:hidden}
  .hi{display:flex;justify-content:space-between;align-items:flex-end;margin-bottom:22px}
  h1{font-size:38px;letter-spacing:-.035em;color:#123340;font-weight:700}
  .hi p{font-size:14px;color:#6d8a97;margin-top:5px}
  .date{font-size:12px;color:#1d5b6d;background:#e3f0f3;border-radius:999px;padding:8px 14px;font-weight:600}
  .grid{display:grid;grid-template-columns:1.15fr .85fr;gap:18px}
  .col{display:flex;flex-direction:column;gap:18px}
  .card{border-radius:18px;padding:22px;background:#fff;border:1px solid #e2edf1;box-shadow:0 8px 24px rgba(25,70,90,.05)}
  .appt{background:linear-gradient(135deg,#17485b,#1f6377);color:#fff;border:0;display:flex;justify-content:space-between;align-items:center}
  .appt small{font-size:12px;opacity:.7;letter-spacing:.08em;text-transform:uppercase}
  .appt h3{font-size:23px;margin:9px 0 6px;letter-spacing:-.02em}
  .appt p{font-size:13px;opacity:.8}
  .datebox{width:86px;height:86px;border-radius:18px;background:rgba(255,255,255,.13);display:flex;flex-direction:column;align-items:center;justify-content:center}
  .datebox b{font-size:34px;line-height:1}
  .datebox span{font-size:12px;opacity:.75;margin-top:4px}
  .card h4{font-size:15px;color:#123340;margin-bottom:14px;display:flex;justify-content:space-between;align-items:center}
  .card h4 span{font-size:12px;color:#7c98a4;font-weight:400}
  .ring-row{display:flex;align-items:center;gap:20px}
  .ring{width:112px;height:112px;position:relative;flex:none}
  .ring svg{transform:rotate(-90deg)}
  .ring b{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:26px;color:#123340;letter-spacing:-.03em}
  .steps{display:flex;flex-direction:column;gap:10px;flex:1}
  .step{display:flex;justify-content:space-between;font-size:13px;color:#33596a;padding-bottom:9px;border-bottom:1px solid #edf4f6}
  .step em{font-style:normal;color:#1f9a7a;font-weight:600}
  .step.todo em{color:#c28a4e}
  .msg{display:flex;gap:12px;align-items:center;padding:12px 0;border-bottom:1px solid #edf4f6;font-size:13px;color:#33596a}
  .msg:last-child{border:0;padding-bottom:0}
  .msg i{width:36px;height:36px;border-radius:50%;background:#e8f3f5;display:flex;align-items:center;justify-content:center;font-style:normal;font-weight:700;color:#1d5b6d;font-size:13px;flex:none}
  .msg b{display:block;color:#123340;font-size:13px}
  .msg small{color:#87a2ad;font-size:11px}
  .bars{display:flex;align-items:flex-end;gap:10px;height:112px;margin-top:6px}
  .bars i{flex:1;border-radius:6px 6px 3px 3px;background:#d9e9ee;display:block}
  .bars i.hot{background:#f3a37f}
  .bars i.mid{background:#8cc2c3}
  .days{display:flex;gap:10px;margin-top:8px;font-size:10px;color:#8ba5b0}
  .days span{flex:1;text-align:center}
  .base{height:22px;width:108%;margin-left:-4%;background:linear-gradient(#d9e2e7,#aab8c1);border-radius:0 0 26px 26px;box-shadow:0 30px 50px -10px rgba(25,60,80,.4)}
  .base:before{content:"";display:block;width:170px;height:8px;background:#9aa9b2;margin:0 auto;border-radius:0 0 8px 8px}
  .tag{position:absolute;z-index:4;background:#fff;border-radius:14px;padding:14px 18px;box-shadow:0 18px 40px rgba(20,50,70,.16);font-size:13px;color:#123340;display:flex;gap:10px;align-items:center}
  .tag b{font-size:20px;letter-spacing:-.03em}
  .tag i{width:38px;height:38px;border-radius:12px;background:#e6f4ee;display:flex;align-items:center;justify-content:center;color:#1d9a76;font-style:normal;font-weight:700}
  .t1{left:70px;top:230px;transform:rotate(-4deg)}
  .t2{right:72px;top:590px;transform:rotate(3deg)}
</style></head><body>
  <div class="blob b1"></div><div class="blob b2"></div><div class="blob b3"></div>
  <nav><div class="logo"><i></i>orbit health</div><div class="links"><span>Care plans</span><span>For teams</span><span>Resources</span><span>Sign in</span></div></nav>
  <div class="tag t1"><i>✓</i><div><small style="color:#7c98a4;font-size:11px">Next appointment</small><br><b>Thu · 10:30</b></div></div>
  <div class="tag t2"><i style="background:#fff0e8;color:#e8683c">↗</i><div><small style="color:#7c98a4;font-size:11px">Care plan progress</small><br><b>72% this month</b></div></div>
  <div class="device">
    <div class="lid"><div class="screen">
      <div class="chrome"><b></b><b></b><b></b><div class="url">app.orbithealth.co/overview</div></div>
      <div class="app">
        <div class="side">
          <div class="brand"><span></span>orbit</div>
          <div class="nav-item on">◉&nbsp; Overview</div>
          <div class="nav-item">▤&nbsp; Appointments</div>
          <div class="nav-item">✚&nbsp; Care plan</div>
          <div class="nav-item">✉&nbsp; Messages</div>
          <div class="nav-item">◫&nbsp; Records</div>
          <div class="help"><b style="color:#123340">Need a hand?</b><br>Your care team usually replies within 2 hours.</div>
        </div>
        <div class="main">
          <div class="hi"><div><h1>Good morning, Maya</h1><p>Here is your care plan for this week.</p></div><div class="date">Tuesday, 14 May</div></div>
          <div class="grid">
            <div class="col">
              <div class="card appt"><div><small>Next appointment</small><h3>Dr. Ellis · Cardiology</h3><p>Video consultation · 30 min</p></div><div class="datebox"><b>16</b><span>Thursday</span></div></div>
              <div class="card"><h4>Care plan <span>Week 6 of 8</span></h4>
                <div class="ring-row">
                  <div class="ring"><svg width="112" height="112"><circle cx="56" cy="56" r="46" stroke="#e6eff2" stroke-width="11" fill="none"/><circle cx="56" cy="56" r="46" stroke="#1f8f86" stroke-width="11" fill="none" stroke-linecap="round" stroke-dasharray="289" stroke-dashoffset="81"/></svg><b>72%</b></div>
                  <div class="steps"><div class="step"><span>Daily check-in</span><em>5 of 7</em></div><div class="step"><span>Medication</span><em>On track</em></div><div class="step todo"><span>Blood pressure log</span><em>2 left</em></div><div class="step"><span>Weekly survey</span><em>Done</em></div></div>
                </div>
              </div>
            </div>
            <div class="col">
              <div class="card"><h4>Resting heart rate <span>Last 7 days</span></h4><div class="bars"><i style="height:46%"></i><i class="mid" style="height:62%"></i><i style="height:54%"></i><i class="hot" style="height:82%"></i><i class="mid" style="height:68%"></i><i style="height:58%"></i><i style="height:50%"></i></div><div class="days"><span>M</span><span>T</span><span>W</span><span>T</span><span>F</span><span>S</span><span>S</span></div></div>
              <div class="card"><h4>Messages <span>2 unread</span></h4><div class="msg"><i>DE</i><div><b>Dr. Ellis</b><small>Your results look good — keep going.</small></div></div><div class="msg"><i style="background:#fff0e8;color:#d8663c">NC</i><div><b>Nurse Carla</b><small>Quick question about your medication.</small></div></div></div>
            </div>
          </div>
        </div>
      </div>
    </div></div>
    <div class="base"></div>
  </div>
</body></html>`;

/* ---------------------------------------------------------------- Lumen Journal */
covers["lumen-journal"] = `<!doctype html><html><head><style>${base}
  body{background:#ece5d8;color:#1c1a17;padding:44px 58px;position:relative}
  .top{display:flex;justify-content:space-between;font-size:13px;letter-spacing:.14em;text-transform:uppercase;border-bottom:1px solid #1c1a1733;padding-bottom:18px}
  .mast{display:flex;justify-content:space-between;align-items:flex-end;border-bottom:2px solid #1c1a17;padding:16px 0 22px}
  .mast h1{font-family:Georgia,serif;font-size:214px;line-height:.78;letter-spacing:-.07em;font-weight:400}
  .mast .meta{text-align:right;font-size:15px;line-height:1.5;color:#5d564b;padding-bottom:10px}
  .mast .meta b{display:block;font-size:20px;color:#1c1a17}
  .cols{display:grid;grid-template-columns:1.35fr .8fr .8fr;gap:34px;margin-top:30px}
  .feature .art{height:388px;border-radius:4px;overflow:hidden;position:relative;background:linear-gradient(160deg,#bd4a27,#7e2c17 55%,#2a1712)}
  .feature .art .sun{position:absolute;width:330px;height:330px;border-radius:50%;background:#efc27a;right:-40px;top:60px}
  .feature .art .arch{position:absolute;left:58px;bottom:0;width:230px;height:300px;background:#1e1814;border-radius:130px 130px 0 0}
  .feature .art .arch:after{content:"";position:absolute;left:48px;top:70px;width:134px;height:230px;background:#2f2620;border-radius:80px 80px 0 0}
  .feature .art .line{position:absolute;left:0;right:0;bottom:64px;height:3px;background:#efc27a;opacity:.6}
  .feature .kick{display:flex;gap:12px;align-items:center;margin-top:20px;font-size:12px;letter-spacing:.14em;text-transform:uppercase;color:#a44a2c}
  .feature .kick:before{content:"";width:26px;height:1px;background:#a44a2c}
  .feature h2{font-family:Georgia,serif;font-weight:400;font-size:46px;line-height:1.02;letter-spacing:-.025em;margin-top:12px}
  .feature p{font-size:16px;line-height:1.5;color:#5d564b;margin-top:14px;max-width:560px}
  .col h3{font-size:12px;letter-spacing:.16em;text-transform:uppercase;color:#8a8175;padding-bottom:12px;border-bottom:1px solid #1c1a1733;margin-bottom:18px}
  .piece{display:grid;grid-template-columns:120px 1fr;gap:16px;padding:0 0 20px;margin-bottom:20px;border-bottom:1px solid #1c1a1726}
  .piece .thumb{height:120px;border-radius:3px}
  .p1{background:radial-gradient(circle at 30% 30%,#efd9b4,#c38d52 45%,#5a3a20)}
  .p2{background:linear-gradient(140deg,#27423f,#85a69a 55%,#d8d2bf)}
  .p3{background:linear-gradient(120deg,#d7cbb9 0 45%,#2a2520 45% 60%,#cf5a30 60%)}
  .p4{background:repeating-linear-gradient(45deg,#1f2f55 0 14px,#d9c9a7 14px 28px)}
  .piece h4{font-family:Georgia,serif;font-weight:400;font-size:23px;line-height:1.1;letter-spacing:-.01em}
  .piece small{display:block;margin-top:10px;font-size:12px;color:#8a8175;letter-spacing:.05em}
  .ticker{margin-top:6px;background:#1c1a17;color:#ece5d8;display:flex;justify-content:space-between;padding:16px 24px;font-size:14px;letter-spacing:.08em;border-radius:2px}
  .ticker span{opacity:.75}
  .ticker b{color:#f1b36f;font-weight:500}
</style></head><body>
  <div class="top"><span>Lumen Journal — Issue 14</span><span>Design · Places · Slow living</span><span>Spring 2020</span></div>
  <div class="mast"><h1>Lumen</h1><div class="meta"><b>Rooms for looking slowly</b>Essays on light, craft<br>and the art of paying attention.</div></div>
  <div class="cols">
    <div class="feature">
      <div class="art"><div class="sun"></div><div class="arch"></div><div class="line"></div></div>
      <div class="kick">Cover story · 14 min read</div>
      <h2>Whatever happened to the afternoon?</h2>
      <p>A visit to three studios that still keep a window open for the slowest hours of the day.</p>
    </div>
    <div class="col">
      <h3>New this week</h3>
      <div class="piece"><div class="thumb p1"></div><div><h4>The case for one good chair</h4><small>Objects · 6 min</small></div></div>
      <div class="piece"><div class="thumb p2"></div><div><h4>Notes from a cold greenhouse</h4><small>Places · 8 min</small></div></div>
      <div class="piece"><div class="thumb p3"></div><div><h4>Paper, ink, and a little patience</h4><small>Craft · 5 min</small></div></div>
    </div>
    <div class="col">
      <h3>From the archive</h3>
      <div class="piece"><div class="thumb p4"></div><div><h4>A short history of blue</h4><small>Colour · 11 min</small></div></div>
      <div class="piece"><div class="thumb p2" style="filter:hue-rotate(70deg)"></div><div><h4>Walking the old water line</h4><small>Field notes · 9 min</small></div></div>
      <div class="piece"><div class="thumb p1" style="filter:hue-rotate(-25deg)"></div><div><h4>What we keep on the sill</h4><small>Interiors · 4 min</small></div></div>
    </div>
  </div>
  <div class="ticker"><span>Next week — <b>The quiet issue</b>: sound, silence and small rooms</span><span>Subscribe from £4 / month</span></div>
</body></html>`;

/* ---------------------------------------------------------------- Arc Rail */
covers["arc-rail"] = `<!doctype html><html><head><style>${base}
  body{background:#d54728;color:#f7efe2;position:relative;overflow:hidden}
  .grain{position:absolute;inset:0;background:radial-gradient(circle at 20% 20%,rgba(255,255,255,.16),transparent 45%)}
  nav{position:absolute;top:42px;left:58px;right:58px;display:flex;justify-content:space-between;font-size:14px;letter-spacing:.16em;text-transform:uppercase;z-index:3}
  .brand{font-weight:700;letter-spacing:.04em;font-size:20px;display:flex;align-items:center;gap:12px}
  .brand i{display:inline-block;width:26px;height:26px;border:3px solid #f7efe2;border-radius:50% 50% 50% 0;transform:rotate(-45deg)}
  h1{position:absolute;left:48px;top:132px;font-family:Impact,"Arial Narrow",sans-serif;font-weight:400;font-size:430px;line-height:.8;letter-spacing:-.02em;text-transform:uppercase;transform:scaleX(1.06);transform-origin:left top;z-index:2}
  h1 span{display:block}
  h1 .out{-webkit-text-stroke:3px #f7efe2;color:transparent;margin-left:280px}
  .copy{position:absolute;left:64px;bottom:62px;width:420px;font-size:19px;line-height:1.45;z-index:3}
  .copy b{display:block;font-family:Georgia,serif;font-weight:400;font-size:31px;line-height:1.12;margin-bottom:12px}
  .map{position:absolute;right:40px;top:120px;width:610px;height:620px;z-index:2}
  .ticket{position:absolute;right:92px;bottom:64px;width:330px;background:#f7efe2;color:#1d1b1a;border-radius:14px;padding:22px 24px;transform:rotate(-3deg);box-shadow:0 28px 50px rgba(60,15,5,.3);z-index:4}
  .ticket small{font-size:11px;letter-spacing:.16em;text-transform:uppercase;color:#8a7d70}
  .ticket .row{display:flex;justify-content:space-between;align-items:flex-end;margin-top:14px;padding-top:14px;border-top:1px dashed #b9aa98}
  .ticket b{font-family:Impact,sans-serif;font-weight:400;font-size:38px;letter-spacing:.02em;line-height:.9}
  .ticket .qr{width:58px;height:58px;background:repeating-conic-gradient(#1d1b1a 0 25%,#f7efe2 0 50%) 0 0/12px 12px;border:3px solid #1d1b1a}
  .arc{position:absolute;left:-180px;bottom:-390px;width:1050px;height:1050px;border:3px solid rgba(247,239,226,.35);border-radius:50%;z-index:1}
  .arc.two{left:-60px;bottom:-500px;width:830px;height:830px;border-style:dashed;opacity:.55}
</style></head><body>
  <div class="grain"></div><div class="arc"></div><div class="arc two"></div>
  <nav><div class="brand"><i></i>Arc Rail</div><div>Routes &nbsp;·&nbsp; Timetable &nbsp;·&nbsp; Tickets &nbsp;·&nbsp; Stories</div></nav>
  <h1><span>Arc</span><span class="out">Rail</span></h1>
  <svg class="map" viewBox="0 0 610 620" fill="none">
    <path d="M60 520 C120 430 190 420 250 350 S330 200 420 170 520 90 570 60" stroke="#f7efe2" stroke-width="7" stroke-linecap="round"/>
    <path d="M120 560 C210 470 260 470 340 390 S430 280 560 210" stroke="#f7efe2" stroke-width="3" stroke-dasharray="4 13" opacity=".8"/>
    <g fill="#f7efe2"><circle cx="60" cy="520" r="13"/><circle cx="190" cy="400" r="11"/><circle cx="330" cy="250" r="11"/><circle cx="460" cy="140" r="13"/><circle cx="570" cy="60" r="15"/><circle cx="340" cy="390" r="8"/><circle cx="560" cy="210" r="8"/></g>
    <g fill="#d54728" stroke="#f7efe2" stroke-width="4"><circle cx="190" cy="400" r="21"/><circle cx="330" cy="250" r="21"/><circle cx="460" cy="140" r="21"/></g>
    <g fill="#1d1b1a" font-family="Helvetica Neue" font-size="15" font-weight="700" letter-spacing="1">
      <text x="86" y="556">WEST QUAY</text><text x="216" y="340">OLD TOWN</text><text x="358" y="196">MILL DISTRICT</text><text x="486" y="96">NORTH GATE</text><text x="470" y="48">HARBOUR</text>
    </g>
  </svg>
  <div class="copy"><b>A slower way across the city.</b>New routes, quieter carriages and a window seat on every service. Plan your next journey with Arc.</div>
  <div class="ticket"><small>Single · Anytime</small><div class="row"><div><small>West Quay → Harbour</small><b>14:20</b></div><div class="qr"></div></div></div>
</body></html>`;

/* ---------------------------------------------------------------- Harbor Ventures */
covers["harbor-ventures"] = `<!doctype html><html><head><style>${base}
  body{background:
      radial-gradient(900px 600px at 82% 12%,#265c4d 0%,rgba(38,92,77,0) 60%),
      linear-gradient(140deg,#0c2a23 0%,#0f2f27 55%,#0a211c 100%);
    color:#f1efe6;padding:44px 60px;position:relative;overflow:hidden}
  nav{display:flex;justify-content:space-between;align-items:center;font-size:14px;letter-spacing:.02em;color:#c6d2c9}
  .logo{font-family:Georgia,serif;font-size:26px;color:#f1efe6;letter-spacing:-.02em;display:flex;align-items:center;gap:12px}
  .logo i{width:24px;height:24px;border-radius:50% 50% 50% 2px;background:#c8f169;display:block;transform:rotate(-45deg)}
  .navlinks{display:flex;gap:34px;align-items:center}
  .navlinks .pill{border:1px solid #ffffff55;border-radius:999px;padding:11px 20px;color:#f1efe6}
  .hero{display:grid;grid-template-columns:1.05fr .95fr;gap:58px;margin-top:86px;align-items:start}
  .eyebrow{font-size:12px;letter-spacing:.18em;text-transform:uppercase;color:#c8f169;margin-bottom:26px}
  h1{font-family:Georgia,serif;font-weight:400;font-size:91px;line-height:.96;letter-spacing:-.035em}
  h1 em{font-style:italic;color:#c8f169}
  .lead{font-size:19px;line-height:1.55;color:#b9c9c0;max-width:590px;margin-top:30px}
  .cta{display:flex;gap:14px;margin-top:36px}
  .btn{background:#c8f169;color:#0b241e;border-radius:999px;padding:15px 24px;font-weight:600;font-size:15px}
  .btn.ghost{background:transparent;color:#f1efe6;border:1px solid #ffffff44}
  .stats{display:flex;gap:42px;margin-top:58px;padding-top:26px;border-top:1px solid #ffffff26}
  .stats b{display:block;font-family:Georgia,serif;font-weight:400;font-size:40px;letter-spacing:-.02em}
  .stats span{font-size:12px;letter-spacing:.1em;text-transform:uppercase;color:#8ea59a;margin-top:6px;display:block}
  .cards{display:grid;grid-template-columns:1fr 1fr;gap:16px;margin-top:8px}
  .pcard{border:1px solid #ffffff24;border-radius:18px;padding:12px;background:rgba(255,255,255,.035);backdrop-filter:blur(8px)}
  .pcard .art{height:152px;border-radius:11px;position:relative;overflow:hidden;margin-bottom:14px}
  .a1{background:radial-gradient(circle at 30% 30%,#e9f6b8,#7fa76a 45%,#18392d)}
  .a1:after{content:"";position:absolute;inset:32px 54px;background:repeating-linear-gradient(90deg,rgba(10,30,24,.55) 0 8px,transparent 8px 20px)}
  .a2{background:linear-gradient(145deg,#f0b77c,#b4562e 52%,#2c1810)}
  .a2:after{content:"";position:absolute;width:130px;height:130px;border-radius:50%;background:rgba(255,224,183,.5);right:-24px;bottom:-40px}
  .a3{background:linear-gradient(130deg,#a9c8ff,#4a6bb0 50%,#131e3a)}
  .a3:after{content:"";position:absolute;left:26px;top:26px;width:98px;height:98px;border-radius:22px;border:10px solid rgba(255,255,255,.45);transform:rotate(24deg)}
  .a4{background:linear-gradient(150deg,#f2e4c9,#c38f58 50%,#3a2314)}
  .a4:after{content:"";position:absolute;inset:0;background:repeating-linear-gradient(135deg,transparent 0 24px,rgba(59,35,20,.3) 24px 28px)}
  .pcard h4{font-size:17px;letter-spacing:-.01em;display:flex;justify-content:space-between;align-items:center}
  .pcard h4 span{font-size:11px;color:#8ea59a;letter-spacing:.1em;text-transform:uppercase}
  .pcard p{font-size:13px;color:#9cb1a6;margin-top:6px;line-height:1.4}
  .cols{display:grid;grid-template-columns:1fr 1fr;gap:16px}
  .wide{grid-column:1/-1;display:flex;align-items:center;justify-content:space-between}
  .wide .art{width:190px;height:112px;margin:0}
</style></head><body>
  <nav><div class="logo"><i></i>Harbor Ventures</div><div class="navlinks"><span>Thesis</span><span>Companies</span><span>Team</span><span>Journal</span><span class="pill">Founder intro →</span></div></nav>
  <div class="hero">
    <div>
      <div class="eyebrow">Early-stage · Climate &amp; health · Since 2016</div>
      <h1>Backing the people <em>rebuilding</em> how the world works.</h1>
      <p class="lead">We are a small, hands-on fund for founders at the very beginning — often before the deck, always before the hype.</p>
      <div class="cta"><span class="btn">Read our thesis</span><span class="btn ghost">Meet the portfolio</span></div>
      <div class="stats"><div><b>€420M</b><span>Assets under management</span></div><div><b>38</b><span>Companies backed</span></div><div><b>2016</b><span>First fund</span></div></div>
    </div>
    <div class="cards">
      <div class="pcard"><div class="art a1"></div><h4>Verdant Grid <span>Climate</span></h4><p>Software for neighbourhood micro-grids.</p></div>
      <div class="pcard"><div class="art a2"></div><h4>Tandem Care <span>Health</span></h4><p>Care plans that travel with the patient.</p></div>
      <div class="pcard"><div class="art a3"></div><h4>Kite Health <span>Health</span></h4><p>At-home diagnostics without the paperwork.</p></div>
      <div class="pcard"><div class="art a4"></div><h4>Fieldnote <span>Climate</span></h4><p>Traceability for regenerative farms.</p></div>
    </div>
  </div>
</body></html>`;

/* ---------------------------------------------------------------- Kinetic FC */
covers["kinetic-fc"] = `<!doctype html><html><head><style>${base}
  body{background:#0a0b0a;color:#e9ff4f;position:relative;overflow:hidden}
  .stripe{position:absolute;width:1400px;height:150px;background:#e9ff4f;transform:rotate(-24deg);left:-180px;top:420px;opacity:.96}
  .stripe.thin{height:22px;top:610px;background:#e9ff4f;left:-240px}
  .grid{position:absolute;inset:0;background-image:linear-gradient(#ffffff0c 1px,transparent 1px),linear-gradient(90deg,#ffffff0c 1px,transparent 1px);background-size:80px 80px}
  nav{position:absolute;left:56px;right:56px;top:40px;display:flex;justify-content:space-between;align-items:center;z-index:5;font-size:14px;letter-spacing:.14em;text-transform:uppercase;color:#f2f2ea}
  .crest{display:flex;align-items:center;gap:12px;font-weight:800;font-size:20px;letter-spacing:-.01em;color:#e9ff4f}
  .crest i{width:34px;height:34px;border-radius:50%;background:#e9ff4f;display:block;position:relative}
  .crest i:after{content:"";position:absolute;inset:9px;border-radius:50%;background:#0a0b0a}
  .navlinks{display:flex;gap:34px}
  .navlinks .join{background:#e9ff4f;color:#0a0b0a;padding:10px 18px;border-radius:999px;font-weight:700}
  h1{position:absolute;left:44px;top:118px;font-family:Impact,"Arial Narrow",sans-serif;font-weight:400;font-size:405px;line-height:.78;letter-spacing:-.005em;color:#e9ff4f;z-index:3;text-transform:uppercase}
  h1 .second{-webkit-text-stroke:3px #e9ff4f;color:transparent;margin-left:940px}
  .match{position:absolute;right:64px;top:186px;width:360px;border:1px solid #e9ff4f66;border-radius:18px;padding:24px;color:#f2f2ea;z-index:6;background:rgba(10,11,10,.7);backdrop-filter:blur(8px)}
  .match small{font-size:11px;letter-spacing:.18em;text-transform:uppercase;color:#98a08a}
  .score{display:flex;justify-content:space-between;align-items:center;margin-top:18px;padding-bottom:18px;border-bottom:1px solid #ffffff22}
  .score b{font-family:Impact,sans-serif;font-weight:400;font-size:64px;line-height:.9;color:#e9ff4f;letter-spacing:.02em}
  .score span{font-size:13px;color:#c8cdc2;text-align:center;line-height:1.4}
  .match p{font-size:14px;color:#b9bfb3;line-height:1.5;margin-top:16px}
  .next{position:absolute;left:64px;bottom:64px;z-index:6;color:#f2f2ea;display:flex;gap:26px;align-items:center}
  .next b{font-size:26px;letter-spacing:-.02em}
  .next span{font-size:12px;letter-spacing:.14em;text-transform:uppercase;color:#aab1a4}
  .next .dot{width:54px;height:54px;border-radius:50%;background:#e9ff4f;color:#0a0b0a;display:flex;align-items:center;justify-content:center;font-size:24px;font-weight:700}
  .bigball{position:absolute;right:-120px;bottom:-190px;width:520px;height:520px;border-radius:50%;border:22px solid #e9ff4f;opacity:.18;z-index:1}
  .bigball:after{content:"";position:absolute;inset:80px;border-radius:50%;border:14px solid #e9ff4f}
</style></head><body>
  <div class="grid"></div><div class="bigball"></div><div class="stripe"></div><div class="stripe thin"></div>
  <nav><div class="crest"><i></i>Kinetic FC</div><div class="navlinks"><span>Fixtures</span><span>Squad</span><span>Club</span><span>Shop</span><span class="join">Tickets →</span></div></nav>
  <h1>Kinetic <span class="second">FC</span></h1>
  <div class="match"><small>Matchday 12 · League Cup</small><div class="score"><b>3—1</b><span>Full time<br>Kinetic FC<br>North End</span></div><p>Two goals in four minutes turned the game on its head. Relive the night at the Foundry.</p></div>
  <div class="next"><span class="dot">→</span><div><span>Next fixture · Saturday 15:00</span><br><b>Kinetic FC vs Harbor City</b></div></div>
</body></html>`;

/* ---------------------------------------------------------------- Trust Index */
covers["trust-index"] = `<!doctype html><html><head><style>${base}
  body{background:#edeee9;color:#111b1f;padding:48px 64px;position:relative;overflow:hidden}
  .top{display:flex;justify-content:space-between;align-items:center;font-size:13px;letter-spacing:.1em;text-transform:uppercase;color:#52636a;border-bottom:1px solid #111b1f2b;padding-bottom:18px}
  .top b{color:#111b1f}
  .hero{display:grid;grid-template-columns:1fr 340px;gap:40px;align-items:end;padding:34px 0 28px}
  .eyebrow{font-size:12px;letter-spacing:.18em;text-transform:uppercase;color:#e85d00;margin-bottom:14px}
  h1{font-size:150px;font-weight:700;letter-spacing:-.07em;line-height:.82}
  h1 em{font-family:Georgia,serif;font-weight:400;font-style:italic;color:#52636a;letter-spacing:-.04em}
  .hero p{font-size:17px;line-height:1.5;color:#52636a}
  .hero p b{display:block;color:#111b1f;font-size:21px;margin-bottom:8px;letter-spacing:-.01em}
  .table{border-top:2px solid #111b1f}
  .row{display:grid;grid-template-columns:70px 1.1fr 2.2fr 110px 70px;gap:22px;align-items:center;padding:15px 0;border-bottom:1px solid #111b1f2b}
  .row.head{font-size:11px;letter-spacing:.16em;text-transform:uppercase;color:#71838a;padding:11px 0}
  .rank{font-family:Georgia,serif;font-size:22px;color:#71838a}
  .sector{font-size:19px;font-weight:600;letter-spacing:-.015em}
  .track{height:10px;background:#d9ddd9;border-radius:99px;overflow:hidden;position:relative}
  .track i{display:block;height:100%;border-radius:99px;background:#173943}
  .row.hot .track i{background:#e85d00}
  .row.hot .score{color:#e85d00}
  .score{font-size:22px;font-weight:700;letter-spacing:-.03em;font-variant-numeric:tabular-nums}
  .delta{font-size:13px;font-weight:600;color:#1b7a63;text-align:right}
  .delta.down{color:#b24a35}
  .foot{display:flex;justify-content:space-between;margin-top:20px;font-size:12px;color:#71838a;letter-spacing:.04em}
</style></head><body>
  <div class="top"><span><b>Veridian Labs</b> / Research</span><span>Trust Index 2024</span><span>72 markets · 18,400 interviews</span></div>
  <div class="hero">
    <div><div class="eyebrow">Annual report · 6th edition</div><h1>Trust <em>Index</em></h1></div>
    <p><b>Where verification feels effortless — and where it still gets in the way.</b>Six years of interviews with people opening accounts, renting homes and starting new jobs.</p>
  </div>
  <div class="table">
    <div class="row head"><span>Rank</span><span>Sector</span><span>Experience score</span><span>Index</span><span>YoY</span></div>
    <div class="row"><span class="rank">01</span><span class="sector">Retail banking</span><div class="track"><i style="width:88%"></i></div><span class="score">84.2</span><span class="delta">▲ 6.4</span></div>
    <div class="row"><span class="rank">02</span><span class="sector">Digital health</span><div class="track"><i style="width:81%"></i></div><span class="score">79.6</span><span class="delta">▲ 4.1</span></div>
    <div class="row hot"><span class="rank">03</span><span class="sector">Mobility &amp; travel</span><div class="track"><i style="width:74%"></i></div><span class="score">74.8</span><span class="delta">▲ 11.2</span></div>
    <div class="row"><span class="rank">04</span><span class="sector">Marketplaces</span><div class="track"><i style="width:66%"></i></div><span class="score">67.3</span><span class="delta">▲ 2.7</span></div>
    <div class="row"><span class="rank">05</span><span class="sector">Crypto &amp; web3</span><div class="track"><i style="width:53%"></i></div><span class="score">54.9</span><span class="delta down">▼ 3.8</span></div>
    <div class="row"><span class="rank">06</span><span class="sector">Public services</span><div class="track"><i style="width:47%"></i></div><span class="score">48.1</span><span class="delta">▲ 1.2</span></div>
  </div>
  <div class="foot"><span>Higher is better. Scores are indexed from 0 to 100 across seven moments of onboarding.</span><span>trustindex.veridian.example</span></div>
</body></html>`;

/* ---------------------------------------------------------------- SafePass */
covers["safepass"] = `<!doctype html><html><head><style>${base}
  body{background:radial-gradient(900px 700px at 22% 18%,#353b82 0%,rgba(53,59,130,0) 62%),radial-gradient(760px 620px at 86% 86%,#0f4d58 0%,rgba(15,77,88,0) 62%),#0e1017;color:#f4f5f7;position:relative;overflow:hidden;display:flex;align-items:center;justify-content:center}
  .dots{position:absolute;inset:0;background-image:radial-gradient(#ffffff1c 1px,transparent 1.4px);background-size:26px 26px}
  .phone{position:relative;width:394px;height:800px;background:#0b0d12;border-radius:58px;border:2px solid #3a3d48;box-shadow:0 0 0 9px #15171f,0 60px 110px -20px #000000aa;padding:20px 24px;z-index:2;overflow:hidden}
  .island{width:104px;height:28px;background:#000;border-radius:99px;margin:0 auto}
  .status{display:flex;justify-content:space-between;font-size:13px;font-weight:600;padding:8px 8px 0;color:#e7e8ec}
  .step{display:flex;justify-content:space-between;align-items:center;margin-top:28px;font-size:12px;color:#8d92a2}
  .step .bars{display:flex;gap:6px}
  .step .bars i{width:38px;height:4px;border-radius:4px;background:#2b2e3a}
  .step .bars i.on{background:#7b8cff}
  h1{font-size:33px;line-height:1.08;letter-spacing:-.035em;margin-top:24px;font-weight:600}
  .sub{font-size:14px;line-height:1.5;color:#9aa0b2;margin-top:10px}
  .scan{width:228px;height:228px;border-radius:50%;margin:34px auto 0;position:relative;display:flex;align-items:center;justify-content:center;background:conic-gradient(from 40deg,#ff8a4c,#5b6cff,#54d6c2,#ff8a4c);padding:5px;box-shadow:0 0 50px #5b6cff44}
  .scan .inner{width:100%;height:100%;border-radius:50%;background:#10131b;display:flex;align-items:center;justify-content:center;position:relative;overflow:hidden}
  .scan .inner:before{content:"";position:absolute;left:0;right:0;top:52%;height:2px;background:linear-gradient(90deg,transparent,#6ee7ff,transparent);box-shadow:0 0 14px #6ee7ff}
  .head{width:88px;height:108px;border-radius:46px 46px 40px 40px;background:#2b3146;position:relative;margin-top:22px}
  .head:before{content:"";position:absolute;left:-15px;top:38px;width:18px;height:34px;border-radius:10px;background:#2b3146}
  .head:after{content:"";position:absolute;right:-15px;top:38px;width:18px;height:34px;border-radius:10px;background:#2b3146}
  .shoulders{position:absolute;bottom:-36px;left:50%;transform:translateX(-50%);width:170px;height:100px;border-radius:70px 70px 0 0;background:#2b3146}
  .label{margin-top:28px;text-align:center;font-size:13px;color:#c3c7d4;background:#171a23;border:1px solid #ffffff12;border-radius:12px;padding:12px 14px}
  .btn{margin-top:14px;height:54px;border-radius:16px;background:#5b6cff;display:flex;align-items:center;justify-content:center;font-weight:600;font-size:16px;letter-spacing:-.01em;box-shadow:0 14px 30px -10px #5b6cff99}
  .float{position:absolute;background:rgba(20,23,33,.72);border:1px solid #ffffff1c;border-radius:18px;padding:18px 20px;backdrop-filter:blur(14px);z-index:3;box-shadow:0 24px 50px #00000055}
  .float small{display:block;font-size:11px;letter-spacing:.12em;text-transform:uppercase;color:#8d92a2;margin-bottom:7px}
  .float b{font-size:20px;letter-spacing:-.02em;display:flex;gap:10px;align-items:center}
  .float .ok{width:24px;height:24px;border-radius:50%;background:#2dd4a0;color:#06281f;display:inline-flex;align-items:center;justify-content:center;font-size:14px}
  .f1{left:128px;top:212px;transform:rotate(-4deg)}
  .f2{right:116px;top:548px;transform:rotate(3deg)}
  .f3{left:184px;bottom:92px;transform:rotate(2deg);display:flex;gap:14px;align-items:center}
  .f3 .avatars{display:flex}
  .f3 .avatars i{width:28px;height:28px;border-radius:50%;border:2px solid #141721;margin-left:-8px;display:block}
  .f3 small{margin:0}
  .topbar{position:absolute;left:56px;right:56px;top:42px;display:flex;justify-content:space-between;align-items:center;z-index:4;font-size:14px;letter-spacing:.04em;color:#c9ccd9}
  .topbar .brand{display:flex;align-items:center;gap:10px;font-weight:600;color:#fff;font-size:19px;letter-spacing:-.02em}
  .topbar .brand i{width:26px;height:26px;border-radius:9px;background:linear-gradient(135deg,#ff8a4c,#5b6cff);display:block}
</style></head><body>
  <div class="dots"></div>
  <div class="topbar"><div class="brand"><i></i>SafePass</div><div>by Veridian Labs &nbsp;·&nbsp; How it works &nbsp;·&nbsp; Help</div></div>
  <div class="float f1"><small>Document check</small><b><span class="ok">✓</span>Passport verified</b></div>
  <div class="float f2"><small>Average time</small><b>2 min 14 sec</b></div>
  <div class="float f3"><div class="avatars"><i style="background:#ff8a4c"></i><i style="background:#5b6cff"></i><i style="background:#2dd4a0"></i></div><small>12,000+ checks this week</small></div>
  <div class="phone">
    <div class="status"><span>9:41</span><span>▮▮▮ &nbsp;⌁</span></div>
    <div class="island"></div>
    <div class="step"><span>Step 2 of 3 · Selfie</span><div class="bars"><i class="on"></i><i class="on"></i><i></i></div></div>
    <h1>Hold still while we check it is you.</h1>
    <p class="sub">Your photo is matched to your document and deleted right after the check.</p>
    <div class="scan"><div class="inner"><div class="head"></div><div class="shoulders"></div></div></div>
    <div class="label">Good light · Face the camera · Remove glasses</div>
    <div class="btn">Take a selfie →</div>
  </div>
</body></html>`;

/* ---------------------------------------------------------------- Fraud Atlas */
covers["fraud-atlas"] = `<!doctype html><html><head><style>${base}
  body{background:
      radial-gradient(1000px 720px at 72% 46%,#19334d 0%,rgba(25,51,77,0) 66%),
      radial-gradient(700px 520px at 20% 92%,#3c1b12 0%,rgba(60,27,18,0) 62%),#08111c;
    color:#eef2f4;position:relative;overflow:hidden;padding:46px 62px}
  .contours{position:absolute;right:-160px;top:-120px;width:1150px;height:1000px;opacity:.5}
  .contours ellipse{fill:none;stroke:#7fa5c2;stroke-width:1.4;opacity:.55}
  nav{display:flex;justify-content:space-between;align-items:center;font-size:13px;letter-spacing:.16em;text-transform:uppercase;color:#93a8ba;position:relative;z-index:3}
  nav b{color:#eef2f4;letter-spacing:.04em;font-size:17px;display:flex;gap:11px;align-items:center}
  nav b i{width:22px;height:22px;border-radius:50%;border:2px solid #ff6b2c;display:block;position:relative}
  nav b i:after{content:"";position:absolute;inset:4px;border-radius:50%;background:#ff6b2c}
  .copy{position:relative;z-index:3;margin-top:138px;max-width:650px}
  .kick{font-size:12px;letter-spacing:.2em;text-transform:uppercase;color:#ff8a55;margin-bottom:22px}
  h1{font-family:Georgia,serif;font-weight:400;font-size:128px;line-height:.88;letter-spacing:-.045em}
  h1 em{font-style:italic;color:#ff8a55}
  .lead{font-size:20px;line-height:1.55;color:#aebfcd;margin-top:30px;max-width:540px}
  .chapters{position:absolute;left:62px;bottom:58px;display:flex;gap:12px;z-index:4}
  .chapters span{border:1px solid #ffffff30;border-radius:999px;padding:11px 17px;font-size:13px;color:#c6d3de}
  .chapters span.on{background:#ff6b2c;border-color:#ff6b2c;color:#160a05;font-weight:600}
  .map{position:absolute;right:40px;top:140px;width:720px;height:660px;z-index:2}
  .pin{position:absolute;z-index:4;background:#0e1b29;border:1px solid #ffffff26;border-radius:12px;padding:10px 14px;font-size:12px;color:#d3dee7;box-shadow:0 16px 30px #00000055}
  .pin b{color:#ff8a55;display:block;font-size:11px;letter-spacing:.14em;margin-bottom:3px}
  .p1{right:540px;top:310px}.p2{right:262px;top:238px}.p3{right:102px;top:458px}.p4{right:420px;top:610px}
</style></head><body>
  <svg class="contours" viewBox="0 0 1000 900">
    <g transform="rotate(-12 500 450)">
      <ellipse cx="520" cy="450" rx="120" ry="80"/><ellipse cx="520" cy="450" rx="180" ry="122"/><ellipse cx="520" cy="450" rx="244" ry="166"/><ellipse cx="520" cy="450" rx="316" ry="214"/><ellipse cx="520" cy="450" rx="392" ry="266"/><ellipse cx="520" cy="450" rx="470" ry="320"/><ellipse cx="520" cy="450" rx="552" ry="376"/><ellipse cx="520" cy="450" rx="640" ry="438"/><ellipse cx="520" cy="450" rx="738" ry="506"/>
    </g>
    <g transform="rotate(18 260 220)"><ellipse cx="260" cy="220" rx="70" ry="46"/><ellipse cx="260" cy="220" rx="120" ry="80"/><ellipse cx="260" cy="220" rx="176" ry="118"/><ellipse cx="260" cy="220" rx="240" ry="160"/><ellipse cx="260" cy="220" rx="312" ry="208"/></g>
  </svg>
  <nav><b><i></i>Veridian Labs / Field Notes</b><div>Chapters &nbsp;·&nbsp; Sources &nbsp;·&nbsp; Share</div></nav>
  <div class="copy">
    <div class="kick">An interactive long-read · 18 min</div>
    <h1>The Fraud <em>Atlas</em></h1>
    <p class="lead">Eight scam patterns, traced from the first message to the last transfer — and the small tells that give them away.</p>
  </div>
  <svg class="map" viewBox="0 0 720 660" fill="none">
    <path d="M70 470 C170 360 250 420 330 320 S470 190 604 250" stroke="#ff6b2c" stroke-width="3" stroke-dasharray="2 9" stroke-linecap="round"/>
    <path d="M110 560 C230 540 320 440 470 470 S600 410 672 380" stroke="#8fb3d1" stroke-width="2" stroke-dasharray="2 9" stroke-linecap="round" opacity=".7"/>
    <g fill="#ff6b2c"><circle cx="70" cy="470" r="8"/><circle cx="330" cy="320" r="9"/><circle cx="470" cy="190" r="7"/><circle cx="604" cy="250" r="9"/><circle cx="470" cy="470" r="6"/><circle cx="672" cy="380" r="6"/></g>
    <g fill="none" stroke="#ff6b2c" opacity=".4"><circle cx="330" cy="320" r="24"/><circle cx="330" cy="320" r="44"/><circle cx="604" cy="250" r="24"/><circle cx="604" cy="250" r="46"/><circle cx="470" cy="190" r="20"/></g>
  </svg>
  <div class="pin p1"><b>01 · The first message</b>Trust built in 48 hours</div>
  <div class="pin p2"><b>02 · The ask</b>Why urgency works</div>
  <div class="pin p3"><b>04 · The exit</b>Where the money actually goes</div>
  <div class="pin p4"><b>03 · The rehearsal</b>A fake app, pixel for pixel</div>
  <div class="chapters"><span class="on">01 First contact</span><span>02 The ask</span><span>03 The rehearsal</span><span>04 The exit</span></div>
</body></html>`;

/* ---------------------------------------------------------------- Signal 2024 */
covers["signal-2024"] = `<!doctype html><html><head><style>${base}
  body{background:
      radial-gradient(900px 620px at 78% 34%,#2c4f7a 0%,rgba(44,79,122,0) 66%),
      radial-gradient(760px 520px at 18% 80%,#e0602a 0%,rgba(224,96,42,0) 64%),#0a0d12;
    color:#f4f0e8;position:relative;overflow:hidden;padding:46px 62px}
  .grain{position:absolute;inset:0;opacity:.36;background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='220' height='220'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2'/%3E%3C/filter%3E%3Crect width='220' height='220' filter='url(%23n)' opacity='.55'/%3E%3C/svg%3E")}
  .beam{position:absolute;width:480px;height:1400px;background:linear-gradient(#ffffff00,#ffffff2e,#ffffff00);transform:rotate(28deg);left:860px;top:-280px;filter:blur(8px)}
  nav{display:flex;justify-content:space-between;align-items:center;font-size:13px;letter-spacing:.15em;text-transform:uppercase;color:#c5c8cf;position:relative;z-index:3}
  nav b{color:#fff;display:flex;align-items:center;gap:12px;font-size:19px;letter-spacing:.02em}
  nav b i{width:24px;height:24px;border-radius:50%;border:2px solid #ff7a3d;display:block;position:relative}
  nav b i:after{content:"";position:absolute;inset:5px;border-radius:50%;background:#ff7a3d}
  .content{position:absolute;left:62px;bottom:162px;z-index:3}
  .kick{font-size:13px;letter-spacing:.22em;text-transform:uppercase;color:#ff9a6a;margin-bottom:16px}
  h1{font-family:Impact,"Arial Narrow",sans-serif;font-weight:400;font-size:330px;line-height:.82;letter-spacing:.01em;text-transform:uppercase;background:linear-gradient(180deg,#fff 30%,#a9b6c7);-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 20px 40px #0008)}
  .tagline{font-family:Georgia,serif;font-size:32px;line-height:1.25;color:#e8e3d9;margin-top:16px;max-width:560px;letter-spacing:-.01em}
  .play{position:absolute;right:132px;top:280px;z-index:4;width:142px;height:142px;border-radius:50%;background:#ff7a3d;color:#150b06;display:flex;align-items:center;justify-content:center;font-size:46px;box-shadow:0 0 0 18px #ff7a3d26,0 0 0 40px #ff7a3d14}
  .footer{position:absolute;left:62px;right:62px;bottom:44px;display:flex;justify-content:space-between;border-top:1px solid #ffffff26;padding-top:18px;font-size:12px;letter-spacing:.14em;text-transform:uppercase;color:#aab0bb;z-index:3}
  .footer b{color:#f4f0e8;font-weight:500}
</style></head><body>
  <div class="beam"></div><div class="grain"></div>
  <nav><b><i></i>Signal 2024</b><div>Watch &nbsp;·&nbsp; Cast &nbsp;·&nbsp; Screening</div></nav>
  <div class="content"><div class="kick">A short film by Veridian Labs · 09:42</div><h1>Signal</h1><p class="tagline">What we keep, what we lose, and what still finds a way through.</p></div>
  <div class="play">▶</div>
  <div class="footer"><span><b>Play the film</b> — 09 min 42 sec</span><span>Director — A. Sen</span><span>Original score — Low Tide</span><span>2024</span></div>
</body></html>`;

const browser = await chromium.launch({ executablePath: CHROME, headless: true });
const page = await browser.newPage({ viewport: { width: 1600, height: 900 }, deviceScaleFactor: 1 });
for (const [name, html] of Object.entries(covers)) {
  await page.setContent(html, { waitUntil: "load" });
  await page.waitForTimeout(120);
  const file = path.join(OUT, `${name}.jpg`);
  await page.screenshot({ path: file, type: "jpeg", quality: 86 });
  console.log("wrote", path.relative(ROOT, file));
}
await browser.close();
