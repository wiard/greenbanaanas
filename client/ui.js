import { drawOntologyGraph, getConceptCount } from './ontology-viz.js';
import { renderInferenceChain } from './inference-display.js';
import { renderConceptActivity } from './concept-meter.js';

function clamp01(x) {
  x = Number(x);
  if (Number.isNaN(x)) return 0;
  return Math.max(0, Math.min(1, x));
}

export function initUI() {
  const ui = document.getElementById("ui");

  const heads = { performance: 0.25, efficiency: 0.25, innovation: 0.25, heritage: 0.25 };
  let currentDriver = "engineer";
  let availableDrivers = [];
  let initializedFromServer = false;
  let showOntology = false; // Toggle for ontology panel

  function sendHeads() {
    if (window.socket && window.socket.readyState === 1) {
      window.socket.send(JSON.stringify({ type: "SET_HEADS", heads }));
    }
  }

  function sendDriver(driverId) {
    if (window.socket && window.socket.readyState === 1) {
      window.socket.send(JSON.stringify({ type: "SET_DRIVER", driver: driverId }));
      currentDriver = driverId;
      render();
    }
  }

  function sliderRow(label, key, value) {
    return `
      <div style="display:flex; align-items:center; gap:8px; margin:8px 0; flex-wrap:wrap;">
        <div style="min-width:80px; flex-shrink:0;">${label}</div>
        <input id="head_${key}" type="range" min="0" max="1" step="0.01" value="${value}" style="flex:1; min-width:100px;">
        <div style="min-width:40px; text-align:right; color:#666; font-size:12px;">${value.toFixed(2)}</div>
      </div>
    `;
  }

  function ensureCanvas() {
    let c = document.getElementById("heatmap");
    if (!c) {
      c = document.createElement("canvas");
      c.id = "heatmap";
      c.style.width = "100%";
      c.style.height = "auto";
      c.style.border = "1px solid #eee";
      c.style.borderRadius = "12px";
      c.style.display = "block";
      c.style.marginTop = "8px";
    }
    // Set canvas resolution based on container width
    const container = document.getElementById("heatmap_mount") || document.getElementById("ui");
    const width = Math.min(container?.clientWidth || 520, 520);
    const scale = width / 520;
    c.width = width;
    c.height = Math.round(210 * scale);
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
    const hue = 210 - (190 * v);
    const sat = 85;
    const light = 92 - (45 * v);
    return `hsl(${hue}, ${sat}%, ${light}%)`;
  }

  function drawHeatmap(canvas, headKeys, entityIds, matrix, entitiesMeta) {
    const ctx = canvas.getContext("2d");
    const W = canvas.width;
    const H = canvas.height;
    const scale = W / 520; // Scale factor based on reference width

    ctx.clearRect(0, 0, W, H);

    const pad = Math.round(12 * scale);
    const top = Math.round(30 * scale);
    const left = Math.round(120 * scale);
    const cellW = Math.floor((W - left - pad) / entityIds.length);
    const cellH = Math.round(34 * scale);

    ctx.fillStyle = "#111";
    ctx.font = `bold ${Math.round(14 * scale)}px system-ui`;
    ctx.fillText(`HEATMAP (top ${entityIds.length})`, pad, Math.round(18 * scale));

    ctx.font = `${Math.round(11 * scale)}px system-ui`;
    ctx.fillStyle = "#444";
    entityIds.forEach((eid, j) => {
      const label = entitiesMeta?.find(e => e.id === eid)?.label ?? eid;
      const x = left + j * cellW + Math.round(4 * scale);
      const shortLabel = label.length > 10 ? label.slice(0, 9) + '…' : label;
      ctx.fillText(shortLabel, x, top - Math.round(8 * scale));
    });

    headKeys.forEach((hk, i) => {
      const y = top + i * cellH;

      ctx.font = `${Math.round(12 * scale)}px system-ui`;
      ctx.fillStyle = "#222";
      ctx.fillText(hk, pad, y + Math.round(22 * scale));

      entityIds.forEach((eid, j) => {
        const v = matrix[i][j];
        const x = left + j * cellW;
        const yy = y;

        ctx.fillStyle = colorFor(v);
        drawRoundedRect(ctx, x + 2, yy + Math.round(4 * scale), cellW - 6, cellH - Math.round(8 * scale), Math.round(8 * scale));
        ctx.fill();

        ctx.fillStyle = v > 0.6 ? "rgba(0,0,0,0.85)" : "rgba(0,0,0,0.65)";
        ctx.font = `bold ${Math.round(11 * scale)}px system-ui`;
        ctx.fillText(v.toFixed(2), x + Math.round(8 * scale), yy + Math.round(24 * scale));
      });
    });

    ctx.strokeStyle = "rgba(0,0,0,0.06)";
    ctx.lineWidth = 1;
    drawRoundedRect(ctx, left - Math.round(8 * scale), top + 2, (cellW * entityIds.length) + Math.round(8 * scale), (cellH * headKeys.length) + 2, Math.round(12 * scale));
    ctx.stroke();
  }

  function render() {
    const s = window.latestState;

    if (!s) {
      ui.innerHTML = `<div><b>Waiting for server…</b></div>`;
      return;
    }

    if (!initializedFromServer) {
      if (s.rawHeads) {
        heads.performance = clamp01(s.rawHeads.performance ?? heads.performance);
        heads.efficiency  = clamp01(s.rawHeads.efficiency  ?? heads.efficiency);
        heads.innovation  = clamp01(s.rawHeads.innovation  ?? heads.innovation);
        heads.heritage    = clamp01(s.rawHeads.heritage    ?? heads.heritage);
      }
      initializedFromServer = true;
    }

    if (s.drivers && s.drivers.length > 0) {
      availableDrivers = s.drivers;
    }

    const wallet = s.wallet || [];
    const attTop = s.attention?.slice(0, 8) || [];
    const driverMeta = s.driverMeta || null;
    const rawHeads = s.rawHeads || heads;
    const effectiveHeads = s.effectiveHeads || heads;

    let driverHTML = '';
    if (availableDrivers.length > 0) {
      driverHTML = `
        <h3 style="margin:14px 0 8px 0;">🎭 DRIVER (persona)</h3>
        <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(120px, 1fr)); gap:8px; margin-bottom:10px;">
          ${availableDrivers.map(d => `
            <button 
              class="driver-btn" 
              data-driver="${d.id}"
              style="
                padding:10px 12px;
                border-radius:8px;
                border:2px solid ${d.id === currentDriver ? d.color : '#ddd'};
                background:${d.id === currentDriver ? d.color + '22' : '#fff'};
                cursor:pointer;
                font-size:13px;
                font-weight:${d.id === currentDriver ? 'bold' : 'normal'};
                transition: all 0.2s;
              "
            >
              ${d.name}
            </button>
          `).join('')}
        </div>
      `;
      
      if (driverMeta) {
        driverHTML += `
          <div style="margin:8px 0; padding:8px; background:#f9fafb; border-radius:8px; font-size:12px;">
            <div style="color:#666;">${driverMeta.description}</div>
            <div style="margin-top:6px; color:#888; font-size:11px;">
              Bias: 
              ${Object.entries(driverMeta.bias).map(([k, v]) => {
                const sign = v > 0 ? '+' : '';
                const color = v > 0 ? '#059669' : v < 0 ? '#dc2626' : '#666';
                return `<span style="color:${color};">${k} ${sign}${v.toFixed(2)}</span>`;
              }).join(' • ')}
            </div>
          </div>
        `;
      }
    }

    let headsComparisonHTML = '';
    if (s.rawHeads && s.effectiveHeads) {
      const hasBias = JSON.stringify(rawHeads) !== JSON.stringify(effectiveHeads);
      if (hasBias) {
        headsComparisonHTML = `
          <div style="margin:8px 0; padding:6px; background:#fef3c7; border-left:3px solid #f59e0b; border-radius:4px; font-size:11px;">
            <b>Driver effect:</b> Your heads are biased by ${driverMeta?.name || currentDriver}
            <div style="margin-top:4px; display:grid; grid-template-columns:repeat(auto-fit, minmax(70px, 1fr)); gap:4px; font-size:10px;">
              ${Object.keys(rawHeads).map(k => {
                const raw = rawHeads[k].toFixed(2);
                const eff = effectiveHeads[k].toFixed(2);
                const diff = (effectiveHeads[k] - rawHeads[k]).toFixed(2);
                const color = diff > 0 ? '#059669' : diff < 0 ? '#dc2626' : '#666';
                return `<div>${k}: ${raw} → <span style="color:${color};">${eff}</span></div>`;
              }).join('')}
            </div>
          </div>
        `;
      }
    }

    ui.innerHTML = `
      <div style="color:#666;font-size:12px;">last tick: <b>${s.tick ?? "-"}</b></div>

      ${driverHTML}

      <h3 style="margin:14px 0 8px 0;">HEADS (stuur attention)</h3>
      ${sliderRow("Performance", "performance", heads.performance)}
      ${sliderRow("Efficiency",  "efficiency",  heads.efficiency)}
      ${sliderRow("Innovation",  "innovation",  heads.innovation)}
      ${sliderRow("Heritage",    "heritage",    heads.heritage)}
      
      ${headsComparisonHTML}
      
      <div style="margin:8px 0 0 0; color:#666; font-size:12px;">
        Pro tip: schuif één head naar 1.00 en kijk hoe de heatmap "kantelt".
      </div>

      <!-- ONTOLOGY TOGGLE BUTTON -->
      <button 
        id="toggle-ontology"
        style="
          margin: 16px 0;
          padding: 12px;
          width: 100%;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
          border: none;
          border-radius: 10px;
          cursor: pointer;
          font-weight: bold;
          font-size: 13px;
          box-shadow: 0 4px 12px rgba(102,126,234,0.3);
          transition: all 0.3s;
        "
        onmouseover="this.style.transform='translateY(-2px)'; this.style.boxShadow='0 6px 16px rgba(102,126,234,0.4)'"
        onmouseout="this.style.transform='translateY(0)'; this.style.boxShadow='0 4px 12px rgba(102,126,234,0.3)'"
      >
        ${showOntology ? '🧠 Hide Ontological Reasoning' : '🧠 Show Ontological Reasoning'}
      </button>

      <!-- ONTOLOGY PANEL (conditional) -->
      ${showOntology ? `
        <div style="
          margin: 12px 0;
          padding: 20px;
          background: linear-gradient(135deg, rgba(102,126,234,0.08) 0%, rgba(118,75,162,0.08) 100%);
          border: 2px solid #667eea;
          border-radius: 16px;
          box-shadow: 0 8px 24px rgba(102,126,234,0.15);
        ">
          <h2 style="
            margin: 0 0 16px 0;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
            background-clip: text;
          ">
            🧠 Ontological Reasoning Engine
          </h2>
          
          <!-- Knowledge Base Stats -->
          <div style="
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
            gap: 12px;
            margin-bottom: 20px;
          ">
            <div style="padding: 12px; background: white; border-radius: 8px; box-shadow: 0 2px 8px rgba(0,0,0,0.05);">
              <div style="font-size: 11px; color: #999; text-transform: uppercase;">Concepts</div>
              <div style="font-size: 24px; font-weight: bold; color: #667eea;">${getConceptCount()}</div>
            </div>
            <div style="padding: 12px; background: white; border-radius: 8px; box-shadow: 0 2px 8px rgba(0,0,0,0.05);">
              <div style="font-size: 11px; color: #999; text-transform: uppercase;">Inferences</div>
              <div style="font-size: 24px; font-weight: bold; color: #764ba2;">${s.tick || 0}</div>
            </div>
            <div style="padding: 12px; background: white; border-radius: 8px; box-shadow: 0 2px 8px rgba(0,0,0,0.05);">
              <div style="font-size: 11px; color: #999; text-transform: uppercase;">Patterns</div>
              <div style="font-size: 24px; font-weight: bold; color: #4CAF50;">${wallet.length}</div>
            </div>
          </div>
          
          <!-- Concept Network Graph -->
          <div style="background: white; border-radius: 12px; padding: 16px; margin-bottom: 20px; box-shadow: 0 4px 12px rgba(0,0,0,0.08);">
            <h4 style="margin: 0 0 12px 0; color: #333;">
              🕸️ Concept Network
            </h4>
            <canvas 
              id="ontology-graph" 
              width="400" 
              height="300" 
              style="display: block; width: 100%; height: auto;"
            ></canvas>
          </div>
          
          <!-- Inference Chain -->
          <div style="background: white; border-radius: 12px; padding: 16px; margin-bottom: 20px; box-shadow: 0 4px 12px rgba(0,0,0,0.08);">
            ${renderInferenceChain(s)}
          </div>
          
          <!-- Concept Activity -->
          <div style="background: white; border-radius: 12px; padding: 16px; box-shadow: 0 4px 12px rgba(0,0,0,0.08);">
            ${renderConceptActivity(s)}
          </div>
        </div>
      ` : ''}

      <div id="heatmap_mount"></div>

      <h3 style="margin:14px 0 8px 0;">TOP ATTENTION (global)</h3>
      ${attTop.map((a, i) => `
        <div style="display:flex; justify-content:space-between; padding:4px 0; border-bottom:1px dashed #eee;">
          <div><b>${i+1}.</b> ${a.target}</div>
          <div>${Number(a.weight).toFixed(3)}</div>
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

    const mount = document.getElementById("heatmap_mount");
    const canvas = ensureCanvas();
    mount.appendChild(canvas);

    // FILTER: Only show top 8 entities in heatmap
    const hm = s.attentionMatrix;
    if (hm?.headKeys && hm?.entityIds && hm?.matrix && s.attention) {
      const topEntityIndices = s.attention
        .slice(0, 8)
        .map(a => hm.entityIds.indexOf(a.target))
        .filter(i => i !== -1);
      
      const filteredEntityIds = topEntityIndices.map(i => hm.entityIds[i]);
      const filteredMatrix = hm.matrix.map(row => 
        topEntityIndices.map(i => row[i])
      );
      const filteredEntities = s.entities?.filter(e => 
        filteredEntityIds.includes(e.id)
      ) || [];
      
      drawHeatmap(canvas, hm.headKeys, filteredEntityIds, filteredMatrix, filteredEntities);
    }

    // Slider event listeners
    ["performance","efficiency","innovation","heritage"].forEach((k) => {
      const el = document.getElementById(`head_${k}`);
      if (!el) return;
      el.oninput = () => {
        heads[k] = clamp01(el.value);
        sendHeads();
        render();
      };
    });

    // Driver button event listeners
    document.querySelectorAll('.driver-btn').forEach(btn => {
      btn.onclick = () => {
        const driverId = btn.getAttribute('data-driver');
        sendDriver(driverId);
      };
    });

    // Ontology toggle event listener
    const toggleBtn = document.getElementById('toggle-ontology');
    if (toggleBtn) {
      toggleBtn.onclick = () => {
        showOntology = !showOntology;
        render();
      };
    }

    // Draw ontology graph if visible
    if (showOntology) {
      setTimeout(() => {
        const ontologyCanvas = document.getElementById('ontology-graph');
        if (ontologyCanvas) {
          // Set canvas resolution based on container width
          const container = ontologyCanvas.parentElement;
          const width = Math.min(container?.clientWidth - 32 || 400, 400);
          const scale = width / 400;
          ontologyCanvas.width = width;
          ontologyCanvas.height = Math.round(300 * scale);
          drawOntologyGraph(ontologyCanvas, s);
        }
      }, 10);
    }
  }

  setInterval(render, 250);
}
