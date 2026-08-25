import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const dashboardRoot = path.resolve(here, '..');
const htmlPath = path.join(dashboardRoot, 'pp-agent-hq.html');
const cssPath = path.join(dashboardRoot, 'assets', 'dashboard.css');
const seedPath = path.join(dashboardRoot, 'data', 'seed.js');
const logicPath = path.join(dashboardRoot, 'data', 'logic.js');
const appPath = path.join(dashboardRoot, 'assets', 'dashboard.js');

const html = fs.readFileSync(htmlPath, 'utf8');
const css = fs.readFileSync(cssPath, 'utf8');
const seedSource = fs.readFileSync(seedPath, 'utf8');
const logicSource = fs.readFileSync(logicPath, 'utf8');
const appSource = fs.readFileSync(appPath, 'utf8');
const failures = [];
const warnings = [];

function check(condition, message) {
  if (!condition) failures.push(message);
}

function unique(values, label) {
  const seen = new Set();
  for (const value of values) {
    if (seen.has(value)) failures.push(`${label} contains duplicate: ${value}`);
    seen.add(value);
  }
}

check(/^<!doctype html>/i.test(html.trimStart()), 'Dashboard HTML is missing a doctype.');
check(/<html\s+lang="en"/i.test(html), 'Dashboard HTML is missing lang="en".');
check(/<meta\s+name="viewport"/i.test(html), 'Dashboard HTML is missing a viewport meta tag.');
check(css.includes(':root'), 'Dashboard stylesheet is missing its design-token root.');
check(html.includes('id="projectSourceBrief"'), 'Contractor intake is missing the URL alternative manual source brief.');

const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map((match) => match[1]);
unique(ids, 'HTML ids');

for (const source of [seedSource, logicSource, appSource]) {
  try {
    new vm.Script(source);
  } catch (error) {
    failures.push(`JavaScript syntax error: ${error.message}`);
  }
}

const context = vm.createContext({ window: {} });
vm.runInContext(seedSource, context);
vm.runInContext(logicSource, context);
const state = context.window.HQ_SEED;
const logic = context.window.HQ_LOGIC;
check(Boolean(state), 'Seed data did not initialize window.HQ_SEED.');
check(Boolean(logic), 'Production logic did not initialize window.HQ_LOGIC.');

if (logic) {
  const schedulingFixture = [
    { scheduledFor: '2026-08-25', slot: 1 },
    { scheduledFor: '2026-08-25', slot: 2 },
    { scheduledFor: '2026-08-25', slot: 3 },
    { scheduledFor: '2026-08-26', slot: 1 }
  ];
  const next = logic.nextProductionSlot(schedulingFixture, '2026-08-25', 3);
  check(next.date === '2026-08-26' && next.slot === 2 && next.today === false, 'Dated overflow scheduling failed its fixture.');

  const swapped = logic.moveNavItem(['dashboard', 'projects', 'websites'], 0, 2);
  check(swapped.join(',') === 'projects,websites,dashboard', 'Sidebar dashboards must swap by moving an item to a new index.');
  check(logic.moveNavItem(['dashboard', 'projects'], 9, 0).join(',') === 'dashboard,projects', 'Invalid dashboard moves must leave the order unchanged.');
  const normalizedNav = logic.normalizeNavOrder(['websites', 'bogus', 'dashboard', 'websites'], logic.DEFAULT_NAV_ORDER);
  check(normalizedNav[0] === 'websites' && normalizedNav.includes('pipeline') && normalizedNav.length === logic.DEFAULT_NAV_ORDER.length, 'Unknown or duplicate dashboard ids must be repaired.');
  check(logic.normalizeHomeView('nope', logic.DEFAULT_NAV_ORDER) === 'dashboard', 'An unknown home dashboard must fall back to the first valid view.');
  check(logic.normalizeHomeView('agents', logic.DEFAULT_NAV_ORDER) === 'agents', 'A valid pinned home dashboard must be preserved.');

  const template = { name: 'Fixture', buildReady: false, readinessReason: 'Generator missing.', supportedModes: ['mockup'] };
  const project = {
    mode: 'mockup', phone: '', email: '', license: '', logoPath: '', photoPath: '', photoPermission: false,
    services: [], serviceAreas: [], formDestination: '', approvalContact: ''
  };
  const blockers = logic.deriveProjectBlockers(project, template);
  check(blockers.some((item) => item.gate === 4 && item.severity === 'critical' && item.text === 'Generator missing.'), 'Non-ready templates must block Build.');
  check(!blockers.some((item) => item.text.includes('photo-use permission')), 'Missing photos should request an honest placeholder, not require permission for absent assets.');
  check(blockers.some((item) => item.gate === 7 && item.severity === 'critical'), 'Missing approval owner must block Approval.');
  check(blockers.some((item) => item.gate === 8 && item.severity === 'critical'), 'Missing lead destination must block Production.');
  check(logic.approvalBlocker({ blockers })?.gate <= 7, 'Approval blocker selection includes a post-approval-only gate.');
}

