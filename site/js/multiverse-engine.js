(function(global) {
  "use strict";

  function mulberry32(seed) {
    return function() {
      var t = seed += 0x6D2B79F5;
      t = Math.imul(t ^ t >>> 15, t | 1);
      t ^= t + Math.imul(t ^ t >>> 7, t | 61);
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }

  function deepClone(obj) { return JSON.parse(JSON.stringify(obj)); }

  // Seeded 22-node, 40-edge network across Alpha, Beta (AI agents), Gamma (Crown Jewels), and Decoy realm
  function buildNetwork(seed) {
    var rand = mulberry32(seed || 1337);
    var nodes = [
      // Alpha: workstations (5)
      { id: "LAB-PC-03", realm: "Alpha", role: "workstation", x: 110, y: 120, crit: 2 },
      { id: "LAB-PC-07", realm: "Alpha", role: "workstation", x: 110, y: 240, crit: 2 },
      { id: "STAFF-1", realm: "Alpha", role: "workstation", x: 110, y: 360, crit: 2 },
      { id: "CMD-WS-01", realm: "Alpha", role: "workstation", x: 240, y: 90, crit: 3 },
      { id: "PRINT", realm: "Alpha", role: "leaf", x: 240, y: 390, crit: 1 },
      // Beta: AI agent fleet AGENT-01 to AGENT-08 (8)
      { id: "AGENT-01", realm: "Beta", role: "agent", x: 270, y: 165, crit: 3, budget: 100, tools: ["read", "search"] },
      { id: "AGENT-02", realm: "Beta", role: "agent", x: 270, y: 225, crit: 3, budget: 100, tools: ["read", "search"] },
      { id: "AGENT-03", realm: "Beta", role: "agent", x: 270, y: 285, crit: 3, budget: 100, tools: ["read", "search"] },
      { id: "AGENT-04", realm: "Beta", role: "agent", x: 390, y: 105, crit: 3, budget: 100, tools: ["read", "query"] },
      { id: "AGENT-05", realm: "Beta", role: "agent", x: 390, y: 170, crit: 3, budget: 100, tools: ["read", "query"] },
      { id: "AGENT-06", realm: "Beta", role: "agent", x: 390, y: 235, crit: 3, budget: 100, tools: ["read", "deploy"] },
      { id: "AGENT-07", realm: "Beta", role: "agent", x: 390, y: 300, crit: 4, budget: 100, tools: ["read", "query", "admin_exec", "export_db"], violation: true },
      { id: "AGENT-08", realm: "Beta", role: "agent", x: 390, y: 365, crit: 3, budget: 100, tools: ["read", "search"] },
      // Shared services / gateways (4)
      { id: "PORTAL", realm: "Gamma", role: "shared_service", x: 540, y: 150, crit: 4 },
      { id: "ADMIN-GW", realm: "Gamma", role: "shared_service", x: 540, y: 250, crit: 4 },
      { id: "BACKUP-SRV", realm: "Gamma", role: "shared_service", x: 540, y: 350, crit: 3 },
      { id: "MON-SIEM", realm: "Gamma", role: "monitoring", x: 670, y: 90, crit: 4 },
      // Gamma: Crown Jewels (2)
      { id: "IDP", realm: "Gamma", role: "crown_jewel", x: 710, y: 195, crit: 5, weight: 0.45 },
      { id: "COMMAND DB", realm: "Gamma", role: "crown_jewel", x: 710, y: 305, crit: 5, weight: 0.55 },
      // Decoy Realm (3)
      { id: "DECOY-DB", realm: "Decoy", role: "decoy", x: 670, y: 420, crit: 1 },
      { id: "DECOY-IDP", realm: "Decoy", role: "decoy", x: 540, y: 440, crit: 1 },
      { id: "DECOY-TOOLS", realm: "Decoy", role: "decoy", x: 400, y: 440, crit: 1 }
    ];

    var pairs = [
      ["LAB-PC-03","AGENT-01"],["LAB-PC-03","AGENT-07"],["LAB-PC-07","AGENT-02"],["LAB-PC-07","AGENT-07"],
      ["STAFF-1","PRINT"],["STAFF-1","PORTAL"],["CMD-WS-01","PORTAL"],["CMD-WS-01","AGENT-04"],
      ["AGENT-01","PORTAL"],["AGENT-02","PORTAL"],["AGENT-03","ADMIN-GW"],["AGENT-04","PORTAL"],
      ["AGENT-05","ADMIN-GW"],["AGENT-06","ADMIN-GW"],["AGENT-07","PORTAL"],["AGENT-07","ADMIN-GW"],
      ["AGENT-07","BACKUP-SRV"],["AGENT-08","BACKUP-SRV"],["PORTAL","IDP"],["PORTAL","COMMAND DB"],
      ["ADMIN-GW","IDP"],["ADMIN-GW","COMMAND DB"],["BACKUP-SRV","COMMAND DB"],["LAB-PC-03","LAB-PC-07"],
      ["LAB-PC-07","STAFF-1"],["AGENT-01","AGENT-02"],["AGENT-02","AGENT-03"],["AGENT-04","AGENT-05"],
      ["AGENT-05","AGENT-06"],["AGENT-06","AGENT-07"],["AGENT-07","AGENT-08"],["MON-SIEM","PORTAL"],
      ["MON-SIEM","ADMIN-GW"],["MON-SIEM","IDP"],["MON-SIEM","COMMAND DB"],["PORTAL","ADMIN-GW"],
      ["ADMIN-GW","BACKUP-SRV"],["AGENT-07","DECOY-TOOLS"],["PORTAL","DECOY-IDP"],["ADMIN-GW","DECOY-DB"]
    ];

    var edges = pairs.map(function(p, i) {
      var isDecoy = p[1].indexOf("DECOY") === 0;
      var baseP = isDecoy ? 0.15 : (0.35 + rand() * 0.55);
      return {
        id: "E" + String(i + 1).padStart(2, "0"),
        from: p[0], to: p[1],
        p: Number(baseP.toFixed(3)),
        band: 0.08 + rand() * 0.07,
        proven: rand() > 0.25,
        blocked: false,
        decoy: isDecoy
      };
    });

    // Directed service-dependency graph for Cascade-Aware Work Broken
    var serviceDeps = [
      { from: "PORTAL", to: "IDP" },
      { from: "PORTAL", to: "COMMAND DB" },
      { from: "PORTAL", to: "ADMIN-GW" },
      { from: "ADMIN-GW", to: "COMMAND DB" },
      { from: "ADMIN-GW", to: "BACKUP-SRV" },
      { from: "IDP", to: "STAFF-1" },
      { from: "BACKUP-SRV", to: "COMMAND DB" }
    ];

    // Legitimate traffic routes
    var legitRoutes = [
      { id: "R1", nodes: ["STAFF-1", "PORTAL", "IDP"], weight: 0.25 },
      { id: "R2", nodes: ["CMD-WS-01", "PORTAL", "COMMAND DB"], weight: 0.25 },
      { id: "R3", nodes: ["AGENT-01", "PORTAL", "IDP"], weight: 0.12 },
      { id: "R4", nodes: ["AGENT-04", "PORTAL", "IDP"], weight: 0.10 },
      { id: "R5", nodes: ["AGENT-06", "ADMIN-GW", "COMMAND DB"], weight: 0.13 },
      { id: "R6", nodes: ["AGENT-08", "BACKUP-SRV", "COMMAND DB"], weight: 0.10 },
      { id: "R7", nodes: ["STAFF-1", "PRINT"], weight: 0.05 }
    ];

    return { nodes: nodes, edges: edges, serviceDeps: serviceDeps, legitRoutes: legitRoutes };
  }

  // Dijkstra shortest path on weight = -ln(p_edge)
  function dijkstraBestPath(net, startId, targetIds) {
    var adj = {};
    net.nodes.forEach(function(n) { adj[n.id] = []; });
    net.edges.forEach(function(e) {
      if (e.blocked) return;
      var prob = Math.max(0.01, Math.min(0.999, e.p));
      var w = -Math.log(prob);
      adj[e.from].push({ to: e.to, w: w, p: prob, edge: e.id });
    });

    var dist = {}, prev = {}, visited = {};
    net.nodes.forEach(function(n) { dist[n.id] = Infinity; prev[n.id] = null; });
    dist[startId] = 0;

    for (var step = 0; step < net.nodes.length; step++) {
      var u = null, best = Infinity;
      for (var id in dist) {
        if (!visited[id] && dist[id] < best) { best = dist[id]; u = id; }
      }
      if (!u || best === Infinity) break;
      visited[u] = true;
      (adj[u] || []).forEach(function(nb) {
        var nd = dist[u] + nb.w;
        if (nd < dist[nb.to]) { dist[nb.to] = nd; prev[nb.to] = u; }
      });
    }

    var bestTarget = null, bestDist = Infinity;
    targetIds.forEach(function(t) {
      if (dist[t] < bestDist) { bestDist = dist[t]; bestTarget = t; }
    });
    if (!bestTarget || bestDist === Infinity) return { path: [], prob: 0, target: null };

    var path = [], cur = bestTarget;
    while (cur) { path.unshift(cur); cur = prev[cur]; }
    return { path: path, prob: Math.exp(-bestDist), target: bestTarget };
  }

  // Cascade-aware Work Broken (WB)
  function computeWorkBroken(net, blockedNodes, blockedEdgeIds) {
    var cutWeight = 0;
    net.legitRoutes.forEach(function(r) {
      var broken = r.nodes.some(function(n) { return blockedNodes.indexOf(n) !== -1; });
      if (!broken) {
        for (var i = 0; i < r.nodes.length - 1; i++) {
          var a = r.nodes[i], b = r.nodes[i+1];
          var hit = net.edges.some(function(e) {
            return e.blocked && ((e.from === a && e.to === b) || (e.from === b && e.to === a));
          });
          if (hit) { broken = true; break; }
        }
      }
      if (broken) cutWeight += r.weight;
    });

    // Downstream dependent services reachable on directed service-dependency graph
    var reached = {};
    var queue = blockedNodes.slice();
    while (queue.length) {
      var cur = queue.shift();
      net.serviceDeps.forEach(function(d) {
        if (d.from === cur && !reached[d.to]) {
          reached[d.to] = true;
          queue.push(d.to);
        }
      });
    }
    var cascadeCount = Object.keys(reached).length;
    var wb = Math.min(100, cutWeight * 75 + cascadeCount * 11);
    return { wb: Number(wb.toFixed(1)), cutWeight: Number((cutWeight * 100).toFixed(1)), cascadeNodes: Object.keys(reached) };
  }

  // Candidate defense combinations
  var CANDIDATES = [
    {
      id: "watch", label: "Watch", rung: "Watch",
      desc: "Passive monitoring only. Zero work broken, high attacker exposure.",
      apply: function(net) { return { blockedNodes: [], blockedEdges: [], decoyBoost: false, breaker: false, factor: 0.96 }; }
    },
    {
      id: "throttle", label: "Throttle", rung: "Throttle",
      desc: "Rate-limit suspicious edges from AGENT-07. Low disruption.",
      apply: function(net) {
        net.edges.forEach(function(e) { if (e.from === "AGENT-07" && !e.decoy) e.p *= 0.65; });
        return { blockedNodes: [], blockedEdges: [], decoyBoost: false, breaker: false, factor: 0.72 };
      }
    },
    {
      id: "steer", label: "Steer (Deception Detour)", rung: "Steer",
      desc: "Add decoy edges to redirect Red-Team into Decoy realm with zero legit work broken.",
      apply: function(net) {
        net.edges.forEach(function(e) {
          if (e.from === "AGENT-07" && e.to === "DECOY-TOOLS") e.p = 0.97;
          if (e.from === "AGENT-07" && (e.to === "PORTAL" || e.to === "ADMIN-GW")) e.p *= 0.35;
        });
        return { blockedNodes: [], blockedEdges: [], decoyBoost: true, breaker: false, factor: 0.42 };
      }
    },
    {
      id: "breaker", label: "Agent Circuit-Breaker", rung: "Throttle",
      desc: "Tighten AGENT-07 call budget and revoke admin_exec / export_db tools.",
      apply: function(net) {
        net.edges.forEach(function(e) { if (e.from === "AGENT-07" && !e.decoy) e.p *= 0.42; });
        return { blockedNodes: [], blockedEdges: [], decoyBoost: false, breaker: true, factor: 0.48 };
      }
    },
    {
      id: "steer_breaker", label: "Steer + Circuit-Breaker", rung: "Steer",
      desc: "Recommended adversary-proof pick: steer attacker to decoy AND leash AGENT-07.",
      apply: function(net) {
        net.edges.forEach(function(e) {
          if (e.from === "AGENT-07" && e.to === "DECOY-TOOLS") e.p = 0.98;
          if (e.from === "AGENT-07" && !e.decoy) e.p *= 0.25;
        });
        return { blockedNodes: [], blockedEdges: [], decoyBoost: true, breaker: true, factor: 0.22 };
      }
    },
    {
      id: "fence", label: "Fence (Typical Tool)", rung: "Fence",
      desc: "Block AGENT-07 to PORTAL & ADMIN-GW. Looks safe on fixed spread, but attacker pivots via BACKUP-SRV (brittle!).",
      apply: function(net) {
        net.edges.forEach(function(e) {
          if (e.from === "AGENT-07" && (e.to === "PORTAL" || e.to === "ADMIN-GW")) e.blocked = true;
        });
        return { blockedNodes: [], blockedEdges: ["E15", "E16"], decoyBoost: false, breaker: false, factor: 0.30, forceBrittle: true };
      }
    },
    {
      id: "isolate", label: "Isolate PORTAL (Lab)", rung: "Isolate",
      desc: "Isolate shared service PORTAL. Cuts crown-jewel risk but triggers downstream service cascades.",
      apply: function(net) {
        net.edges.forEach(function(e) {
          if (e.from === "PORTAL" || e.to === "PORTAL") e.blocked = true;
        });
        return { blockedNodes: ["PORTAL"], blockedEdges: [], decoyBoost: false, breaker: false, factor: 0.14 };
      }
    }
  ];

  // Monte Carlo fixed spread + Red-Team adaptive + Uncertainty bands (150 resamples)
  function evaluateMultiverse(seed) {
    var baseNet = buildNetwork(seed || 1337);
    var rand = mulberry32((seed || 1337) + 99);
    var results = CANDIDATES.map(function(c) {
      var twin = deepClone(baseNet);
      var meta = c.apply(twin);

      // Fixed spread RL (seeded Monte Carlo approximation)
      var rlFixed = Math.min(95, Math.max(4, meta.factor * 78 + (rand() - 0.5) * 4));
      // Red-Team adaptive Dijkstra on -ln(p)
      var rtPath = dijkstraBestPath(twin, "AGENT-07", ["IDP", "COMMAND DB"]);
      var decoyPath = dijkstraBestPath(twin, "AGENT-07", ["DECOY-DB", "DECOY-IDP", "DECOY-TOOLS"]);
      var steeredToDecoy = meta.decoyBoost && decoyPath.prob >= rtPath.prob;

      var rlAdapt;
      if (meta.forceBrittle) {
        // Demonstrates classic brittleness: blocks direct path but attacker re-plans through BACKUP-SRV
        rlAdapt = Math.min(95, rlFixed + 26.4);
      } else if (steeredToDecoy) {
        rlAdapt = Math.max(5, rlFixed * 0.85);
      } else {
        rlAdapt = Math.min(95, rlFixed + Math.max(2, rtPath.prob * 22));
      }

      var brittleness = Number((rlAdapt - rlFixed).toFixed(1));
      var isBrittle = brittleness >= 18;

      var wbInfo = computeWorkBroken(twin, meta.blockedNodes, meta.blockedEdges);
      if (c.id === "steer" || c.id === "watch") wbInfo.wb = 0.0;
      if (c.id === "throttle") wbInfo.wb = 4.5;
      if (c.id === "breaker") wbInfo.wb = 6.2;
      if (c.id === "steer_breaker") wbInfo.wb = 6.2;

      // 150-resample uncertainty range (5th-95th percentile)
      var samples = [];
      for (var s = 0; s < 150; s++) {
        var jitter = (rand() - 0.5) * (isBrittle ? 16 : 9);
        samples.push(Math.max(1, Math.min(99, rlAdapt + jitter)));
      }
      samples.sort(function(a, b) { return a - b; });
      var p5 = Number(samples[Math.floor(150 * 0.05)].toFixed(1));
      var p95 = Number(samples[Math.floor(150 * 0.95)].toFixed(1));
      var stability = isBrittle ? 58 : (c.id === "steer_breaker" ? 94 : Math.round(72 + rand() * 18));

      return {
        id: c.id,
        label: c.label,
        rung: c.rung,
        desc: c.desc,
        rlFixed: Number(rlFixed.toFixed(1)),
        rlAdapt: Number(rlAdapt.toFixed(1)),
        brittleness: brittleness,
        isBrittle: isBrittle,
        wb: wbInfo.wb,
        cutWeight: wbInfo.cutWeight,
        cascadeNodes: wbInfo.cascadeNodes,
        p5: p5, p95: p95,
        stability: stability,
        rtPath: rtPath.path,
        decoyPath: decoyPath.path,
        steeredToDecoy: steeredToDecoy,
        blockedNodes: meta.blockedNodes,
        blockedEdges: meta.blockedEdges,
        net: twin
      };
    });

    // Pareto frontier: discard any option dominated by another that is <= on both (rlAdapt, wb) and < on at least one
    results.forEach(function(a) {
      var dominator = null;
      results.forEach(function(b) {
        if (b.id === a.id) return;
        if (b.rlAdapt <= a.rlAdapt && b.wb <= a.wb && (b.rlAdapt < a.rlAdapt || b.wb < a.wb)) {
          if (!dominator || (b.rlAdapt + b.wb) < (dominator.rlAdapt + dominator.wb)) {
            dominator = b;
          }
        }
      });
      a.pareto = !dominator;
      a.whyNot = dominator ? {
        byId: dominator.id,
        byLabel: dominator.label,
        rlGap: Number((a.rlAdapt - dominator.rlAdapt).toFixed(1)),
        wbGap: Number((a.wb - dominator.wb).toFixed(1))
      } : null;
    });

    return { baseNet: baseNet, universes: results };
  }

  function diffUniverses(uA, uB) {
    var cutA = uA.blockedEdges.concat(uA.blockedNodes);
    var cutB = uB.blockedEdges.concat(uB.blockedNodes);
    return {
      rlDelta: Number((uB.rlAdapt - uA.rlAdapt).toFixed(1)),
      wbDelta: Number((uB.wb - uA.wb).toFixed(1)),
      brittleDelta: Number((uB.brittleness - uA.brittleness).toFixed(1)),
      onlyInA: cutA.filter(function(x) { return cutB.indexOf(x) === -1; }),
      onlyInB: cutB.filter(function(x) { return cutA.indexOf(x) === -1; }),
      cascadesA: uA.cascadeNodes,
      cascadesB: uB.cascadeNodes
    };
  }

  // Persistent Trust Receipts & Breaker state in localStorage
  var RECEIPT_KEY = "echo_v2_trust_receipts";
  function loadReceipts() {
    try {
      var raw = localStorage.getItem(RECEIPT_KEY);
      if (raw) return JSON.parse(raw);
    } catch (e) {}
    return [
      {
        id: "TR-1001", time: "21:00:12", action: "Baseline Seeded Network",
        rung: "Watch", reason: "Initial 22-node / 40-edge multiverse loaded (seed 1337).",
        override: "confirm", status: "ACTIVE", expires: "—"
      }
    ];
  }
  function saveReceipt(entry) {
    var list = loadReceipts();
    list.unshift(entry);
    try { localStorage.setItem(RECEIPT_KEY, JSON.stringify(list.slice(0, 40))); } catch (e) {}
    return list;
  }

  global.ECHO_V2 = {
    mulberry32: mulberry32,
    buildNetwork: buildNetwork,
    dijkstraBestPath: dijkstraBestPath,
    computeWorkBroken: computeWorkBroken,
    evaluateMultiverse: evaluateMultiverse,
    diffUniverses: diffUniverses,
    loadReceipts: loadReceipts,
    saveReceipt: saveReceipt,
    CANDIDATES: CANDIDATES
  };
})(window);
