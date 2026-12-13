/* ============================================================
   Vocario share-card: turns a word into a Strava-style story card.
   Used by the website (index.html) and the Chrome
   extension (share.html). No libraries, no network calls.

   VocarioShare.open(data)            → full-screen popup (website)
   VocarioShare.mount(el, data)       → draws the same UI inside el (extension page)
   data = { word, pos, definition, username }   (username optional)
   ============================================================ */
(function(){
  "use strict";
  const W = 1080, H = 1920, CW = 900, PADX = 60;
  const PIXEL = '"Press Start 2P", ui-monospace, monospace';
  const VT = '"VT323", ui-monospace, monospace';
  const INTER = '"Inter", system-ui, -apple-system, "Segoe UI", sans-serif';
  const PLAYFAIR = '"Playfair Display", Georgia, "Times New Roman", serif';
  const LORA = '"Lora", Georgia, "Times New Roman", serif';
  const FREDOKA = '"Fredoka", system-ui, sans-serif';
  const NUNITO = '"Nunito", system-ui, sans-serif';
  const QUICKSAND = '"Quicksand", ui-rounded, system-ui, sans-serif';
  const JERSEY = '"Jersey 15", "Rubik", system-ui, sans-serif';
  const PIXEL_BODY = '"Pixelify Sans", "Rubik", system-ui, -apple-system, "Segoe UI", sans-serif';

  /** Per-theme card styling. Gamified/light is the original look. */
  const BASE = {
    blend:      { fHead:JERSEY, fBody:PIXEL_BODY, headW:"400", headI:"",      wMax:150, wMin:56, dSize:50, dMin:38, lh:1.34, pillSize:36, pillH:66, pillW:"600", brandSize:64, brandW:"400", userSize:36, bw:6, r:44, shadow:"hard", sh:18, barH:22, ui:{ head:PIXEL_BODY, body:PIXEL_BODY, headS:18, tabS:13, btnS:14, bw:2, r:14, hard:true } },
    gamified:   { fHead:PIXEL, fBody:VT,     headW:"400", headI:"",       wMax:76,  wMin:26, dSize:58, dMin:44, lh:1.10, pillSize:26, pillH:58, pillW:"400", brandSize:30, brandW:"400", userSize:46, bw:8, r:0,  shadow:"hard", sh:16, barH:28, ui:{ head:PIXEL, body:VT, headS:12, tabS:8, btnS:9, bw:3, r:0, hard:true } },
    minimal:    { fHead:INTER, fBody:INTER,  headW:"700", headI:"",       wMax:118, wMin:44, dSize:48, dMin:36, lh:1.32, pillSize:28, pillH:56, pillW:"600", brandSize:38, brandW:"700", userSize:36, bw:2, r:28, shadow:"soft", sh:0,  barH:8,  ui:{ head:INTER, body:INTER, headS:15, tabS:11, btnS:12, bw:1, r:8, hard:false } },
    elegant:    { fHead:PLAYFAIR, fBody:LORA, headW:"700", headI:"italic ", wMax:122, wMin:46, dSize:48, dMin:36, lh:1.34, pillSize:28, pillH:56, pillW:"500", brandSize:40, brandW:"700", userSize:36, bw:3, r:8,  shadow:"soft", sh:0,  barH:10, ui:{ head:PLAYFAIR, body:LORA, headS:16, tabS:11, btnS:12, bw:1, r:4, hard:false } },
    flamboyant: { fHead:FREDOKA, fBody:NUNITO, headW:"600", headI:"",     wMax:128, wMin:46, dSize:50, dMin:38, lh:1.28, pillSize:30, pillH:58, pillW:"600", brandSize:42, brandW:"600", userSize:38, bw:8, r:44, shadow:"hard", sh:16, barH:38, ui:{ head:FREDOKA, body:NUNITO, headS:16, tabS:12, btnS:13, bw:3, r:16, hard:true } },
    pastel:     { fHead:QUICKSAND, fBody:NUNITO, headW:"700", headI:"",   wMax:124, wMin:46, dSize:50, dMin:38, lh:1.30, pillSize:28, pillH:56, pillW:"600", brandSize:40, brandW:"700", userSize:38, bw:4, r:36, shadow:"soft", sh:0,  barH:20, ui:{ head:QUICKSAND, body:NUNITO, headS:16, tabS:11, btnS:12, bw:2, r:14, hard:false } }
  };
  const COLORS = {
    blend: {
      light: {"card":"#fffaf4","ink":"#29212b","ink2":"#685965","edge":"#41323c","bar":["#e8732a"],"pill":"#f4e8db","pillT":"#29212b","b1":"#29212b","b2":"#944010","bg":["#f2d4bc","#f3ede5"],"clouds":false,"word":"#944010","shCol":"rgba(20,12,24,.28)","ui":{"panel":"#fffaf4","btn":"#f4e8db","on":"#29212b","onT":"#f3ede5","pri":"#e8732a","priT":"#211208","ovl":"rgba(12,10,20,.72)"}},
      dark: {"card":"#221c2c","ink":"#fff1df","ink2":"#d0c5cf","edge":"#0a0912","bar":["#f08a3c"],"pill":"#2e2434","pillT":"#fff1df","b1":"#fff1df","b2":"#ffac69","bg":["#382526","#10101e"],"clouds":false,"word":"#ffac69","shCol":"rgba(20,12,24,.28)","ui":{"panel":"#221c2c","btn":"#2e2434","on":"#fff1df","onT":"#10101e","pri":"#f08a3c","priT":"#221309","ovl":"rgba(12,10,20,.72)"}} },
    gamified: {
      light:{ card:"#fffaf0", ink:"#0f1f3d", ink2:"#5c6c8c", edge:"#0f1f3d", bar:["#3fc1f0"], pill:"#7c5cf0", pillT:"#fff", b1:"#0f1f3d", b2:"#ff8c42", bg:["#9ad8f7","#3fc1f0"], clouds:true,  ui:{ panel:"#fffaf0", btn:"#fff", on:"#ffcf3f", pri:"#ff4d5e", priT:"#fff", ovl:"rgba(15,31,61,.6)" } },
      dark: { card:"#222b55", ink:"#eaf0ff", ink2:"#a3b2de", edge:"#04060f", bar:["#3fc1f0"], pill:"#8d6df6", pillT:"#fff", b1:"#eaf0ff", b2:"#ff9a55", bg:["#1f2958","#0b0f24"], clouds:false, ui:{ panel:"#1c2347", btn:"#262f5c", on:"#ffcf3f", pri:"#ff4d5e", priT:"#fff", ovl:"rgba(2,4,14,.75)" } } },
    minimal: {
      light:{ card:"#ffffff", ink:"#111113", ink2:"#6b6b74", edge:"#dcdce0", bar:["#2563eb"], pill:"#f0f0f2", pillT:"#52525b", b1:"#111113", b2:"#2563eb", bg:["#ffffff","#efeff1"], clouds:false, ui:{ panel:"#ffffff", btn:"#ffffff", on:"#e8efff", pri:"#2563eb", priT:"#fff", ovl:"rgba(0,0,0,.35)" } },
      dark: { card:"#141417", ink:"#f2f2f4", ink2:"#9a9aa5", edge:"#2e2e35", bar:["#3b82f6"], pill:"#222227", pillT:"#c4c4cc", b1:"#f2f2f4", b2:"#60a5fa", bg:["#0b0b0d","#111114"], clouds:false, ui:{ panel:"#111114", btn:"#18181c", on:"#1e2a4a", pri:"#3b82f6", priT:"#fff", ovl:"rgba(0,0,0,.65)" } } },
    elegant: {
      light:{ card:"#fffdf7", ink:"#2b2118", ink2:"#7a6a55", edge:"#c9b68a", bar:["#b38b2e","#e3cc8a","#b38b2e"], pill:"#7b2d3b", pillT:"#fff", b1:"#2b2118", b2:"#b38b2e", bg:["#f7f1e5","#e6d8b9"], clouds:false, ui:{ panel:"#fffdf7", btn:"#fffdf7", on:"#ecdcae", pri:"#7b2d3b", priT:"#fff", ovl:"rgba(43,33,24,.5)" } },
      dark: { card:"#282624", ink:"#f0e7d3", ink2:"#b5a98f", edge:"#4b4436", bar:["#c9a24a","#e6cf8c","#c9a24a"], pill:"#9d3c4d", pillT:"#fff", b1:"#f0e7d3", b2:"#d6b768", bg:["#1c1b1a","#121110"], clouds:false, ui:{ panel:"#242220", btn:"#2d2a27", on:"#d8b867", pri:"#9d3c4d", priT:"#fff", ovl:"rgba(0,0,0,.7)" } } },
    flamboyant: {
      light:{ card:"#ffffff", ink:"#2b0b52", ink2:"#7d4f9d", edge:"#2b0b52", bar:["#ff3d9a","#ff9f1c","#ffd23f"], pill:"#8a2be2", pillT:"#fff", b1:"#2b0b52", b2:"#ff3d9a", bg:["#ff9ad5","#c79bff","#ffd98a"], clouds:false, ui:{ panel:"#ffffff", btn:"#fff3fb", on:"#ffd23f", pri:"#ff3d9a", priT:"#fff", ovl:"rgba(43,11,82,.55)" } },
      dark: { card:"#321562", ink:"#fff0fb", ink2:"#d3b0f5", edge:"#0d0420", bar:["#ff3d9a","#ff9f1c","#ffd23f"], pill:"#9b47f0", pillT:"#fff", b1:"#fff0fb", b2:"#ff7ab8", bg:["#3a1470","#12062b"], clouds:false, ui:{ panel:"#2a1054", btn:"#37186b", on:"#ffd23f", pri:"#ff3d9a", priT:"#fff", ovl:"rgba(8,2,20,.75)" } } },
    pastel: {
      light:{ card:"#ffffff", ink:"#3b5068", ink2:"#7b91a9", edge:"#a6c6e0", bar:["#8ec9ea","#c5b7f3"], pill:"#8ec9ea", pillT:"#2b3c4f", b1:"#3b5068", b2:"#f2906a", bg:["#cfe8f8","#ffe0c6"], clouds:true,  ui:{ panel:"#ffffff", btn:"#f1f7ff", on:"#ffdcab", pri:"#f2906a", priT:"#fff", ovl:"rgba(59,80,104,.45)" } },
      dark: { card:"#2d384c", ink:"#e9f1fa", ink2:"#a8bccf", edge:"#56687f", bar:["#6fb8e0","#bdaef0"], pill:"#4b6a86", pillT:"#e9f1fa", b1:"#e9f1fa", b2:"#f09271", bg:["#2c374b","#1a2130"], clouds:false, ui:{ panel:"#2a3447", btn:"#323e54", on:"#f0c98c", pri:"#f09271", priT:"#2a2114", ovl:"rgba(14,19,28,.7)" } } }
  };
  const FONT_Q = {
    blend:      "family=Jersey+15&family=Rubik:wght@400;500;600;700",
    minimal:    "family=Inter:wght@400;500;600;700",
    elegant:    "family=Playfair+Display:ital,wght@0,500;0,700;1,500;1,700&family=Lora:wght@400;500;600",
    flamboyant: "family=Fredoka:wght@400;500;600&family=Nunito:wght@400;600;700;800",
    pastel:     "family=Quicksand:wght@500;600;700&family=Nunito:wght@400;600;700"
  };
  function palette(look){
    const t = look && BASE[look.theme] ? look.theme : "blend";
    const m = look && look.mode === "light" ? "light" : "dark";
    const P = Object.assign({ theme:t, mode:m }, BASE[t], COLORS[t][m]);
    P.ui = Object.assign({}, BASE[t].ui, COLORS[t][m].ui);   // both halves carry ui settings: keep fonts and sizes as well as colours
    return P;
  }

  /* ---------- drawing ---------- */
  function wrap(ctx, text, maxW){
    const words = String(text || "").replace(/\s+/g, " ").trim().split(" ");
    const lines = []; let line = "";
    for(const w of words){
      const t = line ? line + " " + w : w;
      if(ctx.measureText(t).width <= maxW || !line) line = t;
      else { lines.push(line); line = w; }
    }
    if(line) lines.push(line);
    return lines;
  }
  function ellipsize(ctx, line, maxW){
    while(line.length > 1 && ctx.measureText(line + "…").width > maxW) line = line.slice(0, -1);
    return line.replace(/[\s.,;:]+$/, "") + "…";
  }
  function rr(ctx, x, y, w, h, r){
    r = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    if(r <= 0){ ctx.rect(x, y, w, h); return; }
    ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
  }
  function fontHead(P, px){ return `${P.headI}${P.headW} ${px}px ${P.fHead}`; }
  function fontBody(P, px){ return `${px}px ${P.fBody}`; }

  /** Works out all the text positions for the card; returns what's needed to paint it. */
  function layout(ctx, d, P){
    const textW = CW - PADX * 2;
    const word = String(d.word || "").trim();
    let ws = P.wMax;
    ctx.font = fontHead(P, ws);
    while(ws > P.wMin && ctx.measureText(word).width > textW){ ws -= 2; ctx.font = fontHead(P, ws); }
    let ds = P.dSize, lines;
    for(;;){
      ctx.font = fontBody(P, ds);
      lines = wrap(ctx, d.definition, textW);
      if(lines.length <= 6 || ds <= P.dMin) break;
      ds -= 4;
    }
    const MAXL = 7;
    if(lines.length > MAXL){
      lines = lines.slice(0, MAXL);
      lines[MAXL - 1] = ellipsize(ctx, lines[MAXL - 1], textW);
    }
    const lineH = Math.round(ds * P.lh);
    const hasPos = !!(d.pos && String(d.pos).trim());
    const y = {};
    const top = P.barH + 52;
    y.pos = top;
    y.word = y.pos + (hasPos ? P.pillH + 52 : 16) + ws * (P.theme === "gamified" ? 1 : .82);
    y.def = y.word + 64 + ds * (P.theme === "gamified" ? .8 : .7);
    y.rule = y.def + (lines.length - 1) * lineH + 52;
    y.foot = y.rule + 40 + P.brandSize * (P.theme === "gamified" ? 1.1 : P.theme === "blend" ? 1.45 : .8);
    const cardH = Math.ceil(y.foot + 56);
    return { word, ws, ds, lines, lineH, hasPos, y, cardH, textW };
  }

  function paintCard(ctx, ox, oy, d, L, P){
    const { y } = L;
    const R = P.r;
    ctx.save();
    // shadow
    if(P.shadow === "hard"){
      ctx.fillStyle = P.shCol || P.edge; rr(ctx, ox + P.sh, oy + P.sh, CW, L.cardH, R); ctx.fill();
    } else {
      ctx.shadowColor = P.mode === "dark" ? "rgba(0,0,0,.55)" : "rgba(40,30,10,.22)";
      ctx.shadowBlur = 40; ctx.shadowOffsetY = 14;
    }
    ctx.fillStyle = P.card; rr(ctx, ox, oy, CW, L.cardH, R); ctx.fill();
    ctx.restore();
    ctx.save();
    rr(ctx, ox, oy, CW, L.cardH, R); ctx.clip();
    // top accent bar
    if(P.bar.length === 1) ctx.fillStyle = P.bar[0];
    else { const g = ctx.createLinearGradient(ox, 0, ox + CW, 0); P.bar.forEach((c, i) => g.addColorStop(i / (P.bar.length - 1), c)); ctx.fillStyle = g; }
    ctx.fillRect(ox, oy, CW, P.barH);
    if(P.theme === "gamified"){ ctx.fillStyle = P.edge; ctx.fillRect(ox, oy + P.barH, CW, 6); }
    ctx.restore();
    // outline
    ctx.lineWidth = P.bw; ctx.strokeStyle = P.edge;
    rr(ctx, ox + P.bw / 2, oy + P.bw / 2, CW - P.bw, L.cardH - P.bw, Math.max(0, R - P.bw / 2)); ctx.stroke();

    ctx.textBaseline = "alphabetic"; ctx.textAlign = "left";
    const tx = ox + PADX;
    if(L.hasPos){
      const pos = P.theme === "gamified" || P.theme === "minimal" ? String(d.pos).toUpperCase() : String(d.pos);
      ctx.font = `${P.pillW} ${P.pillSize}px ${P.fHead}`;
      const pw = ctx.measureText(pos).width + 36;
      ctx.fillStyle = P.pill; rr(ctx, tx, oy + y.pos, pw, P.pillH, P.theme === "gamified" ? 0 : P.pillH / 2); ctx.fill();
      ctx.fillStyle = P.pillT; ctx.fillText(pos, tx + 18, oy + y.pos + P.pillH * (P.theme === "gamified" ? .69 : .68));
    }
    ctx.fillStyle = P.word || P.ink; ctx.font = fontHead(P, L.ws);
    ctx.fillText(L.word, tx, oy + y.word);

    ctx.fillStyle = P.ink; ctx.font = fontBody(P, L.ds);
    L.lines.forEach((ln, i) => ctx.fillText(ln, tx, oy + y.def + i * L.lineH));

    // rule
    ctx.fillStyle = P.ink2;
    if(P.theme === "gamified"){ for(let x = tx; x < tx + L.textW; x += 24) ctx.fillRect(x, oy + y.rule, 12, 4); }
    else if(P.theme === "blend"){ ctx.globalAlpha = .25; ctx.fillRect(tx, oy + y.rule, L.textW, 3); ctx.globalAlpha = 1; }
    else { ctx.globalAlpha = .35; ctx.fillRect(tx, oy + y.rule, L.textW, 2); ctx.globalAlpha = 1; }

    // footer: wordmark left, username right
    ctx.font = `${P.brandW} ${P.brandSize}px ${P.fHead}`;
    if(P.theme === "blend"){
      const base = oy + y.foot;
      ctx.fillStyle = P.b1; ctx.fillText("Voc", tx, base);
      ctx.fillStyle = P.b2; ctx.fillText("ario", tx + ctx.measureText("Voc").width, base);
      if(d.username){
        ctx.font = fontBody(P, P.userSize); ctx.fillStyle = P.ink2; ctx.textAlign = "right";
        ctx.fillText("@" + d.username, ox + CW - PADX, base - 4);
        ctx.textAlign = "left";
      }
      return;
    }
    const lg = Math.round(P.brandSize * 1.9);
    if(MASCOT.complete && MASCOT.naturalWidth){
      ctx.imageSmoothingEnabled = true;
      ctx.drawImage(MASCOT, tx, oy + y.foot - lg * .8, lg, lg);
    }
    const wx = tx + lg + 12;
    ctx.fillStyle = P.b1; ctx.fillText("Voc", wx, oy + y.foot);
    const vw = ctx.measureText("Voc").width;
    ctx.fillStyle = P.b2; ctx.fillText("ario", wx + vw, oy + y.foot);
    if(d.username){
      ctx.font = fontBody(P, P.userSize); ctx.fillStyle = P.ink2; ctx.textAlign = "right";
      ctx.fillText("@" + d.username, ox + CW - PADX, oy + y.foot + 2);
      ctx.textAlign = "left";
    }
  }

  const MASCOT = new Image();
  const MASCOT_READY = new Promise(r => { MASCOT.onload = MASCOT.onerror = () => r(); MASCOT.src = "data:image/png;base64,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"; });

  function coverFit(ctx, img, w, h){
    const iw = img.naturalWidth || img.width, ih = img.naturalHeight || img.height;
    const s = Math.max(w / iw, h / ih);
    const dw = iw * s, dh = ih * s;
    ctx.drawImage(img, (w - dw) / 2, (h - dh) / 2, dw, dh);
  }

  /** opts.mode: "photo" (1080×1920 story) or "sticker" (card only, see-through background); opts.look = {theme, mode}. */
  function render(canvas, d, opts){
    opts = opts || {};
    const P = palette(opts.look);
    const ctx = canvas.getContext("2d");
    const m = document.createElement("canvas").getContext("2d");
    const L = layout(m, d, P);
    if(opts.mode === "sticker"){
      const padL = 24 + (P.shadow === "soft" ? 30 : 0), padR = padL + (P.shadow === "hard" ? P.sh : 0);
      const padT = 24 + (P.shadow === "soft" ? 20 : 0), padB = padT + (P.shadow === "hard" ? P.sh : 0) + (P.shadow === "soft" ? 30 : 0);
      canvas.width = CW + padL + padR; canvas.height = L.cardH + padT + padB;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      paintCard(ctx, padL, padT, d, L, P);
      return;
    }
    canvas.width = W; canvas.height = H;
    if(opts.image){
      coverFit(ctx, opts.image, W, H);
      const g = ctx.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, "rgba(0,0,0,.18)"); g.addColorStop(.5, "rgba(0,0,0,.10)"); g.addColorStop(1, "rgba(0,0,0,.38)");
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    } else {
      const g = ctx.createLinearGradient(0, 0, 0, H);
      P.bg.forEach((c, i) => g.addColorStop(i / (P.bg.length - 1), c));
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      if(P.theme === "blend"){
        ctx.save(); ctx.fillStyle = P.b2; ctx.globalAlpha = .34;
        for(let i = 1; i <= 100; i++){
          ctx.beginPath(); ctx.arc((i * 719) % W, (i * i * 137) % H, 1 + i % 3, 0, Math.PI * 2); ctx.fill();
        }
        ctx.restore();
      }
      if(P.clouds){
        ctx.fillStyle = "rgba(255,255,255,.18)";
        [[120,300,300,60],[640,180,260,50],[260,1560,340,60],[700,1700,240,50]].forEach(r => ctx.fillRect(r[0], r[1], r[2], r[3]));
      }
      if(P.theme === "flamboyant"){           // loud confetti blobs
        const dots = [[140,260,90,"#ffd23f"],[930,420,60,"#3dd5f3"],[100,1500,70,"#ff3d9a"],[960,1640,100,"#ffd23f"],[820,160,40,"#fff"],[200,1720,36,"#2de2a6"]];
        dots.forEach(([x,y,r,c]) => { ctx.globalAlpha = .55; ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); });
        ctx.globalAlpha = 1;
      }
    }
    const defXf = { x: .5, y: (Math.round((H - L.cardH) / 2) + 90 + L.cardH / 2) / H, s: 1, r: 0 };
    const xf = opts.xf || defXf;
    ctx.save();
    ctx.translate(xf.x * W, xf.y * H); ctx.rotate(xf.r); ctx.scale(xf.s, xf.s);
    paintCard(ctx, -CW / 2 - (P.shadow === "hard" ? P.sh / 2 : 0), -L.cardH / 2, d, L, P);
    ctx.restore();
    return { defXf, cardH: L.cardH };
  }

  async function loadFonts(theme){
    try{
      const q = theme === "blend" ? null : FONT_Q[theme];
      if(q && !document.getElementById("lookfont-" + theme)){
        const l = document.createElement("link"); l.id = "lookfont-" + theme; l.rel = "stylesheet";
        l.href = "https://fonts.googleapis.com/css2?" + q + "&display=swap"; document.head.appendChild(l);
      }
      if(document.fonts && document.fonts.load){
        const P = BASE[theme] || BASE.gamified;
        const fams = [P.fHead, P.fBody];
        await Promise.race([
          Promise.all(fams.flatMap(f => [document.fonts.load(`700 40px ${f}`), document.fonts.load(`italic 700 40px ${f}`), document.fonts.load(`400 40px ${f}`)])),
          new Promise(r => setTimeout(r, 3000))
        ]);
      }
    }catch(e){}
  }

  /* ---------- UI ---------- */
  const CSS = `
  .vsh-wrap{font-family:var(--vsh-body);color:var(--vsh-ink);}
  .vsh-box{background:var(--vsh-panel);border:var(--vsh-bw) solid var(--vsh-edge);border-radius:var(--vsh-r);box-shadow:var(--vsh-sh);padding:16px;max-width:420px;width:100%;margin:0 auto}
  .vsh-box h3{font-family:var(--vsh-head);font-size:var(--vsh-hs);margin:0 0 10px;color:var(--vsh-ink);font-weight:600}
  .vsh-tabs{display:flex;gap:6px;margin-bottom:10px}
  .vsh-tab{flex:1;font-weight:600;font-family:var(--vsh-head);font-size:var(--vsh-ts);padding:9px 4px;border:var(--vsh-bw) solid var(--vsh-edge);border-radius:calc(var(--vsh-r) * .6);background:var(--vsh-btn);color:var(--vsh-ink);cursor:pointer}
  .vsh-tab.on{background:var(--vsh-on);color:var(--vsh-onT)}
  .vsh-prev{display:flex;justify-content:center;background:#e4eefa;border:var(--vsh-bw) solid var(--vsh-edge);border-radius:calc(var(--vsh-r) * .6);padding:8px;margin-bottom:10px;
    background-image:linear-gradient(45deg,#d5e2f3 25%,transparent 25%,transparent 75%,#d5e2f3 75%),linear-gradient(45deg,#d5e2f3 25%,transparent 25%,transparent 75%,#d5e2f3 75%);
    background-size:16px 16px;background-position:0 0,8px 8px}
  .vsh-prev canvas{max-width:100%;max-height:52vh;width:auto;height:auto;display:block}
  .vsh-prev canvas.mv{touch-action:none;cursor:grab}
  .vsh-prev canvas.mv:active{cursor:grabbing}
  .vsh-adj{align-items:center}
  .vsh-adj label{flex:1;min-width:110px;display:flex;align-items:center;gap:6px;font-family:var(--vsh-head);font-size:var(--vsh-ts);color:var(--vsh-ink)}
  .vsh-adj input[type=range]{flex:1;min-width:0}
  .vsh-row{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:8px}
  .vsh-btn{flex:1;min-width:120px;font-weight:600;font-family:var(--vsh-head);font-size:var(--vsh-bs);padding:11px 8px;border:var(--vsh-bw) solid var(--vsh-edge);border-radius:calc(var(--vsh-r) * .6);background:var(--vsh-btn);color:var(--vsh-ink);cursor:pointer;box-shadow:var(--vsh-shsm)}
  .vsh-btn.pri{background:var(--vsh-pri);color:var(--vsh-priT)}
  .vsh-btn:active{transform:translate(2px,2px);box-shadow:none}
  .vsh-note{font-size:15px;color:var(--vsh-ink2);margin:2px 0 0;line-height:1.3}
  .vsh-ov{position:fixed;inset:0;background:rgba(15,31,61,.6);z-index:10000;display:flex;align-items:center;justify-content:center;padding:12px;overflow:auto}
  `;
  function applyUi(el, P){
    const u = P.ui, c = P.ui;
    const set = (k, v) => el.style.setProperty(k, v);
    set("--vsh-panel", P.ui.panel); set("--vsh-ink", P.ink); set("--vsh-ink2", P.ink2); set("--vsh-edge", P.edge);
    set("--vsh-btn", P.ui.btn); set("--vsh-on", P.ui.on); set("--vsh-onT", P.ui.onT ? P.ui.onT : P.theme === "gamified" || P.theme === "flamboyant" || P.theme === "elegant" && P.mode === "dark" ? "#16233f" : P.ink);
    set("--vsh-pri", P.ui.pri); set("--vsh-priT", P.ui.priT);
    set("--vsh-head", P.ui.head); set("--vsh-body", P.ui.body);
    set("--vsh-hs", P.ui.headS + "px"); set("--vsh-ts", P.ui.tabS + "px"); set("--vsh-bs", P.ui.btnS + "px");
    set("--vsh-bw", P.ui.bw + "px"); set("--vsh-r", P.ui.r + "px");
    set("--vsh-sh", P.ui.hard ? `5px 5px 0 ${P.edge}` : "0 12px 32px rgba(0,0,0,.18)");
    set("--vsh-shsm", P.ui.hard ? `3px 3px 0 ${P.edge}` : "none");
  }
  function injectCss(){
    if(document.getElementById("vsh-css")) return;
    const s = document.createElement("style"); s.id = "vsh-css"; s.textContent = CSS; document.head.appendChild(s);
  }
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

  async function mount(el, data, hooks){
    injectCss();
    data = Object.assign({ word:"", pos:"", definition:"", username:"", look:null }, data || {});
    let mode = "photo", image = null, objUrl = null;
    const P = palette(data.look);
    el.classList.add("vsh-wrap"); applyUi(el, P);
    el.innerHTML = `
      <div class="vsh-box">
        <h3>Share “${esc(data.word)}”</h3>
        <div class="vsh-tabs">
          <button class="vsh-tab on" data-m="photo">On a photo</button>
          <button class="vsh-tab" data-m="sticker">Sticker only</button>
        </div>
        <div class="vsh-prev"><canvas class="vsh-canvas"></canvas></div>
        <div class="vsh-row vsh-photoonly vsh-adj">
          <label>Size <input type="range" class="vsh-size" min="25" max="140" value="100"></label>
          <label>Rotate <input type="range" class="vsh-rot" min="-180" max="180" value="0"></label>
          <button class="vsh-btn" data-a="reset" style="flex:0 0 auto;min-width:0">Reset</button>
        </div>
        <div class="vsh-row vsh-photoonly">
          <button class="vsh-btn" data-a="photo">Choose a photo</button>
          <input type="file" accept="image/*" class="vsh-file" hidden>
        </div>
        <div class="vsh-row">
          <button class="vsh-btn pri" data-a="share">Share</button>
          <button class="vsh-btn" data-a="save">Download</button>
          ${hooks && hooks.onClose ? `<button class="vsh-btn" data-a="close">Close</button>` : ""}
        </div>
        <p class="vsh-note vsh-hint"></p>
      </div>`;
    const canvas = el.querySelector(".vsh-canvas"), file = el.querySelector(".vsh-file"), hint = el.querySelector(".vsh-hint");
    const setHint = () => hint.textContent = mode === "sticker"
      ? "Download the sticker, then in Instagram Stories tap the sticker icon, then the photo icon, to add it on top of any photo or video."
      : "Drag the card to move it. Pinch with two fingers (or use the sliders) to resize and rotate. Pick a photo, then tap Share and choose Instagram.";
    await Promise.all([loadFonts(P.theme), MASCOT_READY]);
    let xf = null, defXf = null;
    const sizeEl = el.querySelector(".vsh-size"), rotEl = el.querySelector(".vsh-rot");
    const syncSliders = () => { if(xf){ sizeEl.value = Math.round(xf.s * 100); rotEl.value = Math.round(xf.r * 180 / Math.PI); } };
    const draw = () => {
      el.querySelectorAll(".vsh-photoonly").forEach(n => n.style.display = mode === "photo" ? "" : "none");
      canvas.classList.toggle("mv", mode === "photo");
      const info = render(canvas, data, { mode, image, look: data.look, xf: mode === "photo" ? xf : null });
      if(info && !defXf){ defXf = info.defXf; xf = Object.assign({}, defXf); }
      setHint();
    };
    let raf = 0;
    const redraw = () => { if(raf) return; raf = requestAnimationFrame(() => { raf = 0; draw(); }); };
    draw();

    // ---- move / resize / rotate the card on the story ----
    const ptrs = new Map(); let g = null;
    const toCanvas = e => { const r = canvas.getBoundingClientRect(); return { x: (e.clientX - r.left) * canvas.width / r.width, y: (e.clientY - r.top) * canvas.height / r.height }; };
    const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
    const startGesture = () => {
      const pts = [...ptrs.values()];
      if(pts.length === 1) g = { k: "drag", px: pts[0].x, py: pts[0].y, x: xf.x, y: xf.y };
      else if(pts.length >= 2){
        const [a, b] = pts; g = { k: "pinch", d: Math.hypot(b.x - a.x, b.y - a.y) || 1, a: Math.atan2(b.y - a.y, b.x - a.x), s: xf.s, r: xf.r };
      } else g = null;
    };
    canvas.addEventListener("pointerdown", e => {
      if(mode !== "photo" || !xf) return;
      canvas.setPointerCapture(e.pointerId); ptrs.set(e.pointerId, toCanvas(e)); startGesture(); e.preventDefault();
    });
    canvas.addEventListener("pointermove", e => {
      if(!ptrs.has(e.pointerId) || !g) return;
      ptrs.set(e.pointerId, toCanvas(e));
      const pts = [...ptrs.values()];
      if(g.k === "drag" && pts.length === 1){
        xf.x = clamp(g.x + (pts[0].x - g.px) / W, -.2, 1.2); xf.y = clamp(g.y + (pts[0].y - g.py) / H, -.2, 1.2);
      } else if(g.k === "pinch" && pts.length >= 2){
        const [a, b] = pts;
        xf.s = clamp(g.s * Math.hypot(b.x - a.x, b.y - a.y) / g.d, .25, 1.4);
        xf.r = g.r + (Math.atan2(b.y - a.y, b.x - a.x) - g.a);
      }
      syncSliders(); redraw();
    });
    const endPtr = e => { ptrs.delete(e.pointerId); startGesture(); };
    canvas.addEventListener("pointerup", endPtr); canvas.addEventListener("pointercancel", endPtr);
    canvas.addEventListener("wheel", e => {
      if(mode !== "photo" || !xf) return; e.preventDefault();
      if(e.shiftKey) xf.r += e.deltaY * .002; else xf.s = clamp(xf.s * (e.deltaY < 0 ? 1.05 : .95), .25, 1.4);
      syncSliders(); redraw();
    }, { passive: false });
    sizeEl.addEventListener("input", () => { if(xf){ xf.s = sizeEl.value / 100; redraw(); } });
    rotEl.addEventListener("input", () => { if(xf){ xf.r = rotEl.value * Math.PI / 180; redraw(); } });

    function toBlob(){ return new Promise(r => canvas.toBlob(r, "image/png")); }
    const fname = () => `vocario-${String(data.word).toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${mode === "sticker" ? "sticker" : "story"}.png`;

    el.addEventListener("click", async e => {
      const t = e.target.closest("[data-m],[data-a]"); if(!t) return;
      if(t.dataset.m){
        mode = t.dataset.m;
        el.querySelectorAll(".vsh-tab").forEach(b => b.classList.toggle("on", b === t));
        return draw();
      }
      const a = t.dataset.a;
      if(a === "photo") return file.click();
      if(a === "reset"){ if(defXf){ xf = Object.assign({}, defXf); syncSliders(); draw(); } return; }
      if(a === "close" && hooks && hooks.onClose) return hooks.onClose();
      const blob = await toBlob(); if(!blob) return;
      const f = new File([blob], fname(), { type: "image/png" });
      if(a === "share"){
        try{
          if(navigator.canShare && navigator.canShare({ files: [f] })){
            await navigator.share({ files: [f], title: `${data.word} · Vocario`, text: `Learning “${data.word}” on Vocario` });
            return;
          }
        }catch(err){ if(err && err.name === "AbortError") return; }
        hint.textContent = "Sharing isn't available on this device, so the image was downloaded. Open Instagram and add it from your gallery.";
      }
      const u = URL.createObjectURL(blob), link = document.createElement("a");
      link.href = u; link.download = fname(); document.body.appendChild(link); link.click(); link.remove();
      setTimeout(() => URL.revokeObjectURL(u), 2000);
    });
    file.addEventListener("change", () => {
      const f = file.files && file.files[0]; if(!f) return;
      if(objUrl) URL.revokeObjectURL(objUrl);
      objUrl = URL.createObjectURL(f);
      const img = new Image();
      img.onload = () => { image = img; draw(); };
      img.onerror = () => { hint.textContent = "Couldn't read that image. Try another one."; };
      img.src = objUrl;
      file.value = "";
    });
    return { redraw: draw, canvas };
  }

  function open(data){
    injectCss();
    document.querySelectorAll(".vsh-ov").forEach(n => n.remove());   // never stack two windows
    const ov = document.createElement("div"); ov.className = "vsh-ov";
    ov.style.background = palette(data && data.look).ui.ovl;
    const host = document.createElement("div"); host.style.cssText = "width:100%;max-width:420px";
    ov.appendChild(host); document.body.appendChild(ov);
    const close = () => ov.remove();
    ov.addEventListener("mousedown", e => { if(e.target === ov) close(); });
    document.addEventListener("keydown", function k(e){ if(e.key === "Escape"){ close(); document.removeEventListener("keydown", k); } });
    return mount(host, data, { onClose: close });
  }

  window.VocarioShare = { open, mount, render, layout, palette };
})();
