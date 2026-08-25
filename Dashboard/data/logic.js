(function defineHQLogic(global) {
  "use strict";

  function addDays(iso, days) {
    const date = new Date(`${iso}T12:00:00Z`);
    date.setUTCDate(date.getUTCDate() + days);
    return date.toISOString().slice(0, 10);
  }

  function deriveProjectBlockers(project, template) {
    const blockers = [];
    const services = Array.isArray(project.services) ? project.services : [];
    const serviceAreas = Array.isArray(project.serviceAreas) ? project.serviceAreas : [];

    if (!template || !template.buildReady) {
      blockers.push({
        gate: 4,
        severity: "critical",
        text: template ? template.readinessReason : "Selected template does not exist."
      });
    }
    if (template && !(template.supportedModes || ["mockup"]).includes(project.mode)) {
      blockers.push({
        gate: 4,
        severity: "critical",
        text: `${template.name} does not support the selected ${project.mode === "full" ? "full client website" : "5-page mockup"} mode.`
      });
    }
    if (!project.phone) blockers.push({ gate: 2, severity: "critical", text: "Real phone number is unresolved." });
    if (!project.email) blockers.push({ gate: 2, severity: "critical", text: "Real business email is unresolved." });
    if (!project.license) blockers.push({ gate: 2, severity: "warning", text: "License or registration status must be verified, including 'not required' where applicable." });
    if (!project.logoPath) blockers.push({ gate: 2, severity: "critical", text: "Logo source is missing." });
    if (!project.photoPath) blockers.push({ gate: 2, severity: "warning", text: "Client photo source is missing." });
    if (project.photoPath && !project.photoPermission) blockers.push({ gate: 2, severity: "critical", text: "Client photo-use permission is not confirmed." });
    if (!services.length) blockers.push({ gate: 3, severity: "critical", text: "Priority service list is missing." });
    if (project.mode === "mockup" && serviceAreas.length < 3) blockers.push({ gate: 3, severity: "critical", text: "At least three service cities are needed for the standard 5-page mockup." });
    if (!project.formDestination) blockers.push({ gate: 8, severity: "critical", text: "Real lead destination is missing; production forms cannot be launched." });
    if (!project.approvalContact) blockers.push({ gate: 7, severity: "critical", text: "Approval owner is not assigned." });
    return blockers;
  }

  function nextProductionSlot(projects, today, dailyTarget) {
    for (let offset = 0; offset < 365; offset += 1) {
      const date = addDays(today, offset);
      const used = new Set(projects
        .filter((project) => project.scheduledFor === date && project.slot)
        .map((project) => Number(project.slot)));
      for (let slot = 1; slot <= dailyTarget; slot += 1) {
        if (!used.has(slot)) return { date, slot, today: offset === 0 };
      }
    }
    return { date: addDays(today, 365), slot: 1, today: false };
  }

  function approvalBlocker(project) {
    if (!project) return null;
    return (project.blockers || []).find((blocker) => blocker.severity === "critical" && Number(blocker.gate) <= 7) || null;
  }

  global.HQ_LOGIC = Object.freeze({
    addDays,
    approvalBlocker,
    deriveProjectBlockers,
    nextProductionSlot
  });
})(window);