if (state) {
  check(state.schemaVersion === 3, 'Unexpected seed schema version.');
  check(state.settings.dailyTarget === 3, 'Daily production target must remain three websites.');
  check(Array.isArray(state.settings.navOrder) && state.settings.navOrder.join(',') === 'dashboard,projects,templates,agents,pipeline,websites', 'Default dashboard order is missing.');
  check(state.settings.homeView === 'dashboard', 'Default home dashboard must be the ops Dashboard view.');
  check(html.includes('id="navList"') && html.includes('data-action="set-home"') && html.includes('data-action="reset-nav"'), 'Dashboard swap controls are missing from the sidebar.');
  const navItems = [...html.matchAll(/data-nav-item="([^"]+)"/g)].map((match) => match[1]);
  unique(navItems, 'Sidebar dashboard ids');
  check(navItems.join(',') === state.settings.navOrder.join(','), 'Sidebar markup order must match the default dashboard order.');
  check(Array.isArray(state.stages) && state.stages.length === 9, 'Canonical workflow must have nine gates.');
  check(state.stages[6] === 'Preview' && state.stages[7] === 'Approval' && state.stages[8] === 'Production', 'Preview must precede Approval, which must precede Production.');

  const templateIds = state.templates.map((template) => template.id);
  const projectIds = state.projects.map((project) => project.id);
  const siteIds = state.sites.map((site) => site.id);
  const agentIds = Object.keys(state.agents);
  unique(templateIds, 'Template ids');
  unique(projectIds, 'Project ids');
  unique(siteIds, 'Site ids');
  unique(agentIds, 'Agent ids');

  for (const template of state.templates) {
    check(Array.isArray(template.supportedModes) && template.supportedModes.length > 0, `${template.name} is missing supported delivery modes.`);
    check(Array.isArray(template.requiredInputs) && template.requiredInputs.length > 0, `${template.name} is missing required inputs.`);
    check(Array.isArray(template.lockedRules) && template.lockedRules.length > 0, `${template.name} is missing locked rules.`);
    if (!template.buildReady) check(Boolean(template.readinessReason), `${template.name} must explain why it is not build-ready.`);
  }

  for (const project of state.projects) {
    const template = state.templates.find((item) => item.id === project.templateId);
    check(Boolean(template), `${project.name} references a missing template: ${project.templateId}`);
    check(Number.isInteger(project.stage) && project.stage >= 0 && project.stage < state.stages.length, `${project.name} has an invalid stage index.`);
    if (project.slot != null) check(project.slot >= 1 && project.slot <= state.settings.dailyTarget, `${project.name} has an invalid daily slot.`);
    if (template) check((template.supportedModes || []).includes(project.mode), `${project.name} uses an unsupported template mode.`);
    if (template && !template.buildReady && project.stage > 4) {
      check(project.externalFixture === true && Boolean(project.artifactSource), `${project.name} passed Build with a non-ready template but is not labeled as an external fixture.`);
    }
    if (template && !template.buildReady && !project.externalFixture && !['draft', 'queued'].includes(project.status)) {
      check((project.blockers || []).some((blocker) => Number(blocker.gate) === 4 && blocker.severity === 'critical'), `${project.name} is missing its non-ready-template Build blocker.`);
    }
  }

  for (const date of new Set(state.projects.filter((project) => project.scheduledFor && project.slot).map((project) => project.scheduledFor))) {
    const slots = state.projects.filter((project) => project.scheduledFor === date && project.slot).map((project) => project.slot);
    unique(slots, `${date} production slots`);
  }

  for (const site of state.sites) {
    check(projectIds.includes(site.projectId), `${site.client} site references a missing project: ${site.projectId}`);
    check(['Preview', 'Production'].includes(site.environment), `${site.client} has an invalid deployment environment.`);
    const project = state.projects.find((item) => item.id === site.projectId);
    const template = project && state.templates.find((item) => item.id === project.templateId);
    if (template && !template.buildReady) check(site.externalFixture === true, `${site.client} site must be labeled as an external fixture while its template is not build-ready.`);
  }

  const requiredContractFields = ['requiredInputs', 'outputs', 'passGate', 'escalation', 'sop', 'files', 'scripts', 'apis', 'recentRuns'];
  for (const [id, agent] of Object.entries(state.agents)) {
    for (const field of requiredContractFields) check(field in agent, `${id} is missing contract field: ${field}`);
    for (const field of ['requiredInputs', 'outputs', 'passGate', 'escalation']) check(Array.isArray(agent[field]) && agent[field].length > 0, `${id}.${field} must be a non-empty list.`);
    check(Array.isArray(agent.dependsOn) && Array.isArray(agent.handsTo), `${id} must name dependencies and handoffs.`);
    check(typeof agent.sop === 'string' && agent.sop.length >= 100, `${id} SOP is too short to operate safely.`);
    check(Boolean(agent.version) && Boolean(agent.model) && Boolean(agent.source), `${id} is missing version/model/source metadata.`);
    for (const file of agent.files || []) check(typeof file.available === 'boolean', `${id} file ${file.name} is missing availability truth.`);
    for (const script of agent.scripts || []) check(Boolean(script.name) && Boolean(script.state), `${id} has an incomplete script reference.`);
    for (const api of agent.apis || []) check(Boolean(api.name) && Boolean(api.env) && !api.env.includes('='), `${id} has an invalid environment-variable reference.`);
    if (!['herald'].includes(id)) check(Number(agent.maxConcurrent) >= state.settings.dailyTarget, `${id} cannot safely support the three-sites-per-day target.`);
  }

  const nodeIds = state.pipeline.nodes.map((node) => node.id);
  unique(nodeIds, 'Pipeline node ids');
  for (const node of state.pipeline.nodes) {
    if (node.type === 'agent') check(agentIds.includes(node.ref), `Pipeline node ${node.id} references missing agent ${node.ref}.`);
  }
  for (const edge of state.pipeline.edges) {
    check(nodeIds.includes(edge.from), `Pipeline edge starts at missing node ${edge.from}.`);
    check(nodeIds.includes(edge.to), `Pipeline edge ends at missing node ${edge.to}.`);
  }
  check(state.pipeline.edges.some((edge) => edge.from === 'preview' && edge.to === 'approval'), 'Pipeline is missing Preview -> Approval.');
  check(state.pipeline.edges.some((edge) => edge.from === 'approval' && edge.to === 'production'), 'Pipeline is missing Approval -> Production.');
  check(state.pipeline.edges.some((edge) => edge.from === 'approval' && edge.to === 'draftsman' && edge.kind === 'reject'), 'Pipeline is missing the written rejection loop back to Build.');
  check(!state.pipeline.edges.some((edge) => edge.from === 'approval' && edge.to === 'preview'), 'Pipeline incorrectly deploys preview after approval.');

  const serialized = JSON.stringify(state);
  check(!/(sk-[A-Za-z0-9]{20,}|vc_[A-Za-z0-9]{12,}|sm_live_[A-Za-z0-9]{8,}|fig_[A-Za-z0-9]{8,})/.test(serialized), 'Seed data appears to contain a secret-like credential.');
  if (!state.templates.some((template) => template.buildReady)) warnings.push('No executable template package is build-ready; production must remain blocked at Build.');
}

const localAssets = [...html.matchAll(/(?:src|href)="([^"]+)"/g)]
  .map((match) => match[1])
  .filter((reference) => !/^(https?:|data:|#)/i.test(reference));
for (const reference of localAssets) {
  const clean = decodeURIComponent(reference.split('#')[0].split('?')[0]);
  const target = path.resolve(dashboardRoot, clean);
  check(fs.existsSync(target), `Local dashboard asset is missing: ${reference}`);
}

if (failures.length) {
  process.stderr.write(`STATIC CHECK FAILED (${failures.length})\n`);
  for (const failure of failures) process.stderr.write(`- ${failure}\n`);
  process.exitCode = 1;
} else {
  process.stdout.write('STATIC CHECK PASSED\n');
  process.stdout.write(`- ${ids.length} unique HTML ids\n`);
  process.stdout.write(`- ${Object.keys(state.agents).length} complete agent contracts\n`);
  process.stdout.write(`- ${state.templates.length} template records\n`);
  process.stdout.write(`- ${state.projects.length} project records\n`);
  process.stdout.write(`- ${state.pipeline.nodes.length} pipeline nodes / ${state.pipeline.edges.length} edges\n`);
}

for (const warning of warnings) process.stdout.write(`WARNING: ${warning}\n`);
