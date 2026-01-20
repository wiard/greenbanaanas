function clamp01(x) {
  x = Number(x);
  if (Number.isNaN(x)) return 0;
  return Math.max(0, Math.min(1, x));
}

export function initUI() {
  const ui = document.getElementById("ui");

  const heads = { performance: 0.25, efficiency: 0.25, innovation: 0.25, heritage: 0.25 };
  let initializedFromServer = false;

  function sendHeads() {
    if (window.socket && window.socket.readyState === 1) {
      window.socket.send(JSON.stringify({ type: "SET_HEADS", heads }));
    }
  }

  function sliderRow(label, key, value) {
    return `
      <div style="display:flex; align-items:center; gap:10px; margin:8px 0;">
        <div style="width:120px;">${label}</div>
        <input id="head_${key}" type="range" min="0" max="1" step="0.01" value="${value}" style="flex:1;">
        <div style="width:52px; text-align:right; color:#666; font-size:12px;">${value.toFixed(2)}</div>
      </div>
    `;
  }

  function ensureCanvas() {
    let c = document.getElementById("heatmap");
    if (!c) {
      c = document.createElement("canvas");
      c.id = "heatmap";
      c.width = 520;
      c.height = 210;
      c.style.width = "100%";
      c.style.border = "1px solid #eee";
      c.style.borderRadius = "12px";
      c.style.display = "block";
      c.style.marginTop = "8px";
    }
    return c;
  }

  function drawRoundedRect(ctx, x, y, w, h, r) {
    const rr = Math.min(r, w/2, h/2);
    ctx.beginPath();
    ctx.moveTo(x+rr, y);
    ctx.arcTo(x+w, y, x+w, y+h, rr);
    ctx.arcTo(x+w, y+h, x, y+h, rr);
    ctx.arcTo(x, y+h, x, y, rr);
    ctx.arcTo(x, y, x+w, y, rr);
    ctx.closePath();
  }

  function colorFor(v) {
    // v 0..1 -> mooie gradient (cool->warm)
    // hue 210 (blue) -> 20 (orange)
    const hue = 210 - (190 * v);
    const sat = 85;
    const light = 92 - (45 * v);
    return `hsl(${hue}, ${sat}%, ${light}%)`;
  }

  function drawHeatmap(canvas, headKeys, entityIds, matrix, entitiesMeta) {
    const ctx = canvas.getContext("2d");
    const W = canvas.width;
    const H = canvas.height;

    ctx.clearRect(0, 0, W, H);

    // layout
    const pad = 12;
    const top = 30;
    const left = 120;
    const cellW = Math.floor((W - left - pad) / entityIds.length);
    const cellH = 34;

    // title
    ctx.fillStyle = "#111";
    ctx.font = "bold 14px system-ui";
    ctx.fillText("HEATMAP  (heads × entities)", pad, 18);

    // column labels
    ctx.font = "12px system-ui";
    ctx.fillStyle = "#444";
    entityIds.forEach((eid, j) => {
      const label = entitiesMeta?.find(e => e.id === eid)?.label ?? eid;
      const x = left + j * cellW + 6;
      ctx.fillText(label, x, top - 8);
    });

    // rows
    headKeys.forEach((hk, i) => {
      const y = top + i * cellH;

      // row label
      ctx.font = "12px system-ui";
      ctx.fillStyle = "#222";
      ctx.fillText(hk, pad, y + 22);

      // cells
      entityIds.forEach((eid, j) => {
        const v = matrix[i][j]; // 0..1
        const x = left + j * cellW;
        const yy = y;

        // background cell
        ctx.fillStyle = colorFor(v);
        drawRoundedRect(ctx, x + 2, yy + 4, cellW - 6, cellH - 8, 10);
        ctx.fill();

        // value
        ctx.fillStyle = v > 0.6 ? "rgba(0,0,0,0.85)" : "rgba(0,0,0,0.65)";
        ctx.font = "bold 12px system-ui";
        ctx.fillText(v.toFixed(2), x + 10, yy + 24);
      });
    });

    // subtle grid border
    ctx.strokeStyle = "rgba(0,0,0,0.06)";
    ctx.lineWidth = 1;
    drawRoundedRect(ctx, left - 8, top + 2, (cellW * entityIds.length) + 8, (cellH * headKeys.length) + 2, 14);
    ctx.stroke();
  }

  function render() {
    const s = window.latestState;

    if (!s) {
      ui.innerHTML = `<div><b>Waiting for server…</b><div style="color:#666;font-size:12px;">No STATE received yet.</div></div>`;
      return;
    }

    if (!initializedFromServer && s.heads) {
      heads.performance = clamp01(s.heads.performance ?? heads.performance);
      heads.efficiency  = clamp01(s.heads.efficiency  ?? heads.efficiency);
      heads.innovation  = clamp01(s.heads.innovation  ?? heads.innovation);
      heads.heritage    = clamp01(s.heads.heritage    ?? heads.heritage);
      initializedFromServer = true;
    }

    const wallet = s.wallet || [];
    const attTop = s.attention?.slice(0, 3) || [];

    ui.innerHTML = `
      <div style="color:#666;font-size:12px;">last tick: <b>${s.tick ?? "-"}</b></div>

      <h3 style="margin:10px 0 10px 0;">HEADS (stuur attention)</h3>
      ${sliderRow("Performance", "performance", heads.performance)}
      ${sliderRow("Efficiency",  "efficiency",  heads.efficiency)}
      ${sliderRow("Innovation",  "innovation",  heads.innovation)}
      ${sliderRow("Heritage",    "heritage",    heads.heritage)}
      <div style="margin:8px 0 0 0; color:#666; font-size:12px;">
        Pro tip: schuif één head naar 1.00 en kijk hoe de heatmap “kantelt”.
      </div>

      <div id="heatmap_mount"></div>

      <h3 style="margin:14px 0 8px 0;">TOP ATTENTION (global)</h3>
      ${attTop.map(a => `
        <div style="display:flex; justify-content:space-between; padding:4px 0; border-bottom:1px dashed #eee;">
          <div>${a.target}</div>
          <div>${Number(a.weight).toFixed(2)}</div>
        </div>
      `).join("")}

      <h3 style="margin:14px 0 8px 0;">WALLET</h3>
      <div style="color:#666;font-size:12px;">${wallet.length} token(s)</div>
      ${wallet.slice(-4).reverse().map(t => `
        <div style="padding:6px 8px; margin:6px 0; border:1px solid #eee; border-radius:10px;">
          <div><b>🪙 ${t.type}</b> → ${t.data?.target ?? "?"}</div>
          <div style="color:#666;font-size:12px;">
            ${new Date(t.ts).toLocaleTimeString()} • fp: ${t.fp}
          </div>
        </div>
      `).join("")}
    `;

    // mount + draw heatmap
    const mount = document.getElementById("heatmap_mount");
    const canvas = ensureCanvas();
    mount.appendChild(canvas);

    const hm = s.attentionMatrix;
    if (hm?.headKeys && hm?.entityIds && hm?.matrix) {
      drawHeatmap(canvas, hm.headKeys, hm.entityIds, hm.matrix, s.entities);
    }

    // bind sliders
    ["performance","efficiency","innovation","heritage"].forEach((k) => {
      const el = document.getElementById(`head_${k}`);
      if (!el) return;
      el.oninput = () => {
        heads[k] = clamp01(el.value);
        sendHeads();
        render();
      };
    });
  }

  setInterval(render, 250);
}
