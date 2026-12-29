/* Defense Coordination page — ported unchanged from ECHO_Multiverse_Cyber_Defense (defense.html), rendered inside the ECHO shell. */
(()=>{shell("dc","Defense Coordination");
$("#pg").innerHTML=`<div class="mvx">
        <div class="page-heading">
          <div>
            <p class="eyebrow" data-i18n="eyebrow">DECIDE / LADDER + STEERING + CIRCUIT-BREAKERS</p>
            <h1 data-i18n="title">Defense Coordination</h1>
            <p class="subheading" data-i18n="sub">One-tap reversible response with auto-expiring 30-min timer, Deception Detours, and AI Agent Circuit-Breakers.</p>
          </div>
          <div class="v2-toolbar" style="margin:0">
            <button class="v2-btn primary" id="approveBtn" type="button">✓ Approve (expires 30m)</button>
            <button class="v2-btn danger" id="rollbackBtn" type="button">↺ Rollback to Calm</button>
          </div>
        </div>

        <!-- Status Strip -->
        <div class="v2-grid-4">
          <article class="metric-card"><span>ACTIVE RUNG</span><strong class="lime-text" id="activeRungText">WATCH</strong><small id="activeRungSub">Calm baseline</small></article>
          <article class="metric-card"><span>EXPIRY TIMER</span><strong class="v2-teal" id="timerDisplay">—</strong><small>Auto-reverts when expired</small></article>
          <article class="metric-card"><span id="agentSelLabel">SELECTED AGENTS</span><strong class="v2-amber" id="agent07Stage">NORMAL</strong><small id="agentSelSub">Graded tool budget leash</small></article>
          <article class="metric-card"><span>TRUST RECEIPTS</span><strong id="receiptCount">1</strong><small>Logged actions &amp; overrides</small></article>
        </div>

        <!-- Response Ladder -->
        <article class="panel">
          <div class="panel-heading">
            <div><h2>Response Ladder</h2><p>Select a rung to stage the defense. Fence and Isolate require an explicit human tap.</p></div>
            <span class="v2-badge teal" id="steerBadge">DECOY READY</span>
          </div>
          <div class="v2-grid-3" style="grid-template-columns:repeat(5,minmax(0,1fr))" id="ladderGrid">
            <button class="v2-rung active" data-rung="Watch" type="button"><strong>1. Watch</strong><small class="v2-muted">Observe only · 0% WB</small></button>
            <button class="v2-rung" data-rung="Throttle" type="button"><strong>2. Throttle</strong><small class="v2-muted">Rate-limit edges · 4.5% WB</small></button>
            <button class="v2-rung" data-rung="Steer" type="button"><strong>3. Steer</strong><small class="v2-lime">Deception Detour · 0% WB</small></button>
            <button class="v2-rung human" data-rung="Fence" type="button"><strong>4. Fence ⚑</strong><small class="v2-amber">Human tap required</small></button>
            <button class="v2-rung human" data-rung="Isolate" type="button"><strong>5. Isolate ⚑</strong><small class="v2-red">Human tap required</small></button>
          </div>
        </article>

        <!-- Deception Detour Visualizer -->
        <article class="panel">
          <div class="panel-heading">
            <div><h2>Deception Detour Visualizer</h2><p>Red-Team path is redirected into the Decoy realm while legitimate staff traffic continues unaffected.</p></div>
            <span class="v2-badge lime" id="detourStatus">DIRECT PATH ACTIVE</span>
          </div>
          <div class="v2-chart-box">
            <svg id="detourSvg" viewBox="0 0 820 220" width="100%" height="220" role="img" aria-label="Deception detour path visualizer"></svg>
          </div>
          <div class="legend" style="margin-top:10px">
            <span><i class="healthy" style="background:var(--teal)"></i>Legitimate staff traffic (unaffected)</span>
            <span><i class="suspicious" style="background:var(--amber)"></i>Red-Team direct attack path</span>
            <span><i class="healthy" style="background:var(--lime)"></i>Steered decoy detour path</span>
          </div>
        </article>

        <!-- Agent Circuit-Breakers -->
        <article class="panel">
          <div class="panel-heading">
            <div><h2>Agent Circuit-Breakers (AGENT-01 to AGENT-08)</h2><p>Graded breaker stages: Normal → Tighten Budget → Revoke High-Risk Tools → Suspend (human tap).</p></div>
            <button class="v2-btn" id="resetBreakersBtn" type="button">Reset All Agents</button>
          </div>
          <div class="v2-toolbar v2-agent-bulk"><label class="v2-selall"><input type="checkbox" id="agentSelAll"> Select all</label><span class="v2-muted" id="agentSelCount">0 selected</span><span class="sp"></span><button class="v2-btn" id="tripSelBtn" type="button">Trip selected →</button><button class="v2-btn" id="resetSelBtn" type="button">Reset selected</button></div>
          <div id="agentList"></div>
        </article>

        <!-- Trust Receipts Log -->
        <article class="panel">
          <div class="panel-heading">
            <div><h2>Trust Receipt Log</h2><p>Every approved action, override reason, expiry timer, and rollback state.</p></div>
          </div>
          <div style="overflow-x:auto">
            <table class="v2-table" id="receiptTable">
              <thead>
                <tr>
                  <th>ID</th><th>Time</th><th>Action / Rung</th><th>Reason / Why-Not Summary</th><th>Override</th><th>Expires</th><th>Status</th>
                </tr>
              </thead>
              <tbody></tbody>
            </table>
          </div>
        </article>

        <div class="v2-note">
          <strong>Important:</strong> All actions, steering, decoys, and circuit-breakers are <strong>SIMULATED</strong> decision support. No live network, honeypot, or AI agent is touched.
        </div>
      <div class="disclaimer">SIMULATED DECISION SUPPORT <span>•</span> NO LIVE NETWORK, HONEYPOT, OR AGENT IS TOUCHED <span>•</span> FENCE &amp; ISOLATE REQUIRE HUMAN TAP</div></div>`;
})();
  (function() {
    var activeRung = "Watch";
    var timerSec = 0;
    var timerHandle = null;
    var agents = [
      { id: "AGENT-01", role: "Research", budget: 100, used: 22, tools: ["read","search"], stage: 0, violation: false },
      { id: "AGENT-02", role: "Research", budget: 100, used: 31, tools: ["read","search"], stage: 0, violation: false },
      { id: "AGENT-03", role: "Analytics", budget: 100, used: 18, tools: ["read","search"], stage: 0, violation: false },
      { id: "AGENT-04", role: "Ops", budget: 100, used: 40, tools: ["read","query"], stage: 0, violation: false },
      { id: "AGENT-05", role: "Ops", budget: 100, used: 35, tools: ["read","query"], stage: 0, violation: false },
      { id: "AGENT-06", role: "Deploy", budget: 100, used: 28, tools: ["read","deploy"], stage: 0, violation: false },
      { id: "AGENT-07", role: "Admin/Query", budget: 100, used: 94, tools: ["read","query","admin_exec","export_db"], stage: 0, violation: true },
      { id: "AGENT-08", role: "Backup", budget: 100, used: 19, tools: ["read","search"], stage: 0, violation: false }
    ];
    var stageNames = ["NORMAL", "TIGHTEN BUDGET", "REVOKE HIGH-RISK TOOLS", "SUSPENDED"];

    function nowStr() {
      var d = new Date();
      return d.toTimeString().slice(0, 8);
    }

    function addReceipt(action, rung, reason, override, status, expires) {
      var id = "TR-" + (1001 + ECHO_V2.loadReceipts().length);
      ECHO_V2.saveReceipt({ id: id, time: nowStr(), action: action, rung: rung, reason: reason, override: override || "confirm", status: status || "ACTIVE", expires: expires || "30:00" });
      renderReceipts();
    }

    function renderReceipts() {
      var list = ECHO_V2.loadReceipts();
      document.getElementById("receiptCount").textContent = list.length;
      document.querySelector("#receiptTable tbody").innerHTML = list.map(function(r) {
        var cls = r.status === "ROLLED BACK" ? "amber" : (r.status === "EXPIRED" ? "red" : "lime");
        return '<tr><td class="v2-mono">'+r.id+'</td><td class="v2-mono v2-muted">'+r.time+'</td><td><strong>'+r.action+'</strong><br><small class="v2-muted">'+r.rung+'</small></td><td>'+r.reason+'</td><td><span class="v2-badge teal">'+r.override+'</span></td><td class="v2-mono">'+r.expires+'</td><td><span class="v2-badge '+cls+'">'+r.status+'</span></td></tr>';
      }).join("");
    }

    function renderDetour() {
      var isSteer = activeRung === "Steer";
      document.getElementById("detourStatus").textContent = isSteer ? "STEERED TO DECOY REALM" : "DIRECT PATH ACTIVE";
      document.getElementById("detourStatus").className = "v2-badge " + (isSteer ? "lime" : "amber");
      var svg = document.getElementById("detourSvg");
      var nodes = [
        { id: "AGENT-07", x: 100, y: 110, fill: "#E36B70" },
        { id: "STAFF-1", x: 100, y: 40, fill: "#6FBFC4" },
        { id: "PORTAL", x: 380, y: 70, fill: "#162720" },
        { id: "IDP / CMD DB", x: 690, y: 70, fill: "#6FBFC4" },
        { id: "DECOY-TOOLS", x: 380, y: 170, fill: isSteer ? "#35C98B" : "#162720" },
        { id: "DECOY-DB", x: 690, y: 170, fill: isSteer ? "#35C98B" : "#162720" }
      ];
      var out = [
        // Legit staff path
        '<line x1="100" y1="40" x2="380" y2="70" stroke="#6FBFC4" stroke-width="2.5"/>',
        '<line x1="380" y1="70" x2="690" y2="70" stroke="#6FBFC4" stroke-width="2.5"/>',
        // Red-Team direct path
        '<line x1="100" y1="110" x2="380" y2="70" stroke="#e7a94b" stroke-width="'+(isSteer ? 1.5 : 3.5)+'" stroke-dasharray="6,4" opacity="'+(isSteer ? 0.3 : 1)+'"/>',
        '<line x1="380" y1="70" x2="690" y2="70" stroke="#e7a94b" stroke-width="'+(isSteer ? 1.5 : 3.5)+'" stroke-dasharray="6,4" opacity="'+(isSteer ? 0.3 : 1)+'"/>',
        // Decoy detour path
        '<line x1="100" y1="110" x2="380" y2="170" stroke="#35C98B" stroke-width="'+(isSteer ? 3.5 : 1.5)+'" stroke-dasharray="'+(isSteer ? "6,3" : "3,4")+'" opacity="'+(isSteer ? 1 : 0.35)+'"/>',
        '<line x1="380" y1="170" x2="690" y2="170" stroke="#35C98B" stroke-width="'+(isSteer ? 3.5 : 1.5)+'" stroke-dasharray="'+(isSteer ? "6,3" : "3,4")+'" opacity="'+(isSteer ? 1 : 0.35)+'"/>'
      ];
      nodes.forEach(function(n) {
        out.push('<rect x="'+(n.x-58)+'" y="'+(n.y-16)+'" width="116" height="32" rx="5" fill="'+n.fill+'" stroke="#EAF2ED" stroke-width="1"/>');
        var tc = (n.fill === "#35C98B" || n.fill === "#6FBFC4") ? "#08120F" : "#EAF2ED";
        out.push('<text x="'+n.x+'" y="'+(n.y+4)+'" fill="'+tc+'" font-size="10" font-weight="700" text-anchor="middle" font-family="Inter,sans-serif">'+n.id+'</text>');
      });
      svg.innerHTML = out.join("");
    }

    var selectedAgents = { "AGENT-07": true };
    function selectedList() { return agents.filter(function(a) { return selectedAgents[a.id]; }); }
    function renderAgents() {
      var list = document.getElementById("agentList");
      var sel = selectedList();
      var worst = sel.reduce(function(m, a) { return Math.max(m, a.stage); }, 0);
      document.getElementById("agent07Stage").textContent = sel.length ? stageNames[worst] : "—";
      document.getElementById("agentSelLabel").textContent = sel.length === 1 ? sel[0].id + " BREAKER" : "SELECTED AGENTS";
      document.getElementById("agentSelSub").textContent = sel.length === 0 ? "No agent selected" : sel.length === 1 ? "Graded tool budget leash" : sel.length + " selected · highest stage shown";
      document.getElementById("agentSelCount").textContent = sel.length + " selected";
      var all = document.getElementById("agentSelAll");
      all.checked = sel.length === agents.length; all.indeterminate = sel.length > 0 && sel.length < agents.length;
      document.getElementById("tripSelBtn").disabled = !sel.some(function(a) { return a.stage < 3; });
      document.getElementById("resetSelBtn").disabled = !sel.some(function(a) { return a.stage > 0; });
      list.innerHTML = agents.map(function(a, i) {
        var cls = (a.stage === 3 ? "suspended" : (a.stage > 0 || a.violation ? "tripped" : "")) + (selectedAgents[a.id] ? " selected" : "");
        var toolsShown = a.stage >= 2 ? a.tools.filter(function(t) { return t === "read" || t === "search"; }) : a.tools;
        var cap = a.stage >= 1 ? Math.round(a.budget * 0.4) : a.budget;
        return '<div class="v2-agent-row '+cls+'">'
          + '<label class="v2-agent-pick"><input type="checkbox" data-pick="'+i+'"'+(selectedAgents[a.id] ? ' checked' : '')+' aria-label="Select '+a.id+'"></label>'
          + '<div class="v2-agent-info"><strong>'+a.id+'</strong> <span class="v2-muted">('+a.role+')</span> '
          + (a.violation ? '<span class="v2-badge amber">LEASH VIOLATION</span> ' : '')
          + '<span class="v2-badge '+(a.stage === 3 ? "red" : (a.stage > 0 ? "amber" : "teal"))+'">'+stageNames[a.stage]+'</span>'
          + '<br><small class="v2-muted">Budget: '+a.used+'/'+cap+' calls · Tools: '+toolsShown.join(", ")+'</small></div>'
          + '<div class="v2-toolbar" style="margin:0">'
          + '<button class="v2-btn" data-trip="'+i+'" type="button">'+(a.stage < 3 ? "Trip Next Stage →" : "Suspended")+'</button>'
          + '<button class="v2-btn" data-reset-agent="'+i+'" type="button">Reset</button>'
          + '</div></div>';
      }).join("");

      list.querySelectorAll("[data-pick]").forEach(function(cb) {
        cb.addEventListener("change", function() {
          var id = agents[Number(cb.getAttribute("data-pick"))].id;
          if (cb.checked) selectedAgents[id] = true; else delete selectedAgents[id];
          renderAgents();
        });
      });
      list.querySelectorAll("[data-trip]").forEach(function(btn) {
        btn.addEventListener("click", function() {
          var ag = agents[Number(btn.getAttribute("data-trip"))];
          if (ag.stage < 3) {
            ag.stage += 1;
            addReceipt("Circuit-Breaker: " + ag.id + " → " + stageNames[ag.stage], "Breaker", ag.violation ? "Leash violation detected on " + ag.id : "Manual graded containment", "confirm", "ACTIVE", "30:00");
            renderAgents();
          }
        });
      });
      list.querySelectorAll("[data-reset-agent]").forEach(function(btn) {
        btn.addEventListener("click", function() {
          var ag = agents[Number(btn.getAttribute("data-reset-agent"))];
          if (ag.stage > 0) {
            ag.stage = 0;
            addReceipt("Breaker Reset: " + ag.id, "Rollback", "Restored original tool scope and call budget.", "confirm", "ROLLED BACK", "—");
            renderAgents();
          }
        });
      });
    }

    function updateTimer() {
      if (timerSec <= 0) {
        document.getElementById("timerDisplay").textContent = "—";
        if (timerHandle) { clearInterval(timerHandle); timerHandle = null; }
        return;
      }
      timerSec -= 1;
      var m = Math.floor(timerSec / 60), s = timerSec % 60;
      document.getElementById("timerDisplay").textContent = String(m).padStart(2, "0") + ":" + String(s).padStart(2, "0");
    }

    document.querySelectorAll("#ladderGrid .v2-rung").forEach(function(btn) {
      btn.addEventListener("click", function() {
        var rung = btn.getAttribute("data-rung");
        if (rung === "Fence" || rung === "Isolate") {
          if (!window.confirm(rung + " requires an explicit human tap. Stage " + rung + " (simulated)?")) return;
        }
        activeRung = rung;
        document.querySelectorAll("#ladderGrid .v2-rung").forEach(function(b) { b.classList.toggle("active", b === btn); });
        document.getElementById("activeRungText").textContent = rung.toUpperCase();
        document.getElementById("activeRungSub").textContent = rung === "Steer" ? "Redirecting to Decoy realm" : (rung === "Watch" ? "Calm baseline" : "Staged — tap Approve to lock");
        renderDetour();
      });
    });

    document.getElementById("approveBtn").addEventListener("click", function() {
      timerSec = 30 * 60;
      if (timerHandle) clearInterval(timerHandle);
      timerHandle = setInterval(updateTimer, 1000);
      updateTimer();
      addReceipt("Approved " + activeRung, activeRung, "One-tap approval with auto-expiring 30-min timer.", "confirm", "ACTIVE", "30:00");
    });

    document.getElementById("rollbackBtn").addEventListener("click", function() {
      activeRung = "Watch";
      timerSec = 0;
      if (timerHandle) { clearInterval(timerHandle); timerHandle = null; }
      document.getElementById("timerDisplay").textContent = "—";
      document.getElementById("activeRungText").textContent = "WATCH";
      document.getElementById("activeRungSub").textContent = "Rolled back to calm state";
      document.querySelectorAll("#ladderGrid .v2-rung").forEach(function(b) { b.classList.toggle("active", b.getAttribute("data-rung") === "Watch"); });
      agents.forEach(function(a) { a.stage = 0; });
      addReceipt("Instant Rollback", "Watch", "Restored calm network baseline and reset all breakers.", "confirm", "ROLLED BACK", "—");
      renderDetour();
      renderAgents();
    });

    document.getElementById("agentSelAll").addEventListener("change", function(e) {
      agents.forEach(function(a) { if (e.target.checked) selectedAgents[a.id] = true; else delete selectedAgents[a.id]; });
      renderAgents();
    });
    document.getElementById("tripSelBtn").addEventListener("click", function() {
      var moved = selectedList().filter(function(a) { return a.stage < 3; });
      if (!moved.length) return;
      moved.forEach(function(a) { a.stage += 1; });
      addReceipt("Circuit-Breaker: " + moved.map(function(a) { return a.id; }).join(", ") + " advanced one stage", "Breaker", "Manual graded containment on " + moved.length + " selected agent(s).", "confirm", "ACTIVE", "30:00");
      renderAgents();
    });
    document.getElementById("resetSelBtn").addEventListener("click", function() {
      var back = selectedList().filter(function(a) { return a.stage > 0; });
      if (!back.length) return;
      back.forEach(function(a) { a.stage = 0; });
      addReceipt("Breaker Reset: " + back.map(function(a) { return a.id; }).join(", "), "Rollback", "Restored original tool scope and call budget for " + back.length + " selected agent(s).", "confirm", "ROLLED BACK", "—");
      renderAgents();
    });
    document.getElementById("resetBreakersBtn").addEventListener("click", function() {
      agents.forEach(function(a) { a.stage = 0; });
      addReceipt("All Breakers Reset", "Rollback", "Restored all AGENT-01..08 budgets.", "confirm", "ROLLED BACK", "—");
      renderAgents();
    });

    renderDetour();
    renderAgents();
    renderReceipts();
  })();
  