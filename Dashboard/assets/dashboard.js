(function runAgentHQ() {
  "use strict";

  const seed = window.HQ_SEED;
  const logic = window.HQ_LOGIC;
  if (!seed || !logic) {
    document.body.textContent = "Agent HQ could not start: seed or production logic is missing.";
    return;
  }

  const clone = (value) => JSON.parse(JSON.stringify(value));
  const esc = (value) => String(value == null ? "" : value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
  const safeColor = (value) => /^#[0-9a-f]{6}$/i.test(String(value || "")) ? value : "#3cb4fd";
  const cssEscape = (value) => {
    const raw = String(value || "");
    if (window.CSS && typeof window.CSS.escape === "function") return window.CSS.escape(raw);
    return raw.replace(/[^a-zA-Z0-9_-]/g, (character) => `\\${character}`);
  };
  const money = (value) => `$${Number(value || 0).toFixed(2)}`;
  const byId = (id) => document.getElementById(id);
  const addDays = logic.addDays;
  const today = seed.settings.currentDate;
  const storageKey = seed.settings.storageKey;

  function safeUrl(value, addScheme) {
    const raw = String(value || "").trim();
    if (!raw) return "#";
    try {
      const candidate = addScheme && !/^https?:\/\//i.test(raw) ? `https://${raw}` : raw;
      const parsed = new URL(candidate);
      return ["http:", "https:"].includes(parsed.protocol) ? parsed.href : "#";
    } catch (_error) {
      return "#";
    }
  }

  function formatDate(value) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(String(value || ""))) return value || "-";
    const date = new Date(`${value}T12:00:00Z`);
    return new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric" }).format(date);
  }

  function uniqueId(prefix, name) {
    const base = String(name || prefix)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "") || prefix;
    const used = new Set([
      ...state.projects.map((project) => project.id),
      ...Object.keys(state.agents),
      ...state.sites.map((site) => site.id)
    ]);
    let id = `${prefix}-${base}`;
    let index = 2;
    while (used.has(id)) id = `${prefix}-${base}-${index++}`;
    return id;
  }

  function normalizeState(raw) {
    const next = raw && typeof raw === "object" ? raw : clone(seed);
    next.settings = next.settings && typeof next.settings === "object" ? next.settings : clone(seed.settings);
    next.settings.navOrder = logic.normalizeNavOrder(next.settings.navOrder, logic.DEFAULT_NAV_ORDER);
    next.settings.homeView = logic.normalizeHomeView(next.settings.homeView, next.settings.navOrder);
    return next;
  }

  function loadState() {
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey));
      if (saved && saved.schemaVersion === seed.schemaVersion) return normalizeState(saved);
    } catch (_error) {
      // A local file may not receive storage permission. The prototype still works in memory.
    }
    return normalizeState(clone(seed));
  }

  let state = loadState();

  function persistState() {
    try {
      localStorage.setItem(storageKey, JSON.stringify(state));
    } catch (_error) {
      // Do not block the UI when local storage is unavailable.
    }
  }

  function templateById(id) {
    return state.templates.find((template) => template.id === id);
  }

  function projectById(id) {
    return state.projects.find((project) => project.id === id);
  }

  function stageIndexForAgent(agent) {
    const stage = agent.stage === "Preview / Production" ? "Preview" : agent.stage;
    return state.stages.indexOf(stage);
  }

  const stageAgentIds = {
    1: "scout",
    2: "curator",
    3: "samurai",
    4: "draftsman",
    5: "inspector",
    6: "shipwright",
    8: "shipwright"
  };

  function readiness(project) {
    const checks = [
      Boolean(project.name),
      safeUrl(project.url) !== "#" || Boolean(project.sourceBrief),
      Boolean(project.mainArea),
      Boolean(project.niche),
      Boolean(project.templateId),
      Boolean(project.phone),
      Boolean(project.email),
      Array.isArray(project.services) && project.services.length > 0,
      Array.isArray(project.serviceAreas) && project.serviceAreas.length >= 3,
      Boolean(project.logoPath),
      Boolean(project.photoPath),
      Boolean(project.photoPermission),
      Boolean(project.formDestination),
      Boolean(project.approvalContact)
    ];
    return Math.round(checks.filter(Boolean).length / checks.length * 100);
  }

  function progress(project) {
    const last = state.stages.length - 1;
    return Math.max(0, Math.min(100, Math.round(Number(project.stage || 0) / last * 100)));
  }

  function activeBlockers(project) {
    return (project.blockers || []).filter((blocker) => Number(blocker.gate) <= Number(project.stage) + 1);
  }

  function projectStatus(project) {
    if (project.status === "production") return ["live", "Production"];
    if (project.status === "rejected") return ["rejected", "Not approved"];
    if (project.status === "blocked" || activeBlockers(project).some((blocker) => blocker.severity === "critical")) return ["blocked", "Blocked"];
    if (project.status === "draft") return ["queued", "Draft"];
    if (project.status === "queued") return ["queued", "Queued"];
    if (project.status === "review") return ["pending", "Pending review"];
    return ["working", "Active"];
  }

  function agentStatus(agent) {
    const map = {
      working: ["working", "Working"],
      idle: ["idle", "Idle"],
      input: ["input", "Needs input"],
      blocked: ["blocked", "Blocked"],
      disabled: ["blocked", "Disabled"]
    };
    return map[agent.status] || ["idle", "Unknown"];
  }

  function templateStatus(template) {
    if (template.buildReady) return ["ready", "Production ready"];
    if (template.status === "reference") return ["reference", "Reference only"];
    return ["spec", "Specification only"];
  }

  function toast(message, kind) {
    const element = document.createElement("div");
    element.className = `toast${kind ? ` ${kind}` : ""}`;
    element.textContent = message;
    byId("toasts").appendChild(element);
    window.setTimeout(() => element.remove(), 4300);
  }

  const titles = {
    dashboard: ["Dashboard", "Daily capacity, blockers, cost and quality"],
    projects: ["Production", "Projects moving through explicit contractor website gates"],
    templates: ["Templates", "Versioned website blueprints and their readiness contracts"],
    agents: ["Agents", "Inputs, outputs, pass gates, SOPs, connections and runs"],
    pipeline: ["Pipeline", "The canonical preview-before-approval production flow"],
    websites: ["Websites", "Preview review, revision history and production publishing"]
  };

  function navLayoutIsCustom() {
    const order = state.settings.navOrder.join(",");
    const defaults = logic.DEFAULT_NAV_ORDER.join(",");
    return order !== defaults || state.settings.homeView !== "dashboard";
  }

  function renderNav() {
    const list = byId("navList");
    if (!list) return;
    state.settings.navOrder = logic.normalizeNavOrder(state.settings.navOrder, logic.DEFAULT_NAV_ORDER);
    state.settings.homeView = logic.normalizeHomeView(state.settings.homeView, state.settings.navOrder);
    state.settings.navOrder.forEach((viewName) => {
      const item = list.querySelector(`[data-nav-item="${cssEscape(viewName)}"]`);
      if (item) list.appendChild(item);
    });
    document.querySelectorAll(".nav-pin").forEach((pin) => {
      const isHome = pin.dataset.homeView === state.settings.homeView;
      pin.setAttribute("aria-pressed", isHome ? "true" : "false");
      pin.title = isHome ? "Home dashboard" : "Open this first";
    });
    const reset = byId("navReset");
    if (reset) reset.hidden = !navLayoutIsCustom();
  }

  function setHomeView(viewName) {
    if (!titles[viewName]) return;
    state.settings.homeView = viewName;
    persistState();
    renderNav();
    toast(`${titles[viewName][0]} opens first.`);
  }

  function resetNavLayout() {
    state.settings.navOrder = logic.DEFAULT_NAV_ORDER.slice();
    state.settings.homeView = "dashboard";
    persistState();
    renderNav();
    toast("Dashboard order restored.");
  }

  function moveNavBy(viewName, offset) {
    const fromIndex = state.settings.navOrder.indexOf(viewName);
    if (fromIndex < 0) return;
    const nextOrder = logic.moveNavItem(state.settings.navOrder, fromIndex, fromIndex + offset);
    if (nextOrder.join(",") === state.settings.navOrder.join(",")) return;
    state.settings.navOrder = nextOrder;
    persistState();
    renderNav();
  }

  function dropTargetIndex(clientY) {
    const items = [...document.querySelectorAll("#navList .nav-item")];
    for (let index = 0; index < items.length; index += 1) {
      const rect = items[index].getBoundingClientRect();
      if (clientY < rect.top + rect.height / 2) return index;
    }
    return items.length - 1;
  }

  function go(viewName) {
    if (!titles[viewName]) return;
    document.querySelectorAll("#nav button[data-view]").forEach((button) => {
      const active = button.dataset.view === viewName;
      button.classList.toggle("on", active);
      if (active) button.setAttribute("aria-current", "page");
      else button.removeAttribute("aria-current");
    });
    document.querySelectorAll("#navList .nav-item").forEach((item) => {
      item.classList.toggle("on", item.dataset.navItem === viewName);
    });
    document.querySelectorAll(".view").forEach((view) => view.classList.toggle("on", view.id === `view-${viewName}`));
    byId("pageTitle").textContent = titles[viewName][0];
    byId("pageCrumb").textContent = titles[viewName][1];
    try {
      history.replaceState(null, "", `#${viewName}`);
    } catch (_error) {
      // Some locked-down file:// contexts prohibit History API writes.
    }
    if (viewName === "pipeline") {
      requestAnimationFrame(() => {
        if (!pipelineFitted) {
          fitPipeline();
          pipelineFitted = true;
        }
        renderPipelineEdges();
      });
    }
  }

  function renderBadges() {
    byId("projectBadge").textContent = state.projects.filter((project) => project.status !== "production").length;
    byId("templateBadge").textContent = state.templates.length;
    byId("agentBadge").textContent = Object.keys(state.agents).length;
    byId("siteBadge").textContent = state.sites.length;
  }

  function renderDashboardTiles() {
    const plannedToday = state.projects.filter((project) => project.scheduledFor === today && project.slot).length;
    const queued = state.projects.filter((project) => project.status === "queued").length;
    const blocked = state.projects.filter((project) => activeBlockers(project).some((item) => item.severity === "critical") || project.status === "blocked").length;
    const readyTemplates = state.templates.filter((template) => template.buildReady).length;
    const siteCosts = state.sites.map((site) => Number(site.cost || 0));
    const averageCost = siteCosts.length ? siteCosts.reduce((sum, cost) => sum + cost, 0) / siteCosts.length : 0;
    const inspector = state.agents.inspector;
    const completedQa = (inspector.recentRuns || []).filter((run) => ["passed", "failed"].includes(run.result));
    const qaPassed = completedQa.filter((run) => run.result === "passed").length;
    const qaRate = completedQa.length ? Math.round(qaPassed / completedQa.length * 100) : 0;
    const tiles = [
      ["Protected production slots", `${plannedToday}/${state.settings.dailyTarget}`, plannedToday === state.settings.dailyTarget ? "Today's plan is full" : "Open capacity remains", plannedToday === state.settings.dailyTarget ? "good" : ""],
      ["Daily throughput target", `${state.settings.dailyTarget}/day`, "Scale comes from stable templates + hard gates", ""],
      ["Queued next", String(queued), queued ? "Overflow is not forced into today's WIP" : "No overflow", queued ? "" : "good"],
      ["Human blockers", String(blocked), blocked ? "Resolve before the affected gate" : "No critical blockers", blocked ? "bad" : "good"],
      ["QA first-pass", `${qaRate}%`, `${completedQa.length} completed sample run${completedQa.length === 1 ? "" : "s"}`, qaRate >= 90 ? "good" : ""],
      ["Templates build-ready", `${readyTemplates}/${state.templates.length}`, readyTemplates ? "Versioned templates can enter Build" : "Executable template packages are missing", readyTemplates ? "good" : "bad"],
      ["Average build cost", money(averageCost), "Tokens + data APIs from site records", ""],
      ["Active production WIP", String(state.projects.filter((project) => !["draft", "queued", "production"].includes(project.status)).length), "Drafts and future work stay outside WIP", ""]
    ];
    byId("dashboardTiles").innerHTML = tiles.map(([label, value, foot, kind]) => `
      <article class="tile">
        <div class="tile-label">${esc(label)}</div>
        <div class="tile-value">${esc(value)}</div>
        <div class="tile-foot ${esc(kind)}">${esc(foot)}</div>
      </article>`).join("");
  }

  function renderTodayPlan() {
    const todayProjects = state.projects
      .filter((project) => project.scheduledFor === today && project.slot)
      .sort((a, b) => a.slot - b.slot);
    const rows = [];
    for (let slot = 1; slot <= state.settings.dailyTarget; slot += 1) {
      const project = todayProjects.find((item) => item.slot === slot);
      if (!project) {
        rows.push(`<tr><td><span class="slot">${slot}</span></td><td colspan="5" class="cell-sub">Open protected slot</td></tr>`);
        continue;
      }
      const template = templateById(project.templateId);
      const blockers = activeBlockers(project);
      rows.push(`<tr>
        <td><span class="slot">${slot}</span></td>
        <td><div class="cell-main">${esc(project.name)}</div><div class="cell-sub">${esc(project.mainArea)}</div></td>
        <td><div>${esc(template ? template.name : "Missing template")}</div><div class="cell-sub">${esc(template ? template.version : "-")}</div></td>
        <td><span class="chip">${esc(state.stages[project.stage] || "Unknown")}</span></td>
        <td><span class="pill ${blockers.length ? "warning" : "working"}"><span class="status-dot"></span>${readiness(project)}%${blockers.length ? ` - ${blockers.length} gate item${blockers.length === 1 ? "" : "s"}` : ""}</span></td>
        <td>${esc(formatDate(project.dueDate))}</td>
      </tr>`);
    }
    byId("todayTbody").innerHTML = rows.join("");
  }

  function renderStageLoad() {
    const ids = ["scout", "curator", "samurai", "draftsman", "inspector", "shipwright"];
    byId("stageLoad").innerHTML = ids.map((id) => {
      const agent = state.agents[id];
      if (!agent) return "";
      const load = state.projects.filter((project) => stageAgentIds[project.stage] === id && !["draft", "queued", "production"].includes(project.status)).length;
      const capacity = Math.max(1, Number(agent.maxConcurrent || 1));
      const ratio = load / capacity;
      const width = Math.min(100, Math.round(ratio * 100));
      const klass = ratio > 1 ? "bad" : ratio === 1 ? "warn" : "";
      return `<div class="stage-row">
        <span>${esc(agent.name)}</span>
        <div class="bar" aria-label="${esc(agent.name)} load ${load} of ${capacity}"><i class="${klass}" style="width:${width}%"></i></div>
        <span class="num">${load}/${capacity}</span>
      </div>`;
    }).join("");
  }

  function renderBlockers() {
    const items = state.projects.flatMap((project) => activeBlockers(project).map((blocker) => ({ project, blocker })))
      .sort((a, b) => (a.blocker.severity === "critical" ? -1 : 1) - (b.blocker.severity === "critical" ? -1 : 1));
    byId("blockerList").innerHTML = items.length ? items.slice(0, 6).map(({ project, blocker }) => `
      <div class="blocker-item">
        <span class="blocker-icon">!</span>
        <div><b>${esc(project.name)} - ${esc(state.stages[blocker.gate] || "Gate")}</b><span>${esc(blocker.text)}</span></div>
      </div>`).join("") : `<div class="empty-state">No active human blockers.</div>`;
  }

  function renderCostTable() {
    const statusMap = {
      pending: ["pending", "Pending review"],
      rejected: ["rejected", "Not approved"],
      revision: ["queued", "Revision"],
      approved: ["approved", "Approved"],
      live: ["live", "Production"]
    };
    byId("costTbody").innerHTML = state.sites.slice(0, 5).map((site) => {
      const project = projectById(site.projectId);
      const token = project ? Number(project.tokenCost || 0) : Number(site.cost || 0) * 0.72;
      const data = project ? Number(project.dataCost || 0) : Number(site.cost || 0) - token;
      const status = statusMap[site.status] || ["pending", site.status];
      return `<tr>
        <td><div class="cell-main">${esc(site.client)}</div><div class="cell-sub">${esc(site.environment)}</div></td>
        <td class="num">${money(token)}</td><td class="num">${money(data)}</td><td class="num">${money(site.cost)}</td>
        <td><span class="pill ${status[0]}"><span class="status-dot"></span>${esc(status[1])}</span></td>
      </tr>`;
    }).join("");
  }

  function renderDashboard() {
    renderDashboardTiles();
    renderTodayPlan();
    renderStageLoad();
    renderBlockers();
    renderCostTable();
  }

  function renderProjects() {
    const query = String(byId("projectSearch").value || "").trim().toLowerCase();
    const projects = state.projects.filter((project) => {
      const template = templateById(project.templateId);
      return !query || [project.name, project.mainArea, project.niche, template && template.name, project.status]
        .filter(Boolean).join(" ").toLowerCase().includes(query);
    });
    const counts = {
      active: state.projects.filter((project) => project.status === "active").length,
      blocked: state.projects.filter((project) => project.status === "blocked" || activeBlockers(project).some((blocker) => blocker.severity === "critical")).length,
      queued: state.projects.filter((project) => project.status === "queued").length,
      draft: state.projects.filter((project) => project.status === "draft").length,
      review: state.projects.filter((project) => ["review", "rejected"].includes(project.status)).length,
      production: state.projects.filter((project) => project.status === "production").length
    };
    byId("queueSummary").innerHTML = [
      ["working", `${counts.active} active`],
      ["blocked", `${counts.blocked} blocked`],
      ["queued", `${counts.queued} queued`],
      ["queued", `${counts.draft} drafts`],
      ["pending", `${counts.review} in review`],
      ["live", `${counts.production} production`]
    ].map(([klass, text]) => `<span class="pill ${klass}"><span class="status-dot"></span>${esc(text)}</span>`).join("");

    byId("projectGrid").innerHTML = projects.map((project) => {
      const template = templateById(project.templateId);
      const blockers = activeBlockers(project);
      const [statusClass, statusLabel] = projectStatus(project);
      const percent = progress(project);
      const currentAgentId = stageAgentIds[project.stage];
      return `<article class="proj">
        <div class="proj-top">
          <div><h3>${esc(project.name)}</h3><p>${esc(project.niche)} - ${esc(project.mainArea)}${project.cycle > 1 ? ` - revision cycle ${project.cycle}` : ""}${project.externalFixture ? " - imported demo fixture" : ""}</p></div>
          <span class="pill ${statusClass}"><span class="status-dot"></span>${esc(statusLabel)}</span>
        </div>
        <div class="proj-meta">
          <div class="meta-box"><span>Template / mode</span><b>${esc(template ? `${template.name} @ ${template.version}` : "Missing")} - ${esc(project.mode === "full" ? "Full site" : "5-page mockup")}</b></div>
          <div class="meta-box"><span>Priority / due</span><b>${esc(project.priority)} - ${esc(formatDate(project.dueDate))}</b></div>
          <div class="meta-box"><span>Readiness</span><b>${readiness(project)}%</b></div>
        </div>
        <div class="progress">
          <div class="progress-line"><span>${esc(state.stages[project.stage] || "Unknown")} - ${esc(project.agent || "Unassigned")}</span><b>${percent}%</b></div>
          <div class="progress-track"><i style="width:${percent}%"></i></div>
          <div class="gate-track">${state.stages.map((_stage, index) => `<i class="${index < project.stage ? "hit" : index === project.stage ? "now" : ""}" title="${esc(state.stages[index])}"></i>`).join("")}</div>
        </div>
        ${blockers.length ? `<div class="blocker-box"><b>${blockers.length} active gate item${blockers.length === 1 ? "" : "s"}</b><br>${esc(blockers[0].text)}</div>` : ""}
        <div class="proj-foot">
          <span class="cell-sub">Scheduled ${esc(formatDate(project.scheduledFor))}${project.slot ? ` - slot ${project.slot}` : ""} - spend ${money(project.spend)}</span>
          <span class="right"></span>
          ${template ? `<button type="button" class="btn ghost sm" data-template-inspect="${esc(template.id)}">Template</button>` : ""}
          ${currentAgentId && state.agents[currentAgentId] ? `<button type="button" class="btn sm" data-agent-open="${esc(currentAgentId)}">Open ${esc(state.agents[currentAgentId].name)}</button>` : ""}
        </div>
      </article>`;
    }).join("") || `<div class="empty-state">No projects match this search.</div>`;
  }

  function renderTemplates() {
    byId("templateGrid").innerHTML = state.templates.map((template) => {
      const [statusClass, statusLabel] = templateStatus(template);
      const cardClass = template.buildReady ? "" : template.status === "reference" ? " reference-only" : " not-ready";
      const checks = template.checks || {};
      return `<article class="template-card${cardClass}">
        <div class="template-top">
          <div><h3>${esc(template.name)}</h3><p>${esc(template.description)}</p></div>
          <span class="pill ${statusClass}"><span class="status-dot"></span>${esc(statusLabel)}</span>
        </div>
        <div class="template-meta">
          <div class="meta-box"><span>Version</span><b>${esc(template.version)}</b></div>
          <div class="meta-box"><span>Scope</span><b>${esc(template.pages)} pages / ${esc(template.sections)} sections</b></div>
          <div class="meta-box"><span>Niche</span><b>${esc(template.niche)}</b></div>
        </div>
        <div class="template-checks">
          <span class="${checks.structure ? "" : "no"}">Structure spec</span>
          <span class="${checks.photoMap ? "" : "no"}">Photo map</span>
          <span class="${checks.generator ? "" : "no"}">Generator</span>
          <span class="${checks.validator ? "" : "no"}">Validator</span>
          <span class="${checks.responsiveQA ? "" : "no"}">Responsive QA</span>
          <span class="${checks.regression ? "" : "no"}">Regression fixture</span>
        </div>
        <div class="blocker-box">${esc(template.readinessReason)}</div>
        <div class="template-foot">
          <span class="cell-sub">${esc(template.source)}</span>
          <span class="right"></span>
          <button type="button" class="btn ghost sm" data-template-inspect="${esc(template.id)}">Inspect</button>
          <button type="button" class="btn sm" data-template-use="${esc(template.id)}">Use for planning</button>
        </div>
      </article>`;
    }).join("");
  }

  function agentLoad(id) {
    return state.projects.filter((project) => stageAgentIds[project.stage] === id && !["queued", "production"].includes(project.status)).length;
  }

  function renderAgents() {
    byId("agentsTbody").innerHTML = Object.entries(state.agents).map(([id, agent]) => {
      const color = safeColor(agent.color);
      const [statusClass, statusLabel] = agentStatus(agent);
      const load = agentLoad(id);
      const capacity = Math.max(1, Number(agent.maxConcurrent || 1));
      return `<tr class="clickable" tabindex="0" role="button" data-agent-open="${esc(id)}" aria-label="Inspect ${esc(agent.name)}">
        <td><div class="with-avatar"><span class="agent-avatar" style="color:${color};background:${color}22">${esc(agent.name.slice(0, 1))}</span><div><div class="cell-main">${esc(agent.name)}</div><div class="cell-sub">${esc(agent.role)}</div></div></div></td>
        <td><span class="chip">${esc(agent.stage)}</span></td>
        <td><div class="cell-sub" style="color:var(--ink-2)">${esc(agent.task)}</div></td>
        <td><div>${esc(agent.model)}</div><div class="cell-sub">${esc(agent.source)}</div></td>
        <td><span class="pill ${load >= capacity ? "warning" : "working"}">${load}/${capacity} runs</span><div class="cell-sub">avg ${esc(agent.avgMinutes)} min</div></td>
        <td class="num">${money(agent.spend)}</td>
        <td><span class="pill ${statusClass}"><span class="status-dot"></span>${esc(statusLabel)}</span></td>
      </tr>`;
    }).join("");
  }

  let drawerAgentId = null;
  let drawerDraft = null;

  function listHtml(items) {
    return `<ul>${(items || []).map((item) => `<li>${esc(item)}</li>`).join("")}</ul>`;
  }

  function renderAgentContract() {
    if (!drawerDraft) return;
    byId("agentContract").innerHTML = `<div class="contract-grid">
      <section class="contract-card"><h3>Required inputs</h3>${listHtml(drawerDraft.requiredInputs)}</section>
      <section class="contract-card"><h3>Deliverables</h3>${listHtml(drawerDraft.outputs)}</section>
      <section class="contract-card"><h3>Pass gate</h3>${listHtml(drawerDraft.passGate)}</section>
      <section class="contract-card"><h3>Escalate - never guess</h3>${listHtml(drawerDraft.escalation)}</section>
      <section class="contract-card full"><h3>Handoff contract</h3><div class="handoff-line">
        ${(drawerDraft.dependsOn || []).map((item) => `<span class="chip">Needs: ${esc(item)}</span>`).join("")}
        ${(drawerDraft.handsTo || []).map((item) => `<span class="chip">Hands to: ${esc(item)}</span>`).join("")}
      </div></section>
    </div>`;
  }

  function renderAgentFiles() {
    byId("agentFiles").innerHTML = (drawerDraft.files || []).map((file, index) => `
      <div class="file-row">
        <span class="file-icon">${esc(file.type || "FILE")}</span>
        <div><b>${esc(file.name)}</b><span>${esc(file.size || "unknown")} - ${file.available === false ? "missing" : "reference available"}</span></div>
        <button type="button" class="remove-btn" data-remove-file="${index}" aria-label="Remove ${esc(file.name)}">x</button>
      </div>`).join("") || `<div class="empty-state">No knowledge references.</div>`;
  }

  function renderAgentScripts() {
    byId("agentScripts").innerHTML = (drawerDraft.scripts || []).map((script, index) => `
      <details class="script-row" data-script-index="${index}">
        <summary>${esc(script.name || "untitled-script")}<span>${esc(script.state || "reference")}</span></summary>
        <div class="script-fields">
          <input data-script-field="name" value="${esc(script.name || "")}" aria-label="Script name">
          <input data-script-field="language" value="${esc(script.language || "")}" aria-label="Script language">
          <button type="button" class="remove-btn" data-remove-script="${index}" aria-label="Remove script">x</button>
          <textarea data-script-field="code" spellcheck="false" aria-label="Script reference">${esc(script.code || "")}</textarea>
        </div>
      </details>`).join("") || `<div class="empty-state">No script references.</div>`;
  }

  function renderAgentApis() {
    byId("agentApis").innerHTML = (drawerDraft.apis || []).map((api, index) => `
      <div class="api-row" data-api-index="${index}">
        <span class="file-icon">API</span>
        <div>
          <input data-api-field="name" value="${esc(api.name || "")}" aria-label="Connection name">
          <input data-api-field="env" value="${esc(api.env || "")}" aria-label="Environment variable reference" style="margin-top:5px;font-family:var(--mono);font-size:11px">
          <span>${esc(api.status || "reference only")}</span>
        </div>
        <button type="button" class="switch${api.enabled ? " on" : ""}" role="switch" aria-checked="${api.enabled ? "true" : "false"}" data-toggle-api="${index}" aria-label="Toggle ${esc(api.name || "connection")}"></button>
        <button type="button" class="remove-btn" data-remove-api="${index}" aria-label="Remove ${esc(api.name || "connection")}">x</button>
      </div>`).join("") || `<div class="empty-state">No connection references.</div>`;
  }

  function renderAgentRuns() {
    byId("agentRuns").innerHTML = (drawerDraft.recentRuns || []).map((run) => {
      const resultClass = run.result === "passed" || run.result.includes("passed") ? "working" : run.result === "running" ? "pending" : run.result.includes("input") ? "warning" : "blocked";
      return `<div class="run-row"><span class="file-icon">RUN</span><div><b>${esc(run.project)}</b><span>${esc(run.time)} - ${money(run.cost)}</span></div><span class="pill ${resultClass}">${esc(run.result)}</span></div>`;
    }).join("") || `<div class="empty-state">No run history.</div>`;
  }

  function renderAgentDrawer() {
    const agent = drawerDraft;
    const color = safeColor(agent.color);
    byId("drawerAvatar").style.color = color;
    byId("drawerAvatar").style.background = `${color}22`;
    byId("drawerAvatar").textContent = agent.name.slice(0, 1);
    byId("drawerTitle").textContent = agent.name;
    byId("drawerRole").textContent = `${agent.role} - ${agent.stage}`;
    byId("drawerStats").innerHTML = [
      ["Now", agent.task],
      ["Spend", money(agent.spend)],
      ["Runs", agent.runs],
      ["Avg runtime", `${agent.avgMinutes} min`],
      ["Version", agent.version]
    ].map(([label, value]) => `<div class="drawer-stat"><span>${esc(label)}</span><b title="${esc(value)}">${esc(value)}</b></div>`).join("");
    byId("agentSop").value = agent.sop || "";
    byId("agentModel").innerHTML = state.models.map((model) => `<option${model === agent.model ? " selected" : ""}>${esc(model)}</option>`).join("");
    byId("agentSource").innerHTML = (agent.sources || [agent.source]).map((source) => `<option${source === agent.source ? " selected" : ""}>${esc(source)}</option>`).join("");
    byId("agentMaxConcurrent").value = agent.maxConcurrent || 1;
    byId("agentVersion").value = agent.version || "";
    renderAgentContract();
    renderAgentFiles();
    renderAgentScripts();
    renderAgentApis();
    renderAgentRuns();
  }

  function setDrawerTab(tab) {
    document.querySelectorAll("#drawerTabs [data-tab]").forEach((button) => {
      const active = button.dataset.tab === tab;
      button.classList.toggle("on", active);
      button.setAttribute("aria-selected", active ? "true" : "false");
    });
    document.querySelectorAll(".tabpane").forEach((pane) => pane.classList.toggle("on", pane.id === `tab-${tab}`));
  }

  function openAgentDrawer(id) {
    const agent = state.agents[id];
    if (!agent) return;
    drawerAgentId = id;
    drawerDraft = clone(agent);
    renderAgentDrawer();
    setDrawerTab("contract");
    byId("agentDrawer").classList.add("on");
    byId("agentDrawer").setAttribute("aria-hidden", "false");
    byId("drawerScrim").classList.add("on");
    requestAnimationFrame(() => byId("agentDrawer").querySelector("button")?.focus());
  }

  function closeAgentDrawer() {
    byId("agentDrawer").classList.remove("on");
    byId("agentDrawer").setAttribute("aria-hidden", "true");
    byId("drawerScrim").classList.remove("on");
    drawerAgentId = null;
    drawerDraft = null;
  }

  function collectDrawerScripts() {
    return [...document.querySelectorAll("#agentScripts [data-script-index]")].map((row) => ({
      name: row.querySelector('[data-script-field="name"]').value.trim() || "untitled-script",
      language: row.querySelector('[data-script-field="language"]').value.trim() || "txt",
      state: drawerDraft.scripts[Number(row.dataset.scriptIndex)]?.state || "reference only",
      code: row.querySelector('[data-script-field="code"]').value
    }));
  }

  function collectDrawerApis() {
    return [...document.querySelectorAll("#agentApis [data-api-index]")].map((row) => ({
      name: row.querySelector('[data-api-field="name"]').value.trim() || "Unnamed connection",
      env: row.querySelector('[data-api-field="env"]').value.trim() || "ENV_VAR_REQUIRED",
      enabled: row.querySelector("[data-toggle-api]").classList.contains("on"),
      status: drawerDraft.apis[Number(row.dataset.apiIndex)]?.status || "reference only"
    }));
  }

  function saveAgentDrawer() {
    if (!drawerAgentId || !drawerDraft) return;
    drawerDraft.sop = byId("agentSop").value;
    drawerDraft.model = byId("agentModel").value;
    drawerDraft.source = byId("agentSource").value;
    drawerDraft.maxConcurrent = Math.max(1, Math.min(10, Number(byId("agentMaxConcurrent").value || 1)));
    drawerDraft.version = byId("agentVersion").value.trim() || drawerDraft.version;
    drawerDraft.scripts = collectDrawerScripts();
    drawerDraft.apis = collectDrawerApis();
    state.agents[drawerAgentId] = drawerDraft;
    const name = drawerDraft.name;
    persistState();
    closeAgentDrawer();
    renderAll();
    toast(`${name} saved. Cancel now discards unsaved edits.`, "good");
  }

  function openModal(id) {
    const modal = byId(id);
    modal.classList.add("on");
    modal.setAttribute("aria-hidden", "false");
    requestAnimationFrame(() => modal.querySelector("input,select,textarea,button")?.focus());
  }

  function closeModal(id) {
    const modal = byId(id);
    modal.classList.remove("on");
    modal.setAttribute("aria-hidden", "true");
  }

  let projectStep = 1;

  function populateProjectSelects() {
    byId("projectNiche").innerHTML = state.niches.map((niche) => `<option>${esc(niche)}</option>`).join("");
    byId("projectTemplate").innerHTML = state.templates.map((template) => {
      const suffix = template.buildReady ? "Production ready" : template.status === "reference" ? "Reference only" : "Spec only";
      return `<option value="${esc(template.id)}">${esc(template.name)} - ${esc(suffix)}</option>`;
    }).join("");
  }

  function setProjectStep(step) {
    projectStep = Math.max(1, Math.min(3, step));
    document.querySelectorAll(".form-step").forEach((section) => section.classList.toggle("on", Number(section.dataset.step) === projectStep));
    document.querySelectorAll("[data-project-step]").forEach((button) => button.classList.toggle("on", Number(button.dataset.projectStep) === projectStep));
    document.querySelector('[data-action="project-back"]').classList.toggle("hidden", projectStep === 1);
    document.querySelector('[data-action="project-next"]').classList.toggle("hidden", projectStep === 3);
    document.querySelector('[data-action="create-project"]').classList.toggle("hidden", projectStep !== 3);
    const active = document.querySelector(`.form-step[data-step="${projectStep}"]`);
    requestAnimationFrame(() => active.querySelector("input,select,textarea")?.focus());
  }

  function resetProjectForm(templateId) {
    byId("projectForm").reset();
    byId("projectDue").value = addDays(today, 1);
    byId("projectTemplate").value = templateId && templateById(templateId) ? templateId : state.templates[0]?.id || "";
    byId("projectStep1Error").textContent = "";
    setProjectStep(1);
  }

  function openProjectModal(templateId) {
    populateProjectSelects();
    resetProjectForm(templateId);
    openModal("projectModal");
  }

  function validateProjectBasics(requireAll) {
    const name = byId("projectName");
    const fields = requireAll ? [name, byId("projectArea"), byId("projectNiche"), byId("projectTemplate")] : [name];
    for (const field of fields) {
      if (!field.value.trim() || !field.checkValidity()) {
        byId("projectStep1Error").textContent = requireAll ? "Complete the required business, market, category and template fields." : "Add a business name before saving the draft.";
        field.focus();
        return false;
      }
    }
    if (requireAll) {
      const url = byId("projectUrl");
      const sourceBrief = byId("projectSourceBrief");
      if ((url.value.trim() && !url.checkValidity()) || (!url.value.trim() && !sourceBrief.value.trim())) {
        byId("projectStep1Error").textContent = "Add a valid current website URL or a manual source brief.";
        (url.value.trim() ? url : sourceBrief).focus();
        return false;
      }
    }
    byId("projectStep1Error").textContent = "";
    return true;
  }

  function splitList(value) {
    return String(value || "").split(/[\n,]+/).map((item) => item.trim()).filter(Boolean);
  }

  function deriveProjectBlockers(project) {
    return logic.deriveProjectBlockers(project, templateById(project.templateId));
  }

  function nextProductionSlot() {
    return logic.nextProductionSlot(state.projects, today, state.settings.dailyTarget);
  }

  function projectFromForm(asDraft) {
    const formData = new FormData(byId("projectForm"));
    const name = String(formData.get("name") || "").trim();
    const plan = asDraft ? null : nextProductionSlot();
    const project = {
      id: uniqueId("prj", name),
      name,
      url: String(formData.get("url") || "").trim(),
      sourceBrief: String(formData.get("sourceBrief") || "").trim(),
      mainArea: String(formData.get("mainArea") || "").trim(),
      niche: String(formData.get("niche") || "Other contractor"),
      templateId: String(formData.get("templateId") || ""),
      mode: String(formData.get("mode") || "mockup"),
      stage: asDraft || !plan.today ? 0 : 1,
      status: asDraft ? "draft" : plan.today ? "active" : "queued",
      agent: asDraft || !plan.today ? "Intake" : "Scout",
      spend: 0,
      tokenCost: 0,
      dataCost: 0,
      cycle: 1,
      priority: String(formData.get("priority") || "Normal"),
      started: today,
      dueDate: String(formData.get("dueDate") || addDays(today, 1)),
      scheduledFor: asDraft ? "" : plan.date,
      slot: asDraft ? null : plan.slot,
      services: splitList(formData.get("services")),
      serviceAreas: splitList(formData.get("serviceAreas")),
      phone: String(formData.get("phone") || "").trim(),
      email: String(formData.get("email") || "").trim(),
      license: String(formData.get("license") || "").trim(),
      warranty: String(formData.get("warranty") || "").trim(),
      offer: String(formData.get("offer") || "").trim(),
      years: String(formData.get("years") || "").trim(),
      gbpUrl: String(formData.get("gbpUrl") || "").trim(),
      reviewsUrl: String(formData.get("reviewsUrl") || "").trim(),
      formDestination: String(formData.get("formDestination") || "").trim(),
      approvalContact: String(formData.get("approvalContact") || "").trim(),
      logoPath: String(formData.get("logoPath") || "").trim(),
      photoPath: String(formData.get("photoPath") || "").trim(),
      referenceUrl: String(formData.get("referenceUrl") || "").trim(),
      photoPermission: byId("projectPermission").checked,
      notes: String(formData.get("notes") || "").trim(),
      blockers: []
    };
    project.blockers = deriveProjectBlockers(project);
    if (project.blockers.some((blocker) => blocker.gate <= project.stage && blocker.severity === "critical")) project.status = "blocked";
    return project;
  }

  function saveProject(asDraft) {
    if (!validateProjectBasics(!asDraft)) return;
    const project = projectFromForm(asDraft);
    state.projects.unshift(project);
    persistState();
    closeModal("projectModal");
    renderAll();
    go("projects");
    if (asDraft) toast(`${project.name} saved as an intake draft.`, "good");
    else if (project.scheduledFor === today) toast(`${project.name} assigned to today's protected slot ${project.slot}; Scout can begin.`, "good");
    else toast(`${project.name} queued for ${formatDate(project.scheduledFor)}, slot ${project.slot}; today's three slots stay protected.`, "good");
  }

  let openTemplateId = null;

  function openTemplateModal(id) {
    const template = templateById(id);
    if (!template) return;
    openTemplateId = id;
    const [statusClass, statusLabel] = templateStatus(template);
    byId("templateModalTitle").textContent = template.name;
    byId("templateModalDescription").textContent = template.description;
    byId("templateModalBody").innerHTML = `
      <div class="template-detail-list">
        <div><span>Status</span><b><span class="pill ${statusClass}">${esc(statusLabel)}</span></b></div>
        <div><span>Version</span><b>${esc(template.version)}</b></div>
        <div><span>Scope</span><b>${esc(template.pages)} pages / ${esc(template.sections)} sections</b></div>
        <div><span>Source</span><b>${esc(template.source)}</b></div>
      </div>
      <div class="blocker-box">${esc(template.readinessReason)}</div>
      <div class="contract-grid" style="margin-top:12px">
        <section class="contract-card"><h3>Required project inputs</h3>${listHtml(template.requiredInputs)}</section>
        <section class="contract-card"><h3>Locked template rules</h3>${listHtml(template.lockedRules)}</section>
      </div>`;
    openModal("templateModal");
  }

  let rejectSiteId = null;

  function siteStatus(site) {
    const map = {
      pending: ["pending", "Pending review"],
      rejected: ["rejected", "Not approved"],
      revision: ["queued", "Revision in progress"],
      approved: ["approved", "Approved for production"],
      live: ["live", "Production"]
    };
    return map[site.status] || ["pending", site.status];
  }

  function renderSites() {
    byId("sitesTbody").innerHTML = state.sites.map((site) => {
      const [statusClass, statusLabel] = siteStatus(site);
      const link = safeUrl(site.domain, true);
      let actions = "";
      if (site.status === "pending") actions = `<button type="button" class="btn good sm" data-site-approve="${esc(site.id)}">Approve</button> <button type="button" class="btn bad sm" data-site-reject="${esc(site.id)}">Reject</button>`;
      if (site.status === "rejected") actions = `<button type="button" class="btn sm" data-site-recycle="${esc(site.id)}">Send to Build</button>`;
      if (site.status === "revision") actions = `<span class="cell-sub">Revision cycle active</span>`;
      if (site.status === "approved") actions = `<button type="button" class="btn primary sm" data-site-publish="${esc(site.id)}">Record external publish</button>`;
      if (site.status === "live") actions = `<span class="cell-sub">Verified live</span>`;
      const main = `<tr>
        <td><a class="site-link" href="${esc(link)}" target="_blank" rel="noopener noreferrer">${esc(site.domain)} ↗</a>${site.cycle > 1 ? `<div class="cell-sub">cycle ${site.cycle}</div>` : ""}${site.externalFixture ? `<div class="cell-sub">imported demo fixture</div>` : ""}</td>
        <td>${esc(site.client)}</td><td>${esc(site.environment)}</td><td>${esc(formatDate(site.date))}</td><td class="num">${money(site.cost)}</td>
        <td><span class="pill ${statusClass}"><span class="status-dot"></span>${esc(statusLabel)}</span></td>
        <td class="actions-col">${actions}</td>
      </tr>`;
      const note = site.note ? `<tr class="note-row"><td colspan="7"><b>Revision note:</b> ${esc(site.note)}</td></tr>` : "";
      return main + note;
    }).join("");
  }

  function approveSite(id) {
    const site = state.sites.find((item) => item.id === id);
    if (!site || site.status !== "pending") return;
    const project = projectById(site.projectId);
    const approvalBlocker = logic.approvalBlocker(project);
    if (approvalBlocker) {
      toast(`Approval blocked: ${approvalBlocker.text}`, "bad");
      return;
    }
    site.status = "approved";
    site.note = null;
    if (project) {
      project.stage = 8;
      project.status = "active";
      project.agent = "Shipwright";
    }
    persistState();
    renderAll();
    toast(`${site.client} approved. Shipwright may now run the production launch gate.`, "good");
  }

  function openRejectModal(id) {
    const site = state.sites.find((item) => item.id === id);
    if (!site) return;
    rejectSiteId = id;
    byId("rejectTitle").textContent = `Send ${site.client} back for revision`;
    byId("rejectNote").value = "";
    byId("rejectError").textContent = "";
    openModal("rejectModal");
  }

  function confirmReject() {
    const note = byId("rejectNote").value.trim();
    if (!note) {
      byId("rejectError").textContent = "A specific revision note is required.";
      byId("rejectNote").focus();
      return;
    }
    const site = state.sites.find((item) => item.id === rejectSiteId);
    if (!site) return;
    site.status = "rejected";
    site.note = note;
    const project = projectById(site.projectId);
    if (project) {
      project.stage = 7;
      project.status = "rejected";
      project.agent = "Approval";
      project.blockers = (project.blockers || []).filter((blocker) => blocker.gate !== 7);
      project.blockers.push({ gate: 7, severity: "critical", text: note });
    }
    persistState();
    closeModal("rejectModal");
    renderAll();
    toast(`${site.client} marked Not approved. The note is now a required revision gate.`, "bad");
  }

  function recycleSite(id) {
    const site = state.sites.find((item) => item.id === id);
    if (!site || site.status !== "rejected") return;
    const project = projectById(site.projectId);
    site.status = "revision";
    site.cycle += 1;
    if (project) {
      project.stage = 4;
      project.status = "active";
      project.agent = "Draftsman";
      project.cycle = site.cycle;
      project.notes = `${project.notes ? `${project.notes}\n` : ""}Revision cycle ${site.cycle}: ${site.note}`;
      project.blockers = deriveProjectBlockers(project);
      project.blockers.push({ gate: 4, severity: "critical", text: `Revision cycle ${site.cycle} requires: ${site.note}` });
      if (activeBlockers(project).some((blocker) => blocker.severity === "critical")) project.status = "blocked";
    }
    persistState();
    renderAll();
    go("projects");
    toast(`${site.client} entered revision cycle ${site.cycle} at Build with the written note attached.`, "good");
  }

  function publishSite(id) {
    const site = state.sites.find((item) => item.id === id);
    if (!site || site.status !== "approved") return;
    const project = projectById(site.projectId);
    const launchBlockers = project ? (project.blockers || []).filter((blocker) => blocker.severity === "critical") : [];
    if (launchBlockers.length) {
      toast(`Production blocked: ${launchBlockers[0].text}`, "bad");
      if (project) {
        project.status = "blocked";
        persistState();
        renderAll();
      }
      return;
    }
    site.status = "live";
    site.environment = "Production";
    site.date = today;
    if (project) {
      project.stage = 8;
      project.status = "production";
      project.agent = "Shipwright";
    }
    persistState();
    renderAll();
    toast(`${site.client} recorded as a verified production publish.`, "good");
  }

  function openAgentModal() {
    byId("newAgentName").value = "";
    byId("newAgentRole").value = "";
    byId("newAgentStage").innerHTML = state.stages.map((stage) => `<option>${esc(stage)}</option>`).join("");
    byId("newAgentModel").innerHTML = state.models.map((model) => `<option>${esc(model)}</option>`).join("");
    byId("agentModalError").textContent = "";
    openModal("agentModal");
  }

  function createAgent() {
    const name = byId("newAgentName").value.trim();
    const role = byId("newAgentRole").value.trim();
    if (!name || !role) {
      byId("agentModalError").textContent = "Name and role are required.";
      return;
    }
    const id = uniqueId("agent", name).replace(/^agent-/, "");
    state.agents[id] = {
      name,
      role,
      stage: byId("newAgentStage").value,
      color: "#64748b",
      task: "Disabled - contract review required",
      model: byId("newAgentModel").value,
      source: "Manual contract",
      sources: ["Manual contract"],
      spend: 0,
      runs: 0,
      status: "disabled",
      version: "draft-0.1",
      maxConcurrent: 1,
      avgMinutes: 0,
      lastRun: "Never",
      dependsOn: [],
      handsTo: [],
      requiredInputs: ["Define before enabling"],
      outputs: ["Define before enabling"],
      passGate: ["Define before enabling"],
      escalation: ["Any undefined input or output"],
      sop: "MISSION: Define this agent's exact scope before enabling it.",
      files: [],
      scripts: [],
      apis: [],
      recentRuns: []
    };
    persistState();
    closeModal("agentModal");
    renderAll();
    go("agents");
    toast(`${name} created disabled. Open it and complete the contract before use.`, "good");
  }

  let pipelinePan = { x: 24, y: 170 };
  let pipelineZoom = 0.58;
  let pipelineFitted = false;
  const world = byId("world");
  const wrap = byId("canvasWrap");
  const edgeSvg = byId("edgeSvg");
  const pop = byId("canvasPop");

  function applyPipelineView() {
    world.style.transform = `translate(${pipelinePan.x}px, ${pipelinePan.y}px) scale(${pipelineZoom})`;
    byId("zoomLabel").textContent = `${Math.round(pipelineZoom * 100)}%`;
  }

  function fitPipeline() {
    const width = wrap.clientWidth;
    const height = wrap.clientHeight;
    if (!width || !height || !state.pipeline.nodes.length) return;
    const xs = state.pipeline.nodes.map((node) => node.x);
    const ys = state.pipeline.nodes.map((node) => node.y);
    const minX = Math.min(...xs) - 40;
    const maxX = Math.max(...xs) + 240;
    const minY = Math.min(...ys) - 50;
    const maxY = Math.max(...ys) + 260;
    pipelineZoom = Math.min(1, Math.max(0.35, Math.min((width - 54) / (maxX - minX), (height - 54) / (maxY - minY))));
    pipelinePan.x = (width - (maxX - minX) * pipelineZoom) / 2 - minX * pipelineZoom;
    pipelinePan.y = (height - (maxY - minY) * pipelineZoom) / 2 - minY * pipelineZoom;
    applyPipelineView();
  }

  function zoomPipeline(delta) {
    closePipelinePop();
    pipelineZoom = Math.max(0.35, Math.min(1.5, pipelineZoom + delta));
    applyPipelineView();
  }

  function pipelineNodeBox(id) {
    const node = state.pipeline.nodes.find((item) => item.id === id);
    if (!node) return null;
    const element = world.querySelector(`.node[data-node-id="${cssEscape(id)}"]`);
    return { x: node.x, y: node.y, width: element ? element.offsetWidth : 180, height: element ? element.offsetHeight : 66 };
  }

  function createPipelineNode(node) {
    const element = document.createElement("div");
    element.className = `node${node.type === "agent" ? "" : ` ${node.type}`}`;
    element.style.left = `${node.x}px`;
    element.style.top = `${node.y}px`;
    element.dataset.nodeId = node.id;
    element.tabIndex = 0;
    element.setAttribute("role", "button");
    if (node.type === "agent") {
      const agent = state.agents[node.ref];
      if (!agent) {
        element.innerHTML = `<div class="node-name">Missing agent</div><div class="node-role">${esc(node.ref)}</div>`;
      } else {
        const color = safeColor(agent.color);
        const [klass, label] = agentStatus(agent);
        element.innerHTML = `<div class="with-avatar"><span class="agent-avatar" style="width:28px;height:28px;color:${color};background:${color}22">${esc(agent.name.slice(0, 1))}</span><div><div class="node-name">${esc(node.label || agent.name)}</div><div class="node-role">${esc(agent.role)}</div></div></div><div class="node-foot"><span class="chip">${esc(agent.model.replace("Claude ", ""))}</span><span class="pill ${klass}">${esc(label)}</span></div>`;
        element.setAttribute("aria-label", `Inspect ${node.label || agent.name}`);
      }
    } else if (node.type === "gate") {
      element.innerHTML = `<div class="node-name">${esc(node.label)}</div><div class="node-role">approve -> production - reject -> Build</div>`;
      element.setAttribute("aria-label", node.label);
    } else {
      element.innerHTML = `<div class="node-name">${esc(node.label)}</div>`;
      element.setAttribute("aria-label", `Edit step ${node.label}`);
    }
    attachPipelineNodeDrag(element, node);
    element.addEventListener("keydown", (event) => {
      if (!["Enter", " "].includes(event.key)) return;
      event.preventDefault();
      if (node.type === "agent" && state.agents[node.ref]) openAgentDrawer(node.ref);
      else {
        const rect = element.getBoundingClientRect();
        openPipelineStepMenu({ clientX: rect.left + rect.width / 2, clientY: rect.top + rect.height / 2 }, node);
      }
    });
    return element;
  }

  function renderPipelineNodes() {
    world.querySelectorAll(".node").forEach((element) => element.remove());
    state.pipeline.nodes.forEach((node) => world.appendChild(createPipelineNode(node)));
  }

  function renderPipelineEdges() {
    world.querySelectorAll(".edge-plus").forEach((element) => element.remove());
    let paths = "";
    state.pipeline.edges.forEach((edge, index) => {
      const from = pipelineNodeBox(edge.from);
      const to = pipelineNodeBox(edge.to);
      if (!from || !to) return;
      if (edge.kind === "reject") {
        const x1 = from.x + from.width / 2;
        const y1 = from.y + from.height;
        const x2 = to.x + to.width / 2;
        const y2 = to.y + to.height;
        const curveY = Math.max(y1, y2) + 115;
        paths += `<path d="M ${x1} ${y1} C ${x1} ${curveY}, ${x2} ${curveY}, ${x2} ${y2}" fill="none" stroke="var(--bad)" stroke-width="1.5" stroke-dasharray="6 5" marker-end="url(#arrowReject)"/><text x="${(x1 + x2) / 2}" y="${curveY - 14}" fill="var(--bad)" font-size="11" text-anchor="middle">not approved - revision cycle</text>`;
        return;
      }
      const x1 = from.x + from.width;
      const y1 = from.y + from.height / 2;
      const x2 = to.x;
      const y2 = to.y + to.height / 2;
      const bend = Math.max(45, (x2 - x1) / 2);
      paths += `<path d="M ${x1} ${y1} C ${x1 + bend} ${y1}, ${x2 - bend} ${y2}, ${x2} ${y2}" fill="none" stroke="var(--line-strong)" stroke-width="1.5" marker-end="url(#arrow)"/>`;
      const plus = document.createElement("button");
      plus.type = "button";
      plus.className = "edge-plus";
      plus.textContent = "+";
      plus.style.left = `${(x1 + x2) / 2}px`;
      plus.style.top = `${(y1 + y2) / 2}px`;
      plus.setAttribute("aria-label", "Insert a step on this connection");
      plus.addEventListener("click", (event) => {
        event.stopPropagation();
        openPipelineInsertMenu(event, index, (x1 + x2) / 2, (y1 + y2) / 2);
      });
      world.appendChild(plus);
    });
    edgeSvg.innerHTML = `<defs><marker id="arrow" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 L8 4 L0 8 z" fill="var(--line-strong)"/></marker><marker id="arrowReject" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 L8 4 L0 8 z" fill="var(--bad)"/></marker></defs>${paths}`;
  }

  function renderPipeline() {
    renderPipelineNodes();
    renderPipelineEdges();
    applyPipelineView();
  }

  function attachPipelineNodeDrag(element, node) {
    element.addEventListener("pointerdown", (event) => {
      event.stopPropagation();
      closePipelinePop();
      element.setPointerCapture(event.pointerId);
      const startX = event.clientX;
      const startY = event.clientY;
      const originX = node.x;
      const originY = node.y;
      let moved = false;
      const move = (moveEvent) => {
        const dx = (moveEvent.clientX - startX) / pipelineZoom;
        const dy = (moveEvent.clientY - startY) / pipelineZoom;
        if (Math.abs(dx) > 3 || Math.abs(dy) > 3) moved = true;
        node.x = originX + dx;
        node.y = originY + dy;
        element.style.left = `${node.x}px`;
        element.style.top = `${node.y}px`;
        renderPipelineEdges();
      };
      const up = (upEvent) => {
        element.removeEventListener("pointermove", move);
        element.removeEventListener("pointerup", up);
        persistState();
        if (!moved) {
          if (node.type === "agent" && state.agents[node.ref]) openAgentDrawer(node.ref);
          else openPipelineStepMenu(upEvent, node);
        }
      };
      element.addEventListener("pointermove", move);
      element.addEventListener("pointerup", up);
    });
  }

  world.addEventListener("pointerdown", (event) => {
    if (event.target.closest(".node") || event.target.closest(".edge-plus")) return;
    closePipelinePop();
    world.classList.add("panning");
    world.setPointerCapture(event.pointerId);
    const startX = event.clientX;
    const startY = event.clientY;
    const originX = pipelinePan.x;
    const originY = pipelinePan.y;
    const move = (moveEvent) => {
      pipelinePan.x = originX + moveEvent.clientX - startX;
      pipelinePan.y = originY + moveEvent.clientY - startY;
      applyPipelineView();
    };
    const up = () => {
      world.classList.remove("panning");
      world.removeEventListener("pointermove", move);
      world.removeEventListener("pointerup", up);
    };
    world.addEventListener("pointermove", move);
    world.addEventListener("pointerup", up);
  });

  function closePipelinePop() {
    pop.classList.remove("on");
  }

  function placePipelinePop(event) {
    const rect = wrap.getBoundingClientRect();
    const left = Math.max(8, Math.min(event.clientX - rect.left, rect.width - 240));
    const top = Math.max(8, Math.min(event.clientY - rect.top, rect.height - 300));
    pop.style.left = `${left}px`;
    pop.style.top = `${top}px`;
    pop.classList.add("on");
  }

  function openPipelineInsertMenu(event, edgeIndex, x, y) {
    pop.innerHTML = `<div class="pop-title">Insert on connection</div>${Object.entries(state.agents).map(([id, agent]) => `<button type="button" class="pop-item" data-insert-agent="${esc(id)}" data-edge-index="${edgeIndex}" data-world-x="${x}" data-world-y="${y}">${esc(agent.name)} <span class="cell-sub">${esc(agent.role)}</span></button>`).join("")}<button type="button" class="pop-item" data-insert-step="true" data-edge-index="${edgeIndex}" data-world-x="${x}" data-world-y="${y}">Blank step</button>`;
    placePipelinePop(event);
  }

  function openPipelineAgentMenu(event) {
    pop.innerHTML = `<div class="pop-title">Add agent to canvas</div>${Object.entries(state.agents).map(([id, agent]) => `<button type="button" class="pop-item" data-add-agent-node="${esc(id)}">${esc(agent.name)} <span class="cell-sub">${esc(agent.role)}</span></button>`).join("")}`;
    placePipelinePop(event);
  }

  function nextPipelineNodeId() {
    state.pipeline.nextNodeId = Number(state.pipeline.nextNodeId || 0) + 1;
    return `custom-${state.pipeline.nextNodeId}`;
  }

  function insertPipelineNode(edgeIndex, type, ref, x, y) {
    const edge = state.pipeline.edges[edgeIndex];
    if (!edge) return;
    const node = { id: nextPipelineNodeId(), type, ref: ref || null, label: type === "step" ? "New step" : null, x: Number(x) - 85, y: Number(y) + 80 };
    state.pipeline.nodes.push(node);
    state.pipeline.edges.splice(edgeIndex, 1, { from: edge.from, to: node.id }, { from: node.id, to: edge.to });
    persistState();
    renderPipeline();
    closePipelinePop();
    toast(type === "agent" ? `${state.agents[ref].name} inserted into the pipeline.` : "Step inserted. Click it to rename.", "good");
  }

  function addPipelineAgentNode(id) {
    state.pipeline.nodes.push({ id: nextPipelineNodeId(), type: "agent", ref: id, label: null, x: (-pipelinePan.x + 360) / pipelineZoom, y: (-pipelinePan.y + 420) / pipelineZoom });
    persistState();
    renderPipeline();
    closePipelinePop();
    toast(`${state.agents[id].name} added to the canvas.`, "good");
  }

  function addPipelineStep() {
    state.pipeline.nodes.push({ id: nextPipelineNodeId(), type: "step", ref: null, label: "New step", x: (-pipelinePan.x + 390) / pipelineZoom, y: (-pipelinePan.y + 450) / pipelineZoom });
    persistState();
    renderPipeline();
    toast("Step added. Click it to rename.", "good");
  }

  function openPipelineStepMenu(event, node) {
    if (node.type === "gate") {
      toast("The approval gate is locked: preview exists first, approval authorizes production.");
      return;
    }
    pop.innerHTML = `<div class="pop-title">Edit pipeline step</div><div style="padding:5px"><input id="pipelineStepName" value="${esc(node.label || "New step")}" aria-label="Step name"></div><div class="pop-row"><button type="button" class="btn primary sm" data-rename-node="${esc(node.id)}">Rename</button><button type="button" class="btn bad sm" data-delete-node="${esc(node.id)}">Delete</button></div>`;
    placePipelinePop(event);
    requestAnimationFrame(() => byId("pipelineStepName")?.focus());
  }

  function renamePipelineNode(id) {
    const node = state.pipeline.nodes.find((item) => item.id === id);
    if (!node) return;
    node.label = byId("pipelineStepName").value.trim() || node.label;
    persistState();
    renderPipeline();
    closePipelinePop();
  }

  function deletePipelineNode(id) {
    const node = state.pipeline.nodes.find((item) => item.id === id);
    if (!node || ["intake", "approval"].includes(id)) {
      toast("Canonical intake and approval nodes cannot be deleted.", "bad");
      return;
    }
    const incoming = state.pipeline.edges.filter((edge) => edge.to === id && !edge.kind);
    const outgoing = state.pipeline.edges.filter((edge) => edge.from === id && !edge.kind);
    state.pipeline.edges = state.pipeline.edges.filter((edge) => edge.from !== id && edge.to !== id);
    if (incoming.length === 1 && outgoing.length === 1) state.pipeline.edges.push({ from: incoming[0].from, to: outgoing[0].to });
    state.pipeline.nodes = state.pipeline.nodes.filter((item) => item.id !== id);
    persistState();
    renderPipeline();
    closePipelinePop();
    toast("Step removed and the straight-through connection was restored.");
  }

  function renderAll() {
    renderNav();
    renderBadges();
    renderDashboard();
    renderProjects();
    renderTemplates();
    renderAgents();
    renderSites();
    renderPipeline();
  }

  let navDragFrom = null;
  let suppressNavClick = false;
  const navList = byId("navList");

  navList.addEventListener("click", (event) => {
    if (suppressNavClick) {
      event.preventDefault();
      suppressNavClick = false;
      return;
    }
    const pin = event.target.closest("[data-action='set-home']");
    if (pin) return;
    const button = event.target.closest("button[data-view]");
    if (button) go(button.dataset.view);
  });

  navList.addEventListener("dragstart", (event) => {
    const item = event.target.closest("[data-nav-item]");
    if (!item || event.target.closest(".nav-pin")) {
      event.preventDefault();
      return;
    }
    navDragFrom = item.dataset.navItem;
    item.classList.add("dragging");
    event.dataTransfer.effectAllowed = "move";
    event.dataTransfer.setData("text/plain", navDragFrom);
  });

  navList.addEventListener("dragend", (event) => {
    const item = event.target.closest("[data-nav-item]");
    if (item) item.classList.remove("dragging");
    document.querySelectorAll("#navList .nav-item").forEach((node) => node.classList.remove("drag-over"));
    if (navDragFrom) suppressNavClick = true;
    navDragFrom = null;
  });

  navList.addEventListener("dragover", (event) => {
    if (!navDragFrom) return;
    event.preventDefault();
    event.dataTransfer.dropEffect = "move";
    const overItem = event.target.closest("[data-nav-item]");
    document.querySelectorAll("#navList .nav-item").forEach((node) => {
      node.classList.toggle("drag-over", Boolean(overItem) && node === overItem && node.dataset.navItem !== navDragFrom);
    });
  });

  navList.addEventListener("drop", (event) => {
    event.preventDefault();
    const fromId = navDragFrom || event.dataTransfer.getData("text/plain");
    document.querySelectorAll("#navList .nav-item").forEach((node) => node.classList.remove("drag-over", "dragging"));
    if (!fromId) return;
    const fromIndex = state.settings.navOrder.indexOf(fromId);
    const toIndex = dropTargetIndex(event.clientY);
    const nextOrder = logic.moveNavItem(state.settings.navOrder, fromIndex, toIndex);
    navDragFrom = null;
    if (nextOrder.join(",") === state.settings.navOrder.join(",")) return;
    state.settings.navOrder = nextOrder;
    persistState();
    renderNav();
  });

  navList.addEventListener("keydown", (event) => {
    if (!event.altKey || !["ArrowUp", "ArrowDown"].includes(event.key)) return;
    const item = event.target.closest("[data-nav-item]");
    if (!item) return;
    event.preventDefault();
    moveNavBy(item.dataset.navItem, event.key === "ArrowUp" ? -1 : 1);
    const moved = navList.querySelector(`[data-nav-item="${cssEscape(item.dataset.navItem)}"] button[data-view]`);
    if (moved) moved.focus();
  });
  byId("projectSearch").addEventListener("input", renderProjects);
  byId("drawerTabs").addEventListener("click", (event) => {
    const button = event.target.closest("[data-tab]");
    if (button) setDrawerTab(button.dataset.tab);
  });
  byId("agentFileInput").addEventListener("change", (event) => {
    if (!drawerDraft) return;
    [...event.target.files].forEach((file) => {
      const type = file.name.includes(".") ? file.name.split(".").pop().toUpperCase() : "FILE";
      drawerDraft.files.push({ name: file.name, type, size: `${Math.max(1, Math.round(file.size / 1024))} KB`, available: true, metadataOnly: true });
    });
    event.target.value = "";
    renderAgentFiles();
  });

  document.addEventListener("click", (event) => {
    const actionElement = event.target.closest("[data-action]");
    if (actionElement) {
      const action = actionElement.dataset.action;
      if (action === "new-project") openProjectModal();
      if (action === "go-projects") go("projects");
      if (action === "set-home") setHomeView(actionElement.dataset.homeView);
      if (action === "reset-nav") resetNavLayout();
      if (action === "new-agent") openAgentModal();
      if (action === "close-drawer") closeAgentDrawer();
      if (action === "save-agent") saveAgentDrawer();
      if (action === "choose-agent-file") byId("agentFileInput").click();
      if (action === "add-script" && drawerDraft) {
        drawerDraft.scripts.push({ name: "new-script.js", language: "js", state: "draft reference", code: "// Describe the server-side script contract here.\n" });
        renderAgentScripts();
      }
      if (action === "add-connection" && drawerDraft) {
        drawerDraft.apis.push({ name: "New connection", env: "ENV_VAR_REQUIRED", enabled: false, status: "reference only" });
        renderAgentApis();
      }
      if (action === "close-project-modal") closeModal("projectModal");
      if (action === "project-back") setProjectStep(projectStep - 1);
      if (action === "project-next") {
        if (projectStep === 1 && !validateProjectBasics(true)) return;
        setProjectStep(projectStep + 1);
      }
      if (action === "save-project-draft") saveProject(true);
      if (action === "create-project") saveProject(false);
      if (action === "close-reject") closeModal("rejectModal");
      if (action === "confirm-reject") confirmReject();
      if (action === "close-template") {
        closeModal("templateModal");
        openTemplateId = null;
      }
      if (action === "use-open-template" && openTemplateId) {
        const id = openTemplateId;
        closeModal("templateModal");
        openProjectModal(id);
      }
      if (action === "close-agent-modal") closeModal("agentModal");
      if (action === "create-agent") createAgent();
      if (action === "add-pipeline-agent") openPipelineAgentMenu(event);
      if (action === "add-pipeline-step") addPipelineStep();
      if (action === "zoom-out") zoomPipeline(-0.12);
      if (action === "zoom-in") zoomPipeline(0.12);
      if (action === "zoom-fit") fitPipeline();
    }

    const agentOpen = event.target.closest("[data-agent-open]");
    if (agentOpen) openAgentDrawer(agentOpen.dataset.agentOpen);
    const templateInspect = event.target.closest("[data-template-inspect]");
    if (templateInspect) openTemplateModal(templateInspect.dataset.templateInspect);
    const templateUse = event.target.closest("[data-template-use]");
    if (templateUse) openProjectModal(templateUse.dataset.templateUse);
    const approve = event.target.closest("[data-site-approve]");
    if (approve) approveSite(approve.dataset.siteApprove);
    const reject = event.target.closest("[data-site-reject]");
    if (reject) openRejectModal(reject.dataset.siteReject);
    const recycle = event.target.closest("[data-site-recycle]");
    if (recycle) recycleSite(recycle.dataset.siteRecycle);
    const publish = event.target.closest("[data-site-publish]");
    if (publish) publishSite(publish.dataset.sitePublish);

    if (drawerDraft) {
      const removeFile = event.target.closest("[data-remove-file]");
      if (removeFile) {
        drawerDraft.files.splice(Number(removeFile.dataset.removeFile), 1);
        renderAgentFiles();
      }
      const removeScript = event.target.closest("[data-remove-script]");
      if (removeScript) {
        drawerDraft.scripts = collectDrawerScripts();
        drawerDraft.scripts.splice(Number(removeScript.dataset.removeScript), 1);
        renderAgentScripts();
      }
      const toggleApi = event.target.closest("[data-toggle-api]");
      if (toggleApi) {
        toggleApi.classList.toggle("on");
        toggleApi.setAttribute("aria-checked", toggleApi.classList.contains("on") ? "true" : "false");
      }
      const removeApi = event.target.closest("[data-remove-api]");
      if (removeApi) {
        drawerDraft.apis = collectDrawerApis();
        drawerDraft.apis.splice(Number(removeApi.dataset.removeApi), 1);
        renderAgentApis();
      }
    }

    const addAgentNode = event.target.closest("[data-add-agent-node]");
    if (addAgentNode) addPipelineAgentNode(addAgentNode.dataset.addAgentNode);
    const insertAgent = event.target.closest("[data-insert-agent]");
    if (insertAgent) insertPipelineNode(Number(insertAgent.dataset.edgeIndex), "agent", insertAgent.dataset.insertAgent, Number(insertAgent.dataset.worldX), Number(insertAgent.dataset.worldY));
    const insertStep = event.target.closest("[data-insert-step]");
    if (insertStep) insertPipelineNode(Number(insertStep.dataset.edgeIndex), "step", null, Number(insertStep.dataset.worldX), Number(insertStep.dataset.worldY));
    const renameNode = event.target.closest("[data-rename-node]");
    if (renameNode) renamePipelineNode(renameNode.dataset.renameNode);
    const deleteNode = event.target.closest("[data-delete-node]");
    if (deleteNode) deletePipelineNode(deleteNode.dataset.deleteNode);
  });

  document.addEventListener("keydown", (event) => {
    const agentRow = event.target.closest("[data-agent-open]");
    if (agentRow && ["Enter", " "].includes(event.key)) {
      event.preventDefault();
      openAgentDrawer(agentRow.dataset.agentOpen);
      return;
    }
    if (event.key !== "Escape") return;
    closePipelinePop();
    if (byId("agentDrawer").classList.contains("on")) closeAgentDrawer();
    ["projectModal", "rejectModal", "templateModal", "agentModal"].forEach((id) => {
      if (byId(id).classList.contains("on")) closeModal(id);
    });
  });

  document.querySelectorAll("[data-project-step]").forEach((button) => button.addEventListener("click", () => {
    const requested = Number(button.dataset.projectStep);
    if (requested > 1 && !validateProjectBasics(true)) return;
    setProjectStep(requested);
  }));

  window.addEventListener("resize", () => {
    if (byId("view-pipeline").classList.contains("on")) renderPipelineEdges();
  });

  renderAll();
  populateProjectSelects();
  const initialHash = location.hash.slice(1);
  go(titles[initialHash] ? initialHash : state.settings.homeView);
})();
