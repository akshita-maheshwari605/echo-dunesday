/* Multiverse Simulator page — ported unchanged from ECHO_Multiverse_Cyber_Defense (multiverse.html), rendered inside the ECHO shell. */
(()=>{shell("mv","Multiverse Simulator");
$("#pg").innerHTML=`<div class="mvx">
        <div class="page-heading">
          <div>
            <p class="eyebrow" data-i18n="eyebrow">BRANCH / PARETO + RED-TEAM TWIN</p>
            <h1 data-i18n="title">Multiverse Simulator</h1>
            <p class="subheading" data-i18n="sub">Navigation, not alarm bells. Compare 7 candidate futures against a fixed spread and an adaptive Red-Team attacker.</p>
          </div>
          <div class="v2-toolbar" style="margin:0">
            <button class="v2-btn" id="recomputeBtn" type="button">↻ Recompute</button>
            <button class="v2-btn primary" id="demoRunBtn" type="button">▶ Run demo</button>
            <button class="v2-btn" id="demoNextBtn" type="button" disabled>Next step →</button>
            <button class="v2-btn" id="demoPauseBtn" type="button" disabled>Pause</button>
            <button class="v2-btn" id="demoResetBtn" type="button">Reset</button>
          </div>
        </div>

        <div class="v2-demo-bar" id="demoBar" hidden>
          <div class="v2-demo-step" id="demoStepText">Guided Demo ready.</div>
          <span class="v2-badge teal" id="demoStepBadge">STEP 1 / 3</span>
        </div>

        <!-- KPI strip -->
        <div class="v2-grid-4">
          <article class="metric-card"><span>NETWORK TOPOLOGY</span><strong>22 / 40</strong><small>Nodes / Edges across Alpha, Beta, Gamma & Decoy</small></article>
          <article class="metric-card"><span>ADVERSARY-PROOF PICK</span><strong class="lime-text" id="kpiPick">—</strong><small id="kpiPickSub">Shifts with posture slider</small></article>
          <article class="metric-card"><span>BRITTLE OPTIONS FLAGGED</span><strong class="v2-amber" id="kpiBrittle">0</strong><small>RL_adapt − RL_fixed ≥ 18</small></article>
          <article class="metric-card"><span>UNCERTAINTY RESAMPLES</span><strong>150×</strong><small>5th–95th percentile bands</small></article>
        </div>

        <!-- Posture slider & Mode Toggle -->
        <div class="v2-grid-2">
          <div class="v2-slider-wrap">
            <div style="display:flex;justify-content:space-between;align-items:center">
              <strong data-i18n="postureLabel">Posture: Cautious vs. Business-First</strong>
              <span class="v2-badge lime" id="postureReadout">Balanced (50%)</span>
            </div>
            <input type="range" id="postureSlider" min="0" max="100" value="50" aria-label="Cautious vs Business-First posture slider">
            <div class="v2-slider-labels">
              <span>← Cautious (Minimize Adaptive Risk)</span>
              <span>Business-First (Minimize Work Broken) →</span>
            </div>
          </div>
          <div class="v2-slider-wrap" style="display:flex;flex-direction:column;justify-content:space-between">
            <strong data-i18n="twinLabel">Red-Team Twin Comparison</strong>
            <div class="v2-toolbar" style="margin:8px 0 0">
              <button class="v2-btn primary" id="modeAdaptBtn" type="button">Adaptive Red-Team (Worst Case)</button>
              <button class="v2-btn" id="modeFixedBtn" type="button">Fixed Spread (v1)</button>
              <button class="v2-btn teal" id="modeCompareBtn" type="button">Side-by-Side</button>
            </div>
            <small class="v2-muted" style="margin-top:6px">Note: Best-response Dijkstra attacker on −ln(p_edge), not a fully learning adversary.</small>
          </div>
        </div>

        <!-- Pareto Frontier Chart -->
        <article class="panel">
          <div class="panel-heading">
            <div>
              <h2>Pareto Frontier &amp; Uncertainty Ranges</h2>
              <p>Lower-left is better: low Adaptive Risk Left (RL_adapt) and low Cascade-Aware Work Broken (WB).</p>
            </div>
            <span class="v2-badge teal">INTERACTIVE SVG</span>
          </div>
          <div class="v2-chart-box">
            <svg id="paretoSvg" viewBox="0 0 820 340" width="100%" height="340" role="img" aria-label="Pareto frontier scatter plot"></svg>
          </div>
          <div class="legend" style="margin-top:10px">
            <span><i class="healthy" style="background:var(--lime)"></i>Adversary-proof pick</span>
            <span><i class="healthy" style="background:var(--teal)"></i>Pareto frontier</span>
            <span><i class="suspicious" style="background:var(--amber)"></i>Looks safe, but brittle</span>
            <span><i class="compromised" style="background:var(--red)"></i>Dominated (Why-Not)</span>
          </div>
        </article>

        <!-- Candidate Universes Table -->
        <article class="panel">
          <div class="panel-heading">
            <div><h2>Candidate Universes (Fork &amp; Apply)</h2><p>Fixed Spread RL vs. Adaptive Red-Team RL, Brittleness gap, and Cascade-Aware Work Broken.</p></div>
            <span class="v2-badge lime">SEED 1337</span>
          </div>
          <div style="overflow-x:auto">
            <table class="v2-table" id="universeTable">
              <thead>
                <tr>
                  <th>Defense Universe</th>
                  <th>RL_fixed</th>
                  <th>RL_adapt (5th–95th)</th>
                  <th>Brittleness</th>
                  <th>Work Broken (Cascade)</th>
                  <th>Rank Stability</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody></tbody>
            </table>
          </div>
        </article>

        <!-- Why-Not Cards -->
        <article class="panel">
          <div class="panel-heading">
            <div><h2>Why-Not Cards</h2><p>For every non-frontier option, the single dominating option and exact gap that beat it.</p></div>
          </div>
          <div class="v2-grid-3" id="whyNotGrid"></div>
        </article>

        <!-- Universe Diff -->
        <article class="panel">
          <div class="panel-heading">
            <div><h2>Universe Diff</h2><p>Compare any two universes node-by-node, edge-by-edge, and inspect downstream service cascades.</p></div>
          </div>
          <div class="v2-toolbar">
            <label>Universe A: <select class="v2-select" id="diffA"></select></label>
            <label>Universe B: <select class="v2-select" id="diffB"></select></label>
          </div>
          <div class="v2-grid-2">
            <div class="v2-card" id="diffSummary"></div>
            <div class="v2-chart-box" style="padding:8px">
              <svg id="diffSvg" viewBox="0 0 780 480" width="100%" height="260" role="img" aria-label="Universe Diff network map"></svg>
            </div>
          </div>
        </article>

        <div class="v2-note">
          <strong>Honest limits:</strong> All attacks, decoys, and metrics are <strong>SIMULATED</strong> on synthetic data (seed 1337). The Red-Team Twin is a best-response Dijkstra attacker, not a fully learning adversary.
        </div>
      <div class="disclaimer">SIMULATED CYBER-DEFENCE ENVIRONMENT <span>•</span> BEST-RESPONSE RED-TEAM TWIN (NOT A FULLY LEARNING ADVERSARY) <span>•</span> NO LIVE SYSTEM TOUCHED</div></div>`;
})();
  (function() {
    var data = ECHO_V2.evaluateMultiverse(1337);
    var universes = data.universes;
    var mode = "adapt";
    var lang = "en";
    var demoStep = 0;

    var i18n = {
      en: {
        eyebrow: "BRANCH / PARETO + RED-TEAM TWIN",
        title: "Multiverse Simulator",
        sub: "Navigation, not alarm bells. Compare 7 candidate futures against a fixed spread and an adaptive Red-Team attacker.",
        postureLabel: "Posture: Cautious vs. Business-First",
        twinLabel: "Red-Team Twin Comparison"
      }
    };

    function getRecommended(sliderVal) {
      var wRisk = 1 - (sliderVal / 100);
      var wWB = sliderVal / 100;
      var best = null, bestScore = Infinity;
      universes.forEach(function(u) {
        if (!u.pareto) return;
        var score = wRisk * u.rlAdapt + wWB * u.wb;
        if (score < bestScore) { bestScore = score; best = u; }
      });
      return best || universes[0];
    }

    function renderPareto(rec) {
      var svg = document.getElementById("paretoSvg");
      var padL = 62, padR = 30, padT = 26, padB = 48;
      var W = 820 - padL - padR, H = 340 - padT - padB;
      var maxX = 85, maxY = 100;

      function xOf(wb) { return padL + (Math.min(maxX, wb) / maxX) * W; }
      function yOf(rl) { return padT + H - (Math.min(maxY, rl) / maxY) * H; }

      var out = [];
      // Grid lines
      for (var gx = 0; gx <= 80; gx += 20) {
        out.push('<line x1="'+xOf(gx)+'" y1="'+padT+'" x2="'+xOf(gx)+'" y2="'+(padT+H)+'" stroke="#1f382c" stroke-dasharray="3,4"/>');
        out.push('<text x="'+xOf(gx)+'" y="'+(padT+H+18)+'" fill="#A3B3AA" font-size="10" text-anchor="middle" font-family="Inter,sans-serif">'+gx+'%</text>');
      }
      for (var gy = 0; gy <= 100; gy += 25) {
        out.push('<line x1="'+padL+'" y1="'+yOf(gy)+'" x2="'+(padL+W)+'" y2="'+yOf(gy)+'" stroke="#1f382c" stroke-dasharray="3,4"/>');
        out.push('<text x="'+(padL-10)+'" y="'+(yOf(gy)+4)+'" fill="#A3B3AA" font-size="10" text-anchor="end" font-family="Inter,sans-serif">'+gy+'</text>');
      }
      // Axes labels
      out.push('<text x="'+(padL+W/2)+'" y="330" fill="#A3B3AA" font-size="11" text-anchor="middle" font-family="Inter,sans-serif">Cascade-Aware Work Broken (WB) →</text>');
      out.push('<text x="16" y="'+(padT+H/2)+'" fill="#A3B3AA" font-size="11" text-anchor="middle" font-family="Inter,sans-serif" transform="rotate(-90 16 '+(padT+H/2)+')">Risk Left (RL) →</text>');

      // Frontier polyline
      var frontier = universes.filter(function(u) { return u.pareto; }).sort(function(a, b) { return a.wb - b.wb; });
      if (frontier.length > 1) {
        var pts = frontier.map(function(u) {
          var yVal = mode === "fixed" ? u.rlFixed : u.rlAdapt;
          return xOf(u.wb) + "," + yOf(yVal);
        }).join(" ");
        out.push('<polyline points="'+pts+'" fill="none" stroke="#6FBFC4" stroke-width="2.5" stroke-dasharray="6,3"/>');
      }

      // Points + uncertainty bands
      universes.forEach(function(u) {
        var cx = xOf(u.wb);
        var yVal = mode === "fixed" ? u.rlFixed : u.rlAdapt;
        var cy = yOf(yVal);
        var isPick = u.id === rec.id;
        var fill = isPick ? "#35C98B" : (u.isBrittle ? "#e7a94b" : (u.pareto ? "#6FBFC4" : "#E36B70"));

        if (mode !== "fixed") {
          out.push('<line x1="'+cx+'" y1="'+yOf(u.p5)+'" x2="'+cx+'" y2="'+yOf(u.p95)+'" stroke="'+fill+'" stroke-width="2" opacity="0.55"/>');
        }
        if (mode === "compare") {
          var fy = yOf(u.rlFixed);
          out.push('<line x1="'+cx+'" y1="'+fy+'" x2="'+cx+'" y2="'+cy+'" stroke="#e7a94b" stroke-width="1.5" stroke-dasharray="2,2"/>');
          out.push('<circle cx="'+cx+'" cy="'+fy+'" r="4" fill="#101C17" stroke="#A3B3AA" stroke-width="1.5"/>');
        }
        out.push('<circle cx="'+cx+'" cy="'+cy+'" r="'+(isPick ? 9 : 6.5)+'" fill="'+fill+'" stroke="#08120F" stroke-width="2"><title>'+u.label+' | RL_adapt: '+u.rlAdapt+' | WB: '+u.wb+'%</title></circle>');
        out.push('<text x="'+(cx+11)+'" y="'+(cy+4)+'" fill="'+(isPick ? "#35C98B" : "#EAF2ED")+'" font-size="10" font-family="Inter,sans-serif">'+u.label+(u.isBrittle ? " [BRITTLE]" : "")+'</text>');
      });

      svg.innerHTML = out.join("");
    }

    function renderTable(rec) {
      var tbody = document.querySelector("#universeTable tbody");
      tbody.innerHTML = universes.map(function(u) {
        var badges = [];
        if (u.id === rec.id) badges.push('<span class="v2-badge lime">★ PICK</span>');
        if (u.pareto) badges.push('<span class="v2-badge teal">PARETO</span>');
        if (u.isBrittle) badges.push('<span class="v2-badge amber">⚠ BRITTLE</span>');
        if (u.steeredToDecoy) badges.push('<span class="v2-badge lime">→ DECOY</span>');
        return '<tr>'
          + '<td><strong>'+u.label+'</strong><br><small class="v2-muted">'+u.desc+'</small></td>'
          + '<td class="v2-mono">'+u.rlFixed.toFixed(1)+'</td>'
          + '<td class="v2-mono"><strong>'+u.rlAdapt.toFixed(1)+'</strong> <small class="v2-muted">('+u.p5+'–'+u.p95+')</small></td>'
          + '<td class="v2-mono '+(u.isBrittle ? "v2-amber" : "v2-muted")+'">+'+u.brittleness.toFixed(1)+'</td>'
          + '<td class="v2-mono">'+u.wb.toFixed(1)+'% '+(u.cascadeNodes.length ? '<br><small class="v2-red">Cascades: '+u.cascadeNodes.join(", ")+'</small>' : '')+'</td>'
          + '<td class="v2-mono">'+u.stability+'%</td>'
          + '<td>'+badges.join(" ")+'</td>'
          + '</tr>';
      }).join("");
    }

    function renderWhyNot() {
      var losers = universes.filter(function(u) { return !u.pareto; });
      var grid = document.getElementById("whyNotGrid");
      if (!losers.length) {
        grid.innerHTML = '<div class="v2-card">All candidate options sit on the Pareto frontier.</div>';
        return;
      }
      grid.innerHTML = losers.map(function(u) {
        return '<div class="v2-card '+(u.isBrittle ? "brittle" : "danger")+'">'
          + '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px">'
          + '<strong>'+u.label+'</strong>'
          + '<span class="v2-badge '+(u.isBrittle ? "amber" : "red")+'">'+(u.isBrittle ? "BRITTLE" : "DOMINATED")+'</span>'
          + '</div>'
          + '<p class="v2-muted" style="margin:0 0 8px">Beaten by <strong class="v2-lime">'+u.whyNot.byLabel+'</strong> on both axes:</p>'
          + '<div class="v2-mono" style="font-size:12px">RL_adapt gap: <span class="v2-red">+'+u.whyNot.rlGap+'</span> · WB gap: <span class="v2-red">+'+u.whyNot.wbGap+'%</span></div>'
          + '</div>';
      }).join("");
    }

    function renderDiff() {
      var idA = document.getElementById("diffA").value;
      var idB = document.getElementById("diffB").value;
      var uA = universes.find(function(u) { return u.id === idA; }) || universes[0];
      var uB = universes.find(function(u) { return u.id === idB; }) || universes[4];
      var d = ECHO_V2.diffUniverses(uA, uB);

      document.getElementById("diffSummary").innerHTML =
        '<div style="display:flex;justify-content:space-between;margin-bottom:8px"><strong>'+uA.label+' → '+uB.label+'</strong><span class="v2-badge teal">SET DIFF</span></div>'
        + '<p class="v2-mono" style="margin:4px 0">Δ RL_adapt: <strong class="'+(d.rlDelta <= 0 ? "v2-lime" : "v2-red")+'">'+(d.rlDelta > 0 ? "+" : "")+d.rlDelta+'</strong></p>'
        + '<p class="v2-mono" style="margin:4px 0">Δ Work Broken: <strong class="'+(d.wbDelta <= 0 ? "v2-lime" : "v2-amber")+'">'+(d.wbDelta > 0 ? "+" : "")+d.wbDelta+'%</strong></p>'
        + '<p class="v2-mono" style="margin:4px 0">Δ Brittleness: <strong>'+(d.brittleDelta > 0 ? "+" : "")+d.brittleDelta+'</strong></p>'
        + '<hr style="border-color:var(--line);margin:10px 0">'
        + '<p style="margin:4px 0;font-size:12px"><strong class="v2-muted">Cut only in A:</strong> '+(d.onlyInA.length ? d.onlyInA.join(", ") : "None")+'</p>'
        + '<p style="margin:4px 0;font-size:12px"><strong class="v2-muted">Cut only in B:</strong> '+(d.onlyInB.length ? d.onlyInB.join(", ") : "None")+'</p>'
        + '<p style="margin:4px 0;font-size:12px"><strong class="v2-muted">Downstream cascades (B):</strong> '+(d.cascadesB.length ? '<span class="v2-red">'+d.cascadesB.join(", ")+'</span>' : "None")+'</p>';

      var svg = document.getElementById("diffSvg");
      var out = [];
      uB.net.edges.forEach(function(e) {
        var n1 = uB.net.nodes.find(function(n) { return n.id === e.from; });
        var n2 = uB.net.nodes.find(function(n) { return n.id === e.to; });
        if (!n1 || !n2) return;
        var stroke = e.blocked ? "#E36B70" : (e.decoy ? "#35C98B" : "#274638");
        var dash = e.blocked ? ' stroke-dasharray="4,4"' : "";
        out.push('<line x1="'+n1.x+'" y1="'+n1.y+'" x2="'+n2.x+'" y2="'+n2.y+'" stroke="'+stroke+'" stroke-width="'+(e.blocked || e.decoy ? 2.2 : 1)+'"'+dash+'/>');
      });
      // Highlight Red-Team path in B
      var p = uB.steeredToDecoy ? uB.decoyPath : uB.rtPath;
      for (var i = 0; i < p.length - 1; i++) {
        var a = uB.net.nodes.find(function(n) { return n.id === p[i]; });
        var b = uB.net.nodes.find(function(n) { return n.id === p[i+1]; });
        if (a && b) {
          out.push('<line x1="'+a.x+'" y1="'+a.y+'" x2="'+b.x+'" y2="'+b.y+'" stroke="'+(uB.steeredToDecoy ? "#35C98B" : "#e7a94b")+'" stroke-width="3.2" stroke-dasharray="6,4"/>');
        }
      }
      uB.net.nodes.forEach(function(n) {
        var isBlocked = uB.blockedNodes.indexOf(n.id) !== -1;
        var isCascade = d.cascadesB.indexOf(n.id) !== -1;
        var fill = isBlocked ? "#E36B70" : (isCascade ? "#e7a94b" : (n.role === "crown_jewel" ? "#6FBFC4" : (n.role === "decoy" ? "#35C98B" : (n.id === "AGENT-07" ? "#E36B70" : "#162720"))));
        out.push('<circle cx="'+n.x+'" cy="'+n.y+'" r="11" fill="'+fill+'" stroke="#EAF2ED" stroke-width="1"/>');
        out.push('<text x="'+n.x+'" y="'+(n.y+22)+'" fill="#A3B3AA" font-size="8.5" text-anchor="middle" font-family="Inter,sans-serif">'+n.id+'</text>');
      });
      svg.innerHTML = out.join("");
    }

    function refreshAll() {
      var val = Number(document.getElementById("postureSlider").value);
      var lbl = val < 35 ? "Cautious" : (val > 65 ? "Business-First" : "Balanced");
      document.getElementById("postureReadout").textContent = lbl + " (" + val + "%)";
      var rec = getRecommended(val);
      document.getElementById("kpiPick").textContent = rec.label;
      document.getElementById("kpiPickSub").textContent = "RL_adapt " + rec.rlAdapt + " · WB " + rec.wb + "%";
      document.getElementById("kpiBrittle").textContent = universes.filter(function(u) { return u.isBrittle; }).length;
      renderPareto(rec);
      renderTable(rec);
      renderWhyNot();
      renderDiff();
    }

    // Populate Diff selectors
    var selA = document.getElementById("diffA"), selB = document.getElementById("diffB");
    universes.forEach(function(u) {
      selA.add(new Option(u.label, u.id));
      selB.add(new Option(u.label, u.id));
    });
    selA.value = "fence";
    selB.value = "steer_breaker";

    document.getElementById("postureSlider").addEventListener("input", refreshAll);
    document.getElementById("diffA").addEventListener("change", renderDiff);
    document.getElementById("diffB").addEventListener("change", renderDiff);
    document.getElementById("recomputeBtn").addEventListener("click", function() {
      data = ECHO_V2.evaluateMultiverse(1337);
      universes = data.universes;
      refreshAll();
    });

    document.getElementById("modeAdaptBtn").addEventListener("click", function() { mode = "adapt"; this.classList.add("primary"); document.getElementById("modeFixedBtn").classList.remove("primary"); document.getElementById("modeCompareBtn").classList.remove("primary"); refreshAll(); });
    document.getElementById("modeFixedBtn").addEventListener("click", function() { mode = "fixed"; this.classList.add("primary"); document.getElementById("modeAdaptBtn").classList.remove("primary"); document.getElementById("modeCompareBtn").classList.remove("primary"); refreshAll(); });
    document.getElementById("modeCompareBtn").addEventListener("click", function() { mode = "compare"; this.classList.add("primary"); document.getElementById("modeAdaptBtn").classList.remove("primary"); document.getElementById("modeFixedBtn").classList.remove("primary"); refreshAll(); });


    // Guided Demo mode
    var demoSteps = [
      { text: "Step 1: Forked 7 universes & ran Red-Team Twin. Fence is stamped BRITTLE (+26.4 gap); Steer + Circuit-Breaker is the adversary-proof pick.", fn: function() { mode = "compare"; selA.value = "fence"; selB.value = "steer_breaker"; refreshAll(); } },
      { text: "Step 2: Shifted posture to Business-First (72%). Steer redirects Red-Team into DECOY-TOOLS with zero legitimate work broken.", fn: function() { document.getElementById("postureSlider").value = 72; selA.value = "watch"; selB.value = "steer"; refreshAll(); } },
      { text: "Step 3: Ready for Defense Coordination! Open Defense Coordination in the sidebar to trip AGENT-07's circuit-breaker, approve (30-min expiry), and rollback.", fn: function() { document.getElementById("postureSlider").value = 50; refreshAll(); } }
    ];
    function runStep(idx) {
      demoStep = idx;
      document.getElementById("demoBar").hidden = false;
      document.getElementById("demoStepBadge").textContent = "STEP " + (idx + 1) + " / 3";
      document.getElementById("demoStepText").textContent = demoSteps[idx].text;
      demoSteps[idx].fn();
      document.getElementById("demoNextBtn").disabled = idx >= demoSteps.length - 1;
      document.getElementById("demoPauseBtn").disabled = false;
    }
    document.getElementById("demoRunBtn").addEventListener("click", function() { runStep(0); });
    document.getElementById("demoNextBtn").addEventListener("click", function() { if (demoStep < demoSteps.length - 1) runStep(demoStep + 1); });
    document.getElementById("demoPauseBtn").addEventListener("click", function() { document.getElementById("demoStepText").textContent += " (Paused)"; });
    document.getElementById("demoResetBtn").addEventListener("click", function() {
      document.getElementById("demoBar").hidden = true;
      document.getElementById("postureSlider").value = 50;
      mode = "adapt";
      selA.value = "fence";
      selB.value = "steer_breaker";
      document.getElementById("demoNextBtn").disabled = true;
      document.getElementById("demoPauseBtn").disabled = true;
      refreshAll();
    });

    refreshAll();
  })();
  