(function seedAgentHQ(global) {
  "use strict";

  global.HQ_SEED = {
    schemaVersion: 3,
    generatedFor: "Paint & Profits",
    settings: {
      dailyTarget: 3,
      currency: "USD",
      storageKey: "paint-profits-agent-hq-v3",
      prototype: true,
      currentDate: "2026-08-25",
      navOrder: ["dashboard", "projects", "templates", "agents", "pipeline", "websites"],
      homeView: "dashboard"
    },
    stages: [
      "Intake",
      "Harvest",
      "Brand & Photos",
      "SEO",
      "Build",
      "QA",
      "Preview",
      "Approval",
      "Production"
    ],
    models: [
      "Claude Opus 5",
      "Claude Sonnet 5",
      "Claude Haiku 4.5",
      "GPT-5"
    ],
    niches: [
      "Painting",
      "Roofing",
      "General Contractor",
      "Home Builder",
      "HVAC",
      "Landscaping",
      "Flooring",
      "Drywall / Stucco",
      "Concrete",
      "Plumbing",
      "Electrical",
      "Other contractor"
    ],
    templates: [
      {
        id: "contractor-core-18",
        name: "Contractor Core - 18 Section",
        niche: "Painting / general contractor",
        mode: "5-page mockup",
        supportedModes: ["mockup"],
        version: "spec-1.0",
        status: "spec",
        buildReady: false,
        pages: 5,
        sections: 18,
        source: "WireFrames/SITE-BUILD-SPEC.md",
        description: "The locked Paint & Profits contractor conversion structure: home, three area pages and one flagship service page.",
        readinessReason: "The specification is present, but the executable home-wireframe.html, shared style.css, generator and validator referenced by the docs are not in this ZIP.",
        checks: {
          structure: true,
          photoMap: true,
          responsiveQA: false,
          generator: false,
          validator: false,
          regression: false
        },
        requiredInputs: [
          "Business name, URL, primary market and trade",
          "Real phone, email and lead destination",
          "Priority services and service cities",
          "Approved offer, warranty and credentials",
          "Logo plus client photo folder and usage permission",
          "SEO target map or approved generic rules"
        ],
        lockedRules: [
          "Reviews directly below hero and trust strip",
          "Exactly one H1 per page",
          "No watermarked, competitor or unlicensed imagery",
          "All fabricated mockup content visibly labeled",
          "Real city, state, phone and map on every page",
          "Desktop, 375px mobile and form smoke tests required"
        ]
      },
      {
        id: "emery-lane-luxury",
        name: "Emery Lane - Luxury Builder",
        niche: "Home builder / high-end renovation",
        mode: "5-page mockup",
        supportedModes: ["mockup"],
        version: "reference-0.3",
        status: "reference",
        buildReady: false,
        pages: 5,
        sections: 18,
        source: "Referenced in INSTANT-WEBSITE-BUILDER.md; source build is not included",
        description: "Warm luxury variant with serif headings, muted sage palette and design-build content angles.",
        readinessReason: "The ZIP contains written history only. The actual template, generator, styles and reference screenshots are absent.",
        checks: {
          structure: true,
          photoMap: true,
          responsiveQA: false,
          generator: false,
          validator: false,
          regression: false
        },
        requiredInputs: [
          "Luxury builder positioning and project types",
          "Architectural portfolio with usage permission",
          "Design process and service-area details",
          "Brand font licensing and logo variants",
          "Real project names and proof"
        ],
        lockedRules: [
          "Never invent project photography or awards",
          "Local angles must reflect real housing stock",
          "No fake before-and-after pairs",
          "Build remains distinct from painter template copy"
        ]
      },
      {
        id: "roofing-core-18",
        name: "Roofing Core - Regional",
        niche: "Roofing",
        mode: "5-page mockup",
        supportedModes: ["mockup"],
        version: "spec-0.8",
        status: "spec",
        buildReady: false,
        pages: 5,
        sections: 18,
        source: "WireFrames/SITE-BUILD-SPEC.md - IMG-16 roofing swaps",
        description: "Roofing adaptation of the core structure with regional roof systems, drone proof and emergency-repair trust elements.",
        readinessReason: "The photo-direction variant exists, but no executable roofing template or roofing regression fixture is included.",
        checks: {
          structure: true,
          photoMap: true,
          responsiveQA: false,
          generator: false,
          validator: false,
          regression: false
        },
        requiredInputs: [
          "Roof systems and material brands actually installed",
          "License, insurance, warranty and financing facts",
          "Storm and emergency-service rules",
          "Crew, truck, roof-level and drone photography",
          "Real service radius and regional climate details"
        ],
        lockedRules: [
          "No interior-design imagery on roofing pages",
          "No storm, insurance or financing claim without approval",
          "Roof photography must match the region",
          "Credentials shown only when verified"
        ]
      }
    ],
    agents: {
      scout: {
        name: "Scout",
        role: "Business and asset harvester",
        stage: "Harvest",
        color: "#3987e5",
        task: "Kappler Painting - crawl and fact resolution",
        model: "Claude Haiku 4.5",
        source: "Headless browser harvester",
        sources: ["Headless browser harvester", "Firecrawl API", "Manual operator intake"],
        spend: 12.4,
        runs: 41,
        status: "working",
        version: "2.0.0-contract",
        maxConcurrent: 3,
        avgMinutes: 18,
        lastRun: "2026-08-25 08:42",
        dependsOn: ["Validated project basics"],
        handsTo: ["Curator", "Samurai"],
        requiredInputs: [
          "Project ID",
          "Business name or source URL",
          "Primary market and contractor category",
          "Any operator-supplied overrides"
        ],
        outputs: [
          "intake/brief.json with NAP, services, cities, owner, claims and socials",
          "intake/report.md with source URLs and unresolved gaps",
          "intake/photos/raw plus a photo manifest",
          "Screenshots of the current homepage and key proof pages"
        ],
        passGate: [
          "Business identity and primary domain agree",
          "Phone, main market and priority services are resolved or explicitly missing",
          "Every harvested fact retains a source and confidence",
          "Every image has origin, dimensions and duplicate status"
        ],
        escalation: [
          "No usable logo above 200px",
          "Conflicting brand or phone information",
          "No real project photography found",
          "Blocked or legally restricted source"
        ],
        sop: "MISSION: Convert the minimum project intake into a sourced contractor business brief.\n\n1. Validate the primary URL and canonical business identity.\n2. Crawl the homepage plus up to eight useful internal pages and linked public profiles.\n3. Extract NAP, owner, years, license, services, markets, warranties, offers, credentials, review links, socials, taglines and form destination clues.\n4. Treat operator-entered facts as authoritative overrides and record the source of every harvested fact.\n5. Download candidate logos and photos with their origin URL, dimensions and hash. Do not decide photo licensing or creative suitability; Curator owns that gate.\n6. Write brief.json, report.md, a raw-photo manifest and explicit unresolved gaps.\n\nNEVER invent a missing contractor fact. ESCALATE identity, phone, license and photo-source conflicts.",
        files: [
          { name: "BUILD-PROMPT.md", type: "MD", size: "16 KB", available: true },
          { name: "harvest-contract.schema.json", type: "JSON", size: "missing", available: false }
        ],
        scripts: [
          { name: "harvest.py", language: "py", state: "referenced - missing from ZIP", code: "# Expected path: scripts/harvest.py\n# Required output: brief.json, report.md, photos/raw, photo-manifest.json" }
        ],
        apis: [
          { name: "Browser crawler", env: "LOCAL_BROWSER", enabled: true, status: "runtime reference" },
          { name: "Firecrawl", env: "FIRECRAWL_API_KEY", enabled: false, status: "optional" }
        ],
        recentRuns: [
          { project: "Kappler Painting", result: "running", time: "14 min", cost: 0.31 },
          { project: "Red Rock Stucco", result: "passed", time: "17 min", cost: 0.27 }
        ]
      },
      curator: {
        name: "Curator",
        role: "Brand, content and photo gate",
        stage: "Brand & Photos",
        color: "#06b6d4",
        task: "Precision Coatings - photo permission and slot map",
        model: "Claude Sonnet 5",
        source: "Visual inspection + brand rules",
        sources: ["Visual inspection + brand rules", "Manual brand kit", "Figma reference"],
        spend: 17.85,
        runs: 16,
        status: "input",
        version: "1.0.0",
        maxConcurrent: 3,
        avgMinutes: 25,
        lastRun: "2026-08-25 08:37",
        dependsOn: ["Scout brief", "Raw photo manifest"],
        handsTo: ["Draftsman", "Inspector"],
        requiredInputs: [
          "Sourced brief and raw-photo manifest",
          "Logo candidates and current-site screenshots",
          "Photo-use permission state",
          "Selected template photo-slot contract"
        ],
        outputs: [
          "brand.json with accessible semantic color tokens and logo variants",
          "photo-map.json assigning an approved asset or honest placeholder to every slot",
          "asset-gaps.md containing the exact client shot list",
          "claims-approved.json separating verified facts from placeholders"
        ],
        passGate: [
          "Every used image has a known source and permitted use",
          "Watermarks, competitor brands, MLS images and fake before/after pairs are rejected",
          "Logo, contrast and palette pass accessibility checks",
          "IMG-01, IMG-02, IMG-10 and IMG-12 are client photos or visible placeholders"
        ],
        escalation: [
          "Photo permission not confirmed",
          "Only white or low-resolution logo exists",
          "Brand colors conflict across sources",
          "Project proof is missing or misrepresented"
        ],
        sop: "MISSION: Produce the safe, truthful brand-and-photo package Draftsman can use without judgment calls.\n\n1. Inspect every logo and photo at full size.\n2. Reject MLS/ARMLS/Zillow watermarks, stock watermarks, competitor branding, duplicates and mismatched before/after pairs.\n3. Verify client photo-use permission before approval.\n4. Build accessible brand tokens from the logo and real branded assets; the logo wins CSS-plugin color conflicts.\n5. Map approved assets to the template's photo slots. A missing client-required slot receives a visible .noimg placeholder and an item in asset-gaps.md.\n6. Separate verified claims from mockup-only placeholders.\n\nNEVER silently substitute another client's image, fake upscaling or an invented credential.",
        files: [
          { name: "Photo-Direction-Image-Map.pdf", type: "PDF", size: "1.5 MB", available: true },
          { name: "SITE-BUILD-SPEC.md", type: "MD", size: "15 KB", available: true }
        ],
        scripts: [
          { name: "enhance_photos.py", language: "py", state: "referenced - missing from ZIP", code: "# Expected path: scripts/enhance_photos.py\n# Never upscale; preserve transparent logo PNG files." }
        ],
        apis: [
          { name: "Figma", env: "FIGMA_ACCESS_TOKEN", enabled: false, status: "optional reference" }
        ],
        recentRuns: [
          { project: "Precision Coatings", result: "needs input", time: "21 min", cost: 0.52 },
          { project: "Alpine Drywall", result: "passed", time: "24 min", cost: 0.49 }
        ]
      },
      samurai: {
        name: "Samurai",
        role: "SEO data and page mapping",
        stage: "SEO",
        color: "#d95926",
        task: "Awaiting complete contractor briefs",
        model: "Claude Opus 5",
        source: "DataForSEO Labs",
        sources: ["DataForSEO Labs", "SEOData API", "Semrush PDF / CSV", "Generic local rules"],
        spend: 46.75,
        runs: 18,
        status: "idle",
        version: "2.0.0-contract",
        maxConcurrent: 3,
        avgMinutes: 14,
        lastRun: "2026-08-25 08:49",
        dependsOn: ["Scout brief", "Target market"],
        handsTo: ["Draftsman", "Pitch deck"],
        requiredInputs: [
          "Canonical domain, trade, main market and service cities",
          "Primary services",
          "Known competitor domains or permission to discover",
          "Approved data-source policy"
        ],
        outputs: [
          "intake/gap-brief.md with the true local competitor verdict",
          "intake/seo-targets.csv with title, meta, one H1, H2s and FAQ targets per page",
          "Data-source, timestamp and actual API cost",
          "Fallback note when generic rules were used"
        ],
        passGate: [
          "Exactly one keyword H1 per page",
          "National directories and franchises are excluded by documented judgment",
          "No fabricated volume, position, traffic or ranking claim",
          "Every keyword-to-page decision is explicit and natural"
        ],
        escalation: [
          "Credentials or API balance unavailable",
          "Competitor identity remains ambiguous",
          "Paid Semrush usage requires approval",
          "Location or service scope is unresolved"
        ],
        sop: "MISSION: Give Draftsman a complete, sourced page-level SEO map before copy is written.\n\n1. Read the canonical contractor brief and manual overrides.\n2. Use DataForSEO or SEOData when configured, then approved Semrush files, then generic local rules. Report the actual data cost.\n3. Identify the true local organic competitor; exclude directories and national brands with a written reason.\n4. Write one row per page with title, meta, exactly one H1, supporting H2s, local angle and FAQ targets.\n5. Map real competitor gaps into substantive sections, not keyword stuffing.\n6. Hand seo-targets.csv and gap-brief.md to Draftsman and the presentation generator.\n\nNEVER fabricate ranking numbers or silently spend paid Semrush units.",
        files: [
          { name: "SEO-SYSTEM.md", type: "MD", size: "11 KB", available: true },
          { name: "SEO-BUILD-PROMPT.md", type: "MD", size: "10 KB", available: true }
        ],
        scripts: [
          { name: "keyword_gap_dataforseo.py", language: "py", state: "referenced - missing from ZIP", code: "# Expected env: DATAFORSEO_LOGIN, DATAFORSEO_PASSWORD\n# Output must include actual API cost and source timestamp." }
        ],
        apis: [
          { name: "DataForSEO", env: "DATAFORSEO_LOGIN + DATAFORSEO_PASSWORD", enabled: true, status: "credentials not stored here" },
          { name: "SEOData", env: "SEODATA_API_KEY", enabled: false, status: "presentation option" },
          { name: "Semrush", env: "SEMRUSH_API_KEY", enabled: false, status: "approval required" }
        ],
        recentRuns: [
          { project: "Kappler Painting", result: "running", time: "9 min", cost: 0.27 },
          { project: "TPG Paints & Stains", result: "passed", time: "13 min", cost: 0.29 }
        ]
      },
      draftsman: {
        name: "Draftsman",
        role: "Versioned template site builder",
        stage: "Build",
        color: "#199e70",
        task: "Summit Roofing - blocked at template gate",
        model: "Claude Sonnet 5",
        source: "Contractor Core - 18 Section",
        sources: ["Contractor Core - 18 Section", "Emery Lane - Luxury Builder", "Roofing Core - Regional"],
        spend: 84.1,
        runs: 9,
        status: "input",
        version: "2.0.0-contract",
        maxConcurrent: 3,
        avgMinutes: 48,
        lastRun: "2026-08-25 08:31",
        dependsOn: ["Build-ready template", "Scout brief", "Curator package", "SEO targets"],
        handsTo: ["Inspector"],
        requiredInputs: [
          "Immutable template ID and version",
          "brief.json and operator overrides",
          "brand.json, photo-map.json and approved claims",
          "seo-targets.csv",
          "Delivery mode and page manifest"
        ],
        outputs: [
          "Self-contained website build directory",
          "build-manifest.json with template and source versions",
          "Missing-content register and fabrication swap-list",
          "No hand-edited generated pages outside the generator source"
        ],
        passGate: [
          "Every required page and nav link exists",
          "Locked section order and template contract are preserved",
          "Real NAP, city, map, photos and approved claims are used consistently",
          "Forms, metadata, schema, responsive behavior and asset budgets are present"
        ],
        escalation: [
          "Selected template is not build-ready",
          "Required input contract is incomplete",
          "Photo map requests a rejected asset",
          "SEO map conflicts with client facts or page scope"
        ],
        sop: "MISSION: Build from an immutable template version and complete upstream contracts.\n\n1. Refuse to start when the template package or required input artifacts are missing.\n2. Generate the requested page manifest from a single content source of truth.\n3. Preserve the locked homepage order, review placement, truthful placeholder rules and contractor-specific content.\n4. Apply brand tokens, approved assets and Samurai's page map without re-inventing upstream decisions.\n5. Emit the website, build manifest, fabrication swap-list and missing-content register.\n6. Run structural validation before handoff.\n\nNEVER city-swap thin copy, invent prices or credentials, use rejected imagery, or claim a missing page exists.",
        files: [
          { name: "SITE-BUILD-SPEC.md", type: "MD", size: "15 KB", available: true },
          { name: "home-wireframe.html", type: "HTML", size: "missing", available: false },
          { name: "style.css", type: "CSS", size: "missing", available: false }
        ],
        scripts: [
          { name: "gen_pages.py", language: "py", state: "referenced - missing from ZIP", code: "# One generator is the source of truth.\n# Generated HTML files must not be hand-edited." }
        ],
        apis: [
          { name: "Figma", env: "FIGMA_ACCESS_TOKEN", enabled: false, status: "optional reference" },
          { name: "OpenAI", env: "OPENAI_API_KEY", enabled: false, status: "production backend only" }
        ],
        recentRuns: [
          { project: "Precision Coatings", result: "blocked", time: "2 min", cost: 0.08 },
          { project: "Alpine Drywall", result: "passed", time: "44 min", cost: 4.92 }
        ]
      },
      inspector: {
        name: "Inspector",
        role: "Automated and visual QA gate",
        stage: "QA",
        color: "#e5a53a",
        task: "No active QA - current builds are blocked upstream",
        model: "Claude Sonnet 5",
        source: "QA contract v3",
        sources: ["QA contract v3", "Revision-note verification"],
        spend: 18.35,
        runs: 15,
        status: "idle",
        version: "3.0.0-contract",
        maxConcurrent: 3,
        avgMinutes: 22,
        lastRun: "2026-08-25 08:54",
        dependsOn: ["Draftsman build and manifest"],
        handsTo: ["Shipwright preview deploy"],
        requiredInputs: [
          "Build directory and build manifest",
          "Canonical business brief and photo map",
          "Template acceptance contract",
          "Revision note when cycle is greater than one"
        ],
        outputs: [
          "qa-report.json with pass/fail evidence",
          "Desktop and 375px screenshots for every page",
          "Performance, accessibility, SEO and link results",
          "Quoted verification for every revision-note item"
        ],
        passGate: [
          "Validator prints ALL PAGES OK",
          "All pages and critical assets return 200",
          "Forms, call links, maps, accordion and sliders work",
          "No wrong city, wrong phone, placeholder reviewer or mismatched trade image",
          "375px view has no horizontal overflow"
        ],
        escalation: [
          "Any P0/P1 defect",
          "Unverifiable photo permission or business claim",
          "Performance below agreed budget",
          "A revision-note item is not demonstrably fixed"
        ],
        sop: "MISSION: Prevent a defective or misleading build from reaching the preview approval queue.\n\n1. Validate structure, links, assets, metadata and page-unique markers.\n2. Verify every contractor fact against the canonical brief and every image against photo-map.json.\n3. Test desktop and 375px mobile, all forms, phone links, maps, FAQ, sliders and navigation.\n4. Run performance, accessibility and SEO checks against the agreed budgets.\n5. On revision cycles, quote each note and the evidence that proves it is fixed.\n6. PASS with evidence or FAIL back to Draftsman with a precise defect list.\n\nA warning is not a pass. Never waive a hard rule to protect throughput.",
        files: [
          { name: "qa-checklist-v3.md", type: "MD", size: "generated contract", available: true },
          { name: "validate_site.py", type: "PY", size: "missing", available: false }
        ],
        scripts: [
          { name: "smoke.sh", language: "sh", state: "referenced - missing from ZIP", code: "# HTTP 200 + page marker + assets + validator + screenshots\n# Exit non-zero on any failure." }
        ],
        apis: [
          { name: "Lighthouse CI", env: "LOCAL_LIGHTHOUSE", enabled: true, status: "local runner reference" }
        ],
        recentRuns: [
          { project: "Summit Roofing", result: "blocked upstream", time: "1 min", cost: 0.02 },
          { project: "Alpine Drywall", result: "passed", time: "19 min", cost: 0.73 }
        ]
      },
      shipwright: {
        name: "Shipwright",
        role: "Preview and production deployer",
        stage: "Preview / Production",
        color: "#71717a",
        task: "Alpine Drywall - awaiting approval",
        model: "Claude Haiku 4.5",
        source: "Vercel deployment contract",
        sources: ["Vercel deployment contract", "Cloudflare custom domain"],
        spend: 6.2,
        runs: 23,
        status: "idle",
        version: "2.0.0-contract",
        maxConcurrent: 3,
        avgMinutes: 8,
        lastRun: "2026-08-25 08:18",
        dependsOn: ["Inspector pass", "Approval state"],
        handsTo: ["Client approval", "Production website board"],
        requiredInputs: [
          "QA pass and immutable build artifact",
          "Deployment target: preview or production",
          "Approval record for production publishing",
          "Custom-domain and DNS instructions when applicable"
        ],
        outputs: [
          "Preview URL before the approval gate",
          "Production URL only after approval",
          "deploy-manifest.json with commit, artifact hash and timestamp",
          "Launch swap-list completion record"
        ],
        passGate: [
          "Preview deployment is curl-checked before client review",
          "Production deploy has an approval record",
          "Real launch removes mockup labels and wires real forms/reviews",
          "Rollback target is recorded"
        ],
        escalation: [
          "Dirty or unversioned build artifact",
          "Production requested without approval",
          "Missing real-form destination or launch swap-list item",
          "DNS conflict or ownership uncertainty"
        ],
        sop: "MISSION: Deploy the exact QA-approved artifact to the correct environment with a reversible record.\n\n1. Deploy Inspector's immutable artifact to a preview URL and verify pages and assets.\n2. Record the preview URL on the Websites board as Pending review.\n3. Do not publish production or attach a custom domain until an approval record exists.\n4. Before production, verify the launch swap-list: real reviews, forms, claims, stats, photo permission and removal of mockup labels.\n5. Publish, verify, record commit/hash/time and keep a rollback target.\n6. Rejected previews return to Draftsman with the exact note and cycle number.\n\nNEVER treat preview deployment as production approval.",
        files: [
          { name: "deploy-runbook.md", type: "MD", size: "required - missing", available: false }
        ],
        scripts: [
          { name: "deploy.sh", language: "sh", state: "reference only", code: "# preview first -> approval -> production\n# Record commit, artifact hash, URL and rollback target." }
        ],
        apis: [
          { name: "Vercel", env: "VERCEL_TOKEN", enabled: true, status: "server environment only" },
          { name: "Cloudflare", env: "CLOUDFLARE_API_TOKEN", enabled: false, status: "optional custom domain" }
        ],
        recentRuns: [
          { project: "Alpine Drywall", result: "preview passed", time: "7 min", cost: 0.16 },
          { project: "Red Rock Stucco", result: "production passed", time: "8 min", cost: 0.19 }
        ]
      },
      herald: {
        name: "Herald",
        role: "Post-launch GBP content",
        stage: "Post-launch (optional)",
        color: "#9085e9",
        task: "September retained-client post batches",
        model: "Claude Sonnet 5",
        source: "GBP cadence page",
        sources: ["GBP cadence page", "Manual approved brief"],
        spend: 22.9,
        runs: 12,
        status: "working",
        version: "1.2.0",
        maxConcurrent: 6,
        avgMinutes: 12,
        lastRun: "2026-08-25 08:12",
        dependsOn: ["Approved cadence page", "Live landing pages"],
        handsTo: ["Local SEO delivery queue"],
        requiredInputs: [
          "Approved client voice and claims",
          "Live services, markets and landing pages",
          "GBP cadence and posting rules"
        ],
        outputs: [
          "Monthly GBP post batch",
          "Local scheduling CSV",
          "Service-city duplication check"
        ],
        passGate: [
          "Every link is live",
          "No unapproved claim",
          "Service-city pair does not repeat inside six weeks"
        ],
        escalation: [
          "No cadence page",
          "Landing page is not live",
          "Claim approval is missing"
        ],
        sop: "MISSION: Produce post-launch GBP content only from an approved cadence page.\n\n1. Read the client's approved voice, claims, services, cities and live landing pages.\n2. Produce the monthly batch without repeating a service-city pairing inside six weeks.\n3. Link only live landing pages and output the agreed scheduling CSV.\n4. Stop when the cadence page or claim approval is missing.\n\nHerald is not part of the website production critical path.",
        files: [
          { name: "gbp-cadence-template.md", type: "MD", size: "required - missing", available: false }
        ],
        scripts: [
          { name: "post-batch.js", language: "js", state: "reference only", code: "// Requires an approved cadence page and live landing-page manifest." }
        ],
        apis: [
          { name: "Google Business Profile", env: "GOOGLE_BUSINESS_PROFILE_TOKEN", enabled: false, status: "post-launch only" },
          { name: "Local scheduling export", env: "CSV_EXPORT", enabled: true, status: "manual import" }
        ],
        recentRuns: [
          { project: "Retainer batch - September", result: "running", time: "8 min", cost: 0.42 }
        ]
      }
    },
    projects: [
      {
        id: "prj-kappler",
        name: "Kappler Painting",
        url: "https://kapplerpainting.example",
        sourceBrief: "",
        mainArea: "Fort Collins, CO",
        niche: "Painting",
        templateId: "contractor-core-18",
        mode: "mockup",
        stage: 1,
        status: "active",
        agent: "Scout",
        spend: 3.1,
        tokenCost: 2.83,
        dataCost: 0.27,
        cycle: 1,
        priority: "High",
        started: "2026-08-25",
        dueDate: "2026-08-25",
        scheduledFor: "2026-08-25",
        slot: 1,
        services: ["Interior painting", "Exterior painting", "Cabinet painting"],
        serviceAreas: ["Fort Collins", "Loveland", "Windsor"],
        phone: "",
        email: "",
        license: "",
        warranty: "",
        offer: "",
        years: "",
        gbpUrl: "",
        reviewsUrl: "",
        formDestination: "",
        approvalContact: "",
        logoPath: "",
        photoPath: "",
        referenceUrl: "",
        photoPermission: false,
        notes: "Source URL is a placeholder in this local prototype.",
        blockers: [
          { gate: 2, severity: "critical", text: "Real phone number is unresolved." },
          { gate: 2, severity: "critical", text: "Real business email is unresolved." },
          { gate: 2, severity: "critical", text: "Logo source is missing." },
          { gate: 2, severity: "warning", text: "Client photo source is missing; use only an honest placeholder until approved photos arrive." },
          { gate: 4, severity: "critical", text: "Selected template is specification-only; executable generator, styles and validator are missing from the ZIP." },
          { gate: 7, severity: "critical", text: "Approval owner is not assigned." },
          { gate: 8, severity: "critical", text: "Real lead destination is missing; production forms cannot be launched." }
        ]
      },
      {
        id: "prj-precision",
        name: "Precision Coatings",
        url: "https://precisioncoatings.example",
        sourceBrief: "",
        mainArea: "Austin, TX",
        niche: "Painting",
        templateId: "contractor-core-18",
        mode: "mockup",
        stage: 2,
        status: "blocked",
        agent: "Curator",
        spend: 6.45,
        tokenCost: 6.16,
        dataCost: 0.29,
        cycle: 1,
        priority: "Rush",
        started: "2026-08-24",
        dueDate: "2026-08-25",
        scheduledFor: "2026-08-25",
        slot: 2,
        services: ["Residential painting", "Commercial painting"],
        serviceAreas: ["Austin", "Round Rock", "Georgetown"],
        phone: "(512) 555-0182",
        email: "estimates@precisioncoatings.example",
        license: "Not required - verify insurance",
        warranty: "5-year workmanship warranty",
        offer: "Free color consultation",
        years: "12",
        gbpUrl: "https://business.google.com/example",
        reviewsUrl: "https://g.page/example/review",
        formDestination: "GHL - Precision Coatings pipeline",
        approvalContact: "Owner - email on brief",
        logoPath: "Drive / Precision / Brand",
        photoPath: "Drive / Precision / Photos",
        referenceUrl: "",
        photoPermission: false,
        notes: "Do not begin Build until the template package and permission gate pass.",
        blockers: [
          { gate: 4, severity: "critical", text: "Selected template is specification-only; executable generator, styles and validator are missing from the ZIP." },
          { gate: 2, severity: "critical", text: "Client photo-use permission is not confirmed." }
        ]
      },
      {
        id: "prj-summit",
        name: "Summit Roofing",
        url: "https://summitroofing.example",
        sourceBrief: "",
        mainArea: "Colorado Springs, CO",
        niche: "Roofing",
        templateId: "roofing-core-18",
        mode: "mockup",
        stage: 4,
        status: "blocked",
        agent: "Draftsman",
        spend: 8.9,
        tokenCost: 8.61,
        dataCost: 0.29,
        cycle: 2,
        priority: "High",
        started: "2026-08-23",
        dueDate: "2026-08-25",
        scheduledFor: "2026-08-25",
        slot: 3,
        services: ["Roof replacement", "Roof repair", "Gutters"],
        serviceAreas: ["Colorado Springs", "Monument", "Fountain"],
        phone: "(719) 555-0145",
        email: "hello@summitroofing.example",
        license: "CO registration on brief",
        warranty: "10-year workmanship warranty",
        offer: "Free roof inspection",
        years: "18",
        gbpUrl: "https://business.google.com/example",
        reviewsUrl: "https://g.page/example/review",
        formDestination: "GHL - Summit Roofing pipeline",
        approvalContact: "Carter - email on brief",
        logoPath: "Drive / Summit / Brand",
        photoPath: "Drive / Summit / Approved Photos",
        referenceUrl: "",
        photoPermission: true,
        notes: "Revision cycle two cannot enter QA until the roofing template is an executable, validated package.",
        blockers: [
          { gate: 4, severity: "critical", text: "Selected roofing template is specification-only; executable generator and regression fixture are missing from the ZIP." }
        ]
      },
      {
        id: "prj-alpine",
        name: "Alpine Drywall",
        url: "https://alpinedrywall.example",
        sourceBrief: "",
        externalFixture: true,
        artifactSource: "Imported external demo preview; the source build is outside this ZIP.",
        mainArea: "Boise, ID",
        niche: "Drywall / Stucco",
        templateId: "contractor-core-18",
        mode: "mockup",
        stage: 7,
        status: "review",
        agent: "Approval",
        spend: 7.75,
        tokenCost: 7.48,
        dataCost: 0.27,
        cycle: 1,
        priority: "Normal",
        started: "2026-08-22",
        dueDate: "2026-08-26",
        scheduledFor: "2026-08-24",
        slot: null,
        services: ["Drywall installation", "Drywall repair", "Texture matching"],
        serviceAreas: ["Boise", "Meridian", "Nampa"],
        phone: "(208) 555-0119",
        email: "quotes@alpinedrywall.example",
        license: "Idaho registration verified",
        warranty: "2-year workmanship warranty",
        offer: "Free on-site estimate",
        years: "9",
        gbpUrl: "https://business.google.com/example",
        reviewsUrl: "https://g.page/example/review",
        formDestination: "GHL - Alpine pipeline",
        approvalContact: "Owner - email on brief",
        logoPath: "Drive / Alpine / Brand",
        photoPath: "Drive / Alpine / Approved Photos",
        referenceUrl: "",
        photoPermission: true,
        notes: "Imported demo preview is awaiting approval; no deployment is run from this ZIP.",
        blockers: []
      },
      {
        id: "prj-tpg",
        name: "TPG Paints & Stains",
        url: "https://thepaintguysaz.com",
        sourceBrief: "",
        externalFixture: true,
        artifactSource: "Presentation/TPG-Website-Redesign.html is an imported worked example; the generated site source is outside this ZIP.",
        mainArea: "Phoenix, AZ",
        niche: "Painting",
        templateId: "contractor-core-18",
        mode: "mockup",
        stage: 7,
        status: "rejected",
        agent: "Approval",
        spend: 10.2,
        tokenCost: 9.91,
        dataCost: 0.29,
        cycle: 1,
        priority: "Normal",
        started: "2026-08-20",
        dueDate: "2026-08-27",
        scheduledFor: "2026-08-23",
        slot: null,
        services: ["Interior painting", "Exterior painting", "Cabinet painting"],
        serviceAreas: ["Phoenix", "Scottsdale", "Gilbert"],
        phone: "(602) 883-9259",
        email: "",
        license: "Verify ROC on source",
        warranty: "",
        offer: "",
        years: "",
        gbpUrl: "",
        reviewsUrl: "",
        formDestination: "",
        approvalContact: "",
        logoPath: "Reference build outside ZIP",
        photoPath: "Reference build outside ZIP",
        referenceUrl: "",
        photoPermission: false,
        notes: "Regression example only; the complete source build is not in this ZIP.",
        blockers: [
          { gate: 7, severity: "critical", text: "Revision note must be accepted into cycle two before the project returns to Build." }
        ]
      },
      {
        id: "prj-cascade",
        name: "Cascade Painting Co.",
        url: "https://cascadepainting.example",
        sourceBrief: "",
        mainArea: "Portland, OR",
        niche: "Painting",
        templateId: "contractor-core-18",
        mode: "mockup",
        stage: 0,
        status: "queued",
        agent: "Intake",
        spend: 0,
        tokenCost: 0,
        dataCost: 0,
        cycle: 1,
        priority: "Normal",
        started: "2026-08-25",
        dueDate: "2026-08-26",
        scheduledFor: "2026-08-26",
        slot: 1,
        services: [],
        serviceAreas: [],
        phone: "",
        email: "",
        license: "",
        warranty: "",
        offer: "",
        years: "",
        gbpUrl: "",
        reviewsUrl: "",
        formDestination: "",
        approvalContact: "",
        logoPath: "",
        photoPath: "",
        referenceUrl: "",
        photoPermission: false,
        notes: "Queued because today's three production slots are protected.",
        blockers: []
      },
      {
        id: "prj-redrock",
        name: "Red Rock Stucco",
        url: "https://redrockstucco.example",
        sourceBrief: "",
        externalFixture: true,
        artifactSource: "Imported historical production demo; no deploy manifest or source build exists in this ZIP.",
        mainArea: "St. George, UT",
        niche: "Drywall / Stucco",
        templateId: "contractor-core-18",
        mode: "mockup",
        stage: 8,
        status: "production",
        agent: "Shipwright",
        spend: 6.9,
        tokenCost: 6.61,
        dataCost: 0.29,
        cycle: 1,
        priority: "Normal",
        started: "2026-08-18",
        dueDate: "2026-08-22",
        scheduledFor: "2026-08-20",
        slot: null,
        services: ["Stucco repair", "Exterior coating"],
        serviceAreas: ["St. George", "Washington", "Hurricane"],
        phone: "(435) 555-0137",
        email: "hello@redrockstucco.example",
        license: "Utah license verified",
        warranty: "5-year workmanship warranty",
        offer: "Free exterior assessment",
        years: "14",
        gbpUrl: "https://business.google.com/example",
        reviewsUrl: "https://g.page/example/review",
        formDestination: "GHL - Red Rock pipeline",
        approvalContact: "Owner - email on brief",
        logoPath: "Drive / Red Rock / Brand",
        photoPath: "Drive / Red Rock / Approved Photos",
        referenceUrl: "",
        photoPermission: true,
        notes: "Demo production record.",
        blockers: []
      }
    ],
    sites: [
      {
        id: "site-alpine",
        projectId: "prj-alpine",
        domain: "alpine-drywall-preview.vercel.app",
        client: "Alpine Drywall",
        environment: "Preview",
        date: "2026-08-24",
        cost: 7.75,
        status: "pending",
        externalFixture: true,
        note: null,
        cycle: 1
      },
      {
        id: "site-tpg",
        projectId: "prj-tpg",
        domain: "tpg-paints-preview.vercel.app",
        client: "TPG Paints & Stains",
        environment: "Preview",
        date: "2026-08-23",
        cost: 10.2,
        status: "rejected",
        externalFixture: true,
        note: "Hero photo permission is not recorded. The form still has no real lead destination.",
        cycle: 1
      },
      {
        id: "site-redrock",
        projectId: "prj-redrock",
        domain: "redrockstucco.example",
        client: "Red Rock Stucco",
        environment: "Production",
        date: "2026-08-20",
        cost: 6.9,
        status: "live",
        externalFixture: true,
        note: null,
        cycle: 1
      }
    ],
    pipeline: {
      nodes: [
        { id: "intake", type: "step", label: "Intake", x: 60, y: 270 },
        { id: "scout", type: "agent", ref: "scout", x: 290, y: 246 },
        { id: "curator", type: "agent", ref: "curator", x: 550, y: 246 },
        { id: "samurai", type: "agent", ref: "samurai", x: 810, y: 246 },
        { id: "draftsman", type: "agent", ref: "draftsman", x: 1070, y: 246 },
        { id: "inspector", type: "agent", ref: "inspector", x: 1330, y: 246 },
        { id: "preview", type: "agent", ref: "shipwright", label: "Shipwright - Preview", x: 1590, y: 246 },
        { id: "approval", type: "gate", label: "Client approval", x: 1850, y: 262 },
        { id: "production", type: "agent", ref: "shipwright", label: "Shipwright - Production", x: 2090, y: 246 }
      ],
      edges: [
        { from: "intake", to: "scout" },
        { from: "scout", to: "curator" },
        { from: "curator", to: "samurai" },
        { from: "samurai", to: "draftsman" },
        { from: "draftsman", to: "inspector" },
        { from: "inspector", to: "preview" },
        { from: "preview", to: "approval" },
        { from: "approval", to: "production" },
        { from: "approval", to: "draftsman", kind: "reject" }
      ],
      nextNodeId: 0
    }
  };
})(window);
