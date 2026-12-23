/* Anderson Talent Advisory: Flagship Smartphone OS (zero dependencies) */
(function () {
  "use strict";

  var reduceQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  var userReduceMotion = false;
  try {
    userReduceMotion = localStorage.getItem("ata_phone_reduce_motion") === "1";
  } catch (e) {}

  function isMotionReduced() {
    return reduceQuery.matches || userReduceMotion;
  }

  function applyMotionClass() {
    document.documentElement.classList.toggle("reduce-motion", userReduceMotion);
  }
  applyMotionClass();

  /* ---------- Theme persistence ---------- */
  var currentTheme = "titanium";
  try {
    var savedTheme = localStorage.getItem("ata_phone_theme");
    if (savedTheme === "titanium" || savedTheme === "espresso" || savedTheme === "ceramic") {
      currentTheme = savedTheme;
    }
  } catch (e) {}

  function setTheme(theme) {
    currentTheme = theme;
    document.documentElement.setAttribute("data-theme", theme);
    try {
      localStorage.setItem("ata_phone_theme", theme);
    } catch (e) {}
  }
  setTheme(currentTheme);

  /* ---------- Live Status Bar Clock ---------- */
  var statusTimeEl = document.getElementById("status-time");
  function updateClock() {
    if (!statusTimeEl) return;
    var now = new Date();
    var h = now.getHours();
    var m = now.getMinutes();
    var h12 = h % 12 || 12;
    var mm = m < 10 ? "0" + m : String(m);
    statusTimeEl.textContent = h12 + ":" + mm;
    statusTimeEl.setAttribute("datetime", (h < 10 ? "0" + h : String(h)) + ":" + mm);
  }
  updateClock();
  setInterval(updateClock, 15000);

  /* ---------- Toast helper ---------- */
  var toastEl = document.getElementById("os-toast");
  var toastTimer = null;
  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toastEl.hidden = true;
    }, 2400);
  }

  function copyText(text, label) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () {
        showToast(label + " copied: " + text);
      }).catch(function () {
        fallbackCopy(text, label);
      });
    } else {
      fallbackCopy(text, label);
    }
  }

  function fallbackCopy(text, label) {
    var area = document.createElement("textarea");
    area.value = text;
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    try {
      document.execCommand("copy");
      showToast(label + " copied: " + text);
    } catch (e) {
      showToast(label + ": " + text);
    }
    document.body.removeChild(area);
  }

  /* ==========================================================================
     VERIFIED PORTFOLIO DATA (matched 100% to verified public record)
     ========================================================================== */
  var ROLE_ORDER = [
    "role-confidential",
    "role-accounting",
    "role-tesla",
    "role-acima",
    "role-pines",
    "role-liberty"
  ];

  var ROLES = {
    "role-confidential": {
      navTitle: "Confidential Tech",
      shortLabel: "Confidential Tech",
      sqClass: "sq-confidential",
      badge: "1 / 6",
      kicker: "Current Assignment",
      title: "Confidential Technology Companies | Corporate Recruiter (Contract), Southern California, July 2026 to Present",
      dates: "July 2026 to Present",
      origin: "Southern California",
      tags: ["Built From Scratch", "Technical & AI/ML", "Leadership"],
      stats: [
        { val: "24+", label: "Evergreen reqs" },
        { val: "1 - 5", label: "Junior recruiters led" }
      ],
      summary: "Carrying 24+ evergreen reqs, rebuilding HR and recruiting for 2027 growth, reporting to the CEO and CFO, and leading 1 - 5 junior recruiters.",
      highlights: [
        "24+ concurrent evergreen requisitions managed end-to-end",
        "Direct executive reporting to the CEO and CFO",
        "Leadership and mentorship of 1 - 5 junior recruiters",
        "Rebuilding HR and recruiting infrastructure for 2027 growth"
      ]
    },
    "role-accounting": {
      navTitle: "Top 10 Firm",
      shortLabel: "Top 10 Firm",
      sqClass: "sq-accounting",
      badge: "2 / 6",
      kicker: "Campus & Early Career",
      title: "Top 10 U.S. Public Accounting Firm",
      subtitle: "Campus and Early-Career Recruiter",
      dates: "Nov 2024 - May 2026",
      origin: "Campus and early career",
      tags: ["Campus & Early Career"],
      stats: [
        { val: "10 - 30", label: "Interns per semester" },
        { val: "~70%", label: "Intern conversion" },
        { val: "86+", label: "University partnerships" },
        { val: "~5 yrs", label: "Total campus track" }
      ],
      summary: "Hired 10 - 30 interns per semester with about 70% conversion, and built 86+ university partnerships.",
      highlights: [
        "Hired 10 - 30 interns per semester with roughly 70% conversion to full-time",
        "Built 86+ professor and faculty partnerships across target campuses",
        "Owned semester internship slates and structured conversion planning"
      ]
    },
    "role-tesla": {
      navTitle: "Tesla",
      shortLabel: "Tesla",
      sqClass: "sq-tesla",
      badge: "3 / 6",
      kicker: "AI Training Project",
      title: "Tesla",
      subtitle: "High-Volume Technical Screening and Training",
      dates: "AI Training Project",
      origin: "High-volume screening",
      tags: ["Technical & AI/ML", "Leadership"],
      stats: [
        { val: "200+", label: "Resumes reviewed / day" },
        { val: "20+", label: "Screens / day" }
      ],
      summary: "Reviewed 200+ resumes a day, ran 20+ screens a day, and trained recruiters on a high-volume technical screening process.",
      highlights: [
        "Reviewed 200+ technical resumes per day under strict quality bars",
        "Ran 20+ screening calls per day to sustain throughput",
        "Trained recruiters on the high-volume technical screening standard"
      ]
    },
    "role-acima": {
      navTitle: "Acima & ILT",
      shortLabel: "Acima & ILT",
      sqClass: "sq-acima",
      badge: "4 / 6",
      kicker: "Startup Recruiting Builds",
      title: "Acima and ILT Academy",
      subtitle: "0-to-1 Recruiting Infrastructure",
      dates: "Startup recruiting builds",
      origin: "0-to-1 infrastructure",
      tags: ["Built From Scratch"],
      stats: [
        { val: "~50%", label: "Faster time-to-hire" },
        { val: "0-to-1", label: "Infrastructure build" }
      ],
      summary: "Built recruiting infrastructure from scratch and delivered about 50% faster time-to-hire.",
      highlights: [
        "Stood up recruiting infrastructure from scratch for startup growth",
        "Delivered roughly 50% faster time-to-hire through repeatable intake and rubrics",
        "Established structured ATS workflows and hiring-manager alignment"
      ]
    },
    "role-pines": {
      navTitle: "Thousand Pines",
      shortLabel: "Thousand Pines",
      sqClass: "sq-pines",
      badge: "5 / 6",
      kicker: "Program Build From Scratch",
      title: "Thousand Pines",
      subtitle: "Recruiting Program Build",
      dates: "Program build from scratch",
      origin: "Program build",
      tags: ["Built From Scratch"],
      stats: [
        { val: "~50%", label: "Faster time-to-hire" },
        { val: "0-to-1", label: "Program build" }
      ],
      summary: "Built the recruiting program from scratch and delivered about 50% faster time-to-hire.",
      highlights: [
        "Designed and launched the recruiting program from the ground up",
        "Cut time-to-hire by roughly 50% once the operating cadence was live",
        "Created repeatable screening and hiring-manager intake processes"
      ]
    },
    "role-liberty": {
      navTitle: "Liberty Univ.",
      shortLabel: "Liberty Univ.",
      sqClass: "sq-liberty",
      badge: "6 / 6",
      kicker: "East Coast Territory",
      title: "Liberty University",
      subtitle: "East Coast Territory Recruiting",
      dates: "2015 - 2018",
      origin: "East Coast territory",
      tags: ["Campus & Early Career"],
      stats: [
        { val: "~500 / yr", label: "Students recruited" },
        { val: "3 yrs", label: "Territory ownership" }
      ],
      summary: "Recruited about 500 students a year across an East Coast territory.",
      highlights: [
        "Recruited roughly 500 students per year across an East Coast territory",
        "Built sustained territory outreach and multi-year student pipelines",
        "Foundation of roughly 5 years of campus and early-career recruiting"
      ]
    }
  };

  var ENGINE_ROWS = [
    {
      label: "Time to fill",
      note: "2-week average after the program is built. The baseline is about twice that pace, consistent with the verified cut of roughly 50%.",
      baseline: "~4 weeks",
      program: "2 weeks",
      baselineW: 100,
      programW: 50
    },
    {
      label: "Hiring velocity",
      note: "Standing monthly close rate once the engine is running.",
      baseline: "Unbuilt pace",
      program: "20 / month",
      baselineW: 28,
      programW: 100
    },
    {
      label: "Offer acceptance",
      note: "Verified acceptance rate on the high-volume hiring engine.",
      baseline: "No set rate",
      program: "90%",
      baselineW: 22,
      programW: 90
    },
    {
      label: "Direct reports",
      note: "Recruiting bench led once the program is staffed.",
      baseline: "No bench yet",
      program: "7",
      baselineW: 12,
      programW: 70
    },
    {
      label: "Evergreen reqs",
      note: "Concurrent open requisitions carried in the current assignment.",
      baseline: "Ad hoc load",
      program: "24+",
      baselineW: 18,
      programW: 96
    },
    {
      label: "Recruiting dashboards",
      note: "Live operating views used for daily executive reporting.",
      baseline: "No live set",
      program: "20+",
      baselineW: 10,
      programW: 88
    }
  ];

  var CAPABILITIES = [
    {
      num: "01",
      title: "0-to-1 Recruiting Program Builds",
      summary: "Built recruiting engines from scratch at Confidential Technology Companies, Acima, and Thousand Pines, cutting time-to-hire about 50% while establishing repeatable intake, structured rubrics, ATS workflows, and executive CEO and CFO reporting.",
      deliverables: [
        "Repeatable intake and hiring-manager kickoff",
        "Structured interview rubrics",
        "ATS workflows from requisition to offer",
        "CEO and CFO reporting packs"
      ],
      cadence: [
        "Stand up the process before scaling volume",
        "Keep pipeline, speed, and quality visible to executives",
        "Rebuild HR and recruiting for 2027 growth in the current assignment"
      ],
      outcomes: [
        "Three recruiting programs built from scratch",
        "Time-to-hire cut about 50% on each build",
        "24+ concurrent evergreen reqs in the current contract role"
      ]
    },
    {
      num: "02",
      title: "Technical, AI/ML and Executive Search",
      summary: "Closed 6+ AI/ML/LLM engineer searches in the past 12 months, plus Director of IT, process engineers, process integration and process control engineers, photolithography and deposition engineers, equipment and production technicians, QC inspectors, program managers, account development reps, and corporate recruiters.",
      deliverables: [
        "AI/ML/LLM engineer search coverage",
        "Director of IT and program manager searches",
        "Process, photolithography, deposition, equipment, QC, and production hiring",
        "Account development and corporate recruiter searches"
      ],
      cadence: [
        "Calibrate the scorecard with the hiring leader first",
        "Run a tight technical screen, then a structured interview loop",
        "Keep offer conversations moving to protect acceptance"
      ],
      outcomes: [
        "6+ AI/ML/LLM engineer searches closed in the past 12 months",
        "Technical and corporate roles filled across the same search practice",
        "90% offer acceptance rate on the high-volume hiring engine"
      ]
    },
    {
      num: "03",
      title: "Campus and Early-Career Recruiting",
      summary: "About 5 years of university pipeline work, including 86+ professor and faculty partnerships, about 500 students a year across an East Coast territory at Liberty University (2015 - 2018), and 10 - 30 interns per semester with about 70% conversion at a Top 10 U.S. Public Accounting Firm (Nov 2024 - May 2026).",
      deliverables: [
        "Professor and faculty partnership network",
        "Territory campus pipeline and student outreach",
        "Internship slate by semester",
        "Conversion path from intern to full-time hire"
      ],
      cadence: [
        "Build faculty relationships before the recruiting season",
        "Keep a steady student pipeline across the territory",
        "Review intern performance against a conversion plan"
      ],
      outcomes: [
        "86+ professor and faculty partnerships",
        "About 500 students a year on the East Coast territory",
        "10 - 30 interns per semester with about 70% conversion"
      ]
    },
    {
      num: "04",
      title: "High-Volume Screening and Recruiting Operations",
      summary: "Led Tesla AI training project screening, reviewing 200+ resumes a day and running 20+ screening calls a day, plus recruiter training. Built 20+ live recruiting dashboards and daily executive presentations.",
      deliverables: [
        "High-volume resume review and screen process",
        "Recruiter training for the screening standard",
        "20+ live recruiting dashboards",
        "Daily executive presentations"
      ],
      cadence: [
        "200+ resumes reviewed a day",
        "20+ screening calls a day",
        "Daily reporting so leaders can see throughput and quality"
      ],
      outcomes: [
        "20 hires a month with a 2-week average time to fill",
        "90% offer acceptance rate",
        "A trained screening bench that can hold the daily volume"
      ]
    },
    {
      num: "05",
      title: "Global and Distributed Team Leadership",
      summary: "Managed up to 7 direct reports, mentored teams of 1 - 5 junior recruiters, led globally distributed recruiting teams across time zones, and executed international hiring, including the Philippines.",
      deliverables: [
        "Direct leadership of up to 7 recruiters",
        "Mentorship for teams of 1 - 5 junior recruiters",
        "Coverage plans across time zones",
        "International hiring execution, including the Philippines"
      ],
      cadence: [
        "Set the weekly req load and quality bar",
        "Coach junior recruiters on intake, screens, and close",
        "Keep distributed teams aligned across time zones"
      ],
      outcomes: [
        "7 direct reports led",
        "Junior recruiters developed into a working bench",
        "International hiring completed across distributed teams"
      ]
    }
  ];

  var PLAYBOOK_FAMILIES = [
    {
      id: "aiml",
      num: "01",
      title: "AI/ML & Engineering",
      body: "6+ AI/ML/LLM engineer searches closed in the past 12 months, plus Director of IT, process engineers, process integration and process control engineers, and photolithography and deposition engineers."
    },
    {
      id: "ops",
      num: "02",
      title: "Operations & Technical",
      body: "Equipment and production technicians, QC inspectors, and program managers."
    },
    {
      id: "gtm",
      num: "03",
      title: "Go-to-Market & Talent",
      body: "Account development reps and corporate recruiters."
    },
    {
      id: "campus",
      num: "04",
      title: "Campus, Early Career & Global",
      body: "About 5 years of campus and early-career recruiting, including about 500 students a year on a territory and 10 - 30 interns per semester, plus international recruiting experience hiring from the Philippines and managing globally distributed recruiting teams across time zones."
    }
  ];

  /* Spotlight Search Index */
  var SEARCH_INDEX = [
    { app: "role-confidential", title: "Confidential Tech", sub: "Corporate Recruiter (Contract), July 2026 to Present", sq: "sq-confidential", code: "CT", keys: "confidential technology companies contract southern california july 2026 present 24 evergreen reqs ceo cfo junior recruiters 2027 growth" },
    { app: "role-accounting", title: "Top 10 Firm", sub: "Top 10 U.S. Public Accounting Firm (Nov 2024 - May 2026)", sq: "sq-accounting", code: "10", keys: "top 10 public accounting firm campus early career recruiter intern interns 70 conversion 86 university partnerships professor faculty" },
    { app: "role-tesla", title: "Tesla", sub: "AI Training Project, high-volume technical screening", sq: "sq-tesla", code: "TS", keys: "tesla ai training project 200 resumes 20 screens high volume technical screening recruiter training" },
    { app: "role-acima", title: "Acima & ILT", sub: "Acima and ILT Academy, 0-to-1 recruiting infrastructure", sq: "sq-acima", code: "AI", keys: "acima ilt academy startup recruiting builds 0-to-1 infrastructure 50 faster time to hire" },
    { app: "role-pines", title: "Thousand Pines", sub: "0-to-1 recruiting program build", sq: "sq-pines", code: "TP", keys: "thousand pines recruiting program build from scratch 50 faster time to hire" },
    { app: "role-liberty", title: "Liberty Univ.", sub: "Liberty University (2015 - 2018), East Coast territory", sq: "sq-liberty", code: "LU", keys: "liberty university 2015 2018 east coast territory 500 students campus early career" },
    { app: "engine", title: "Hiring Engine", sub: "Verified metrics & Baseline vs. With Ezra's Program", sq: "sq-engine", code: "HE", keys: "hiring engine 11 years 2 weeks 2 wks 20 hires month 90 acceptance 7 direct reports 24 evergreen 20 dashboards baseline before after metrics" },
    { app: "capabilities", title: "Capabilities", sub: "5 core recruiting capabilities & deliverables", sq: "sq-capabilities", code: "CP", keys: "capabilities 0-to-1 ai ml llm director of it campus screening operations global distributed philippines ats rubrics" },
    { app: "playbook", title: "Role Playbook", sub: "4 approved generic role families", sq: "sq-playbook", code: "RP", keys: "role playbook ai ml engineering process photolithography deposition technicians qc inspectors program managers account development corporate recruiters philippines" },
    { app: "media", title: "Media Studio", sub: "Video Version of Resume & Career Journey Podcast (Coming Soon)", sq: "sq-media", code: "MS", keys: "media studio video version career journey podcast coming soon preview" },
    { app: "education", title: "Education", sub: "B.A. in Psychology, University of the Cumberlands", sq: "sq-education", code: "ED", keys: "education ba psychology university of the cumberlands degree southern california santa barbara los angeles remote" },
    { app: "settings", title: "Settings", sub: "Themes, Reduce Motion, Replay Boot, Coffee Shop link", sq: "sq-settings", code: "ST", keys: "settings theme wallpaper midnight titanium warm espresso daylight ceramic reduce motion replay boot coffee shop" },
    { app: "phone", title: "Phone", sub: "Call or copy 385-910-6755", sq: "sq-phone", code: "PH", keys: "phone call dialer 385-910-6755 contact number" },
    { app: "mail", title: "Mail", sub: "Email or copy ezrakeegananderson@gmail.com", sq: "sq-mail", code: "ML", keys: "mail email ezrakeegananderson@gmail.com contact message" },
    { app: "linkedin", title: "LinkedIn", sub: "linkedin.com/in/ezra-anderson-89469756", sq: "sq-linkedin", code: "in", keys: "linkedin profile network social contact" }
  ];

  /* ==========================================================================
     FIRST-BOOT SEQUENCE & DYNAMIC ISLAND
     ========================================================================== */
  var bootScreen = document.getElementById("boot-screen");
  var bootUnlockBtn = document.getElementById("boot-unlock");
  var bootSkipBtn = document.getElementById("boot-skip");
  var dynamicIsland = document.getElementById("dynamic-island");
  var islandCard = document.getElementById("island-card");
  var homeScreen = document.getElementById("home-screen");

  var bootPhaseTimer = null;
  var bootAutoTimer = null;
  var islandPulseTimer = null;

  function clearBootTimers() {
    clearTimeout(bootPhaseTimer);
    clearTimeout(bootAutoTimer);
  }

  function pulseDynamicIsland() {
    if (!dynamicIsland) return;
    dynamicIsland.classList.add("is-expanded");
    clearTimeout(islandPulseTimer);
    islandPulseTimer = setTimeout(function () {
      if (islandCard && islandCard.hidden) {
        dynamicIsland.classList.remove("is-expanded");
      }
    }, 3200);
  }

  function dismissBoot(immediate) {
    clearBootTimers();
    if (!bootScreen) return;
    bootScreen.classList.add("is-dismissed");
    bootScreen.setAttribute("aria-hidden", "true");
    if (!immediate) {
      setTimeout(pulseDynamicIsland, 380);
    }
  }

  function startBootSequence(forcePlay) {
    if (!bootScreen) return;
    clearBootTimers();
    closeIslandCard();
    closeSpotlight(false);
    closeApp(false);

    if (isMotionReduced() && !forcePlay) {
      dismissBoot(true);
      return;
    }

    bootScreen.removeAttribute("aria-hidden");
    bootScreen.classList.remove("is-dismissed", "is-phase-2");
    bootScreen.classList.add("is-phase-1");

    bootPhaseTimer = setTimeout(function () {
      bootScreen.classList.remove("is-phase-1");
      bootScreen.classList.add("is-phase-2");
    }, 850);

    bootAutoTimer = setTimeout(function () {
      dismissBoot(false);
    }, 3400);
  }

  if (bootUnlockBtn) {
    bootUnlockBtn.addEventListener("click", function () {
      dismissBoot(false);
    });
  }
  if (bootSkipBtn) {
    bootSkipBtn.addEventListener("click", function () {
      dismissBoot(false);
    });
  }
  if (bootScreen) {
    var touchStartY = null;
    bootScreen.addEventListener("touchstart", function (e) {
      if (e.touches && e.touches[0]) touchStartY = e.touches[0].clientY;
    }, { passive: true });
    bootScreen.addEventListener("touchend", function (e) {
      if (touchStartY !== null && e.changedTouches && e.changedTouches[0]) {
        if (touchStartY - e.changedTouches[0].clientY > 36) dismissBoot(false);
      }
      touchStartY = null;
    }, { passive: true });
  }

  /* Dynamic Island toggle */
  function closeIslandCard() {
    if (!islandCard || !dynamicIsland) return;
    islandCard.hidden = true;
    dynamicIsland.setAttribute("aria-expanded", "false");
    dynamicIsland.classList.remove("is-expanded");
  }

  if (dynamicIsland && islandCard) {
    dynamicIsland.addEventListener("click", function () {
      var willOpen = islandCard.hidden;
      islandCard.hidden = !willOpen;
      dynamicIsland.setAttribute("aria-expanded", String(willOpen));
      dynamicIsland.classList.toggle("is-expanded", willOpen);
    });
  }

  /* ==========================================================================
     NATIVE APP RENDERERS & NAVIGATION
     ========================================================================== */
  var appSheet = document.getElementById("app-sheet");
  var appNavTitle = document.getElementById("app-nav-title");
  var appNavBadge = document.getElementById("app-nav-badge");
  var appContent = document.getElementById("app-content");
  var appBackBtn = document.getElementById("app-back-btn");
  var appHomeIndicator = document.getElementById("app-home-indicator");
  var activeAppId = null;

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function renderRoleApp(roleId) {
    var role = ROLES[roleId];
    var idx = ROLE_ORDER.indexOf(roleId);
    var prevId = ROLE_ORDER[(idx - 1 + ROLE_ORDER.length) % ROLE_ORDER.length];
    var nextId = ROLE_ORDER[(idx + 1) % ROLE_ORDER.length];

    var statsHtml = role.stats.map(function (s) {
      return '<div class="stat-box"><strong>' + escapeHtml(s.val) + '</strong><span>' + escapeHtml(s.label) + '</span></div>';
    }).join("");

    var tagsHtml = role.tags.map(function (t) {
      return '<span class="tag-chip">' + escapeHtml(t) + '</span>';
    }).join("");

    var bulletsHtml = role.highlights.map(function (h) {
      return '<li>' + escapeHtml(h) + '</li>';
    }).join("");

    return (
      '<div class="native-hero">' +
        '<span class="app-squircle ' + role.sqClass + '" aria-hidden="true">' +
          '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="8"/><path d="M9.5 12.2l1.8 1.8 3.6-3.8" stroke-linecap="round" stroke-linejoin="round"/></svg>' +
        '</span>' +
        '<div>' +
          '<p class="native-kicker">' + escapeHtml(role.kicker) + ' &middot; ' + escapeHtml(role.dates) + '</p>' +
          '<h3 class="native-title">' + escapeHtml(role.title) + '</h3>' +
          (role.subtitle ? '<p class="native-sub">' + escapeHtml(role.subtitle) + '</p>' : '') +
        '</div>' +
      '</div>' +
      '<div class="tag-row">' + tagsHtml + '</div>' +
      '<div class="stat-strip">' + statsHtml + '</div>' +
      '<div class="native-card">' +
        '<h3>Verified Overview</h3>' +
        '<p>' + escapeHtml(role.summary) + '</p>' +
      '</div>' +
      '<div class="native-card">' +
        '<h3>Key Highlights</h3>' +
        '<ul class="native-list">' + bulletsHtml + '</ul>' +
      '</div>' +
      '<div class="role-pager">' +
        '<button class="pager-btn" type="button" data-launch-app="' + prevId + '">' +
          '<span class="pager-dir">&larr; Prev Role</span>' +
          '<span class="pager-label">' + escapeHtml(ROLES[prevId].shortLabel) + '</span>' +
        '</button>' +
        '<button class="pager-btn pager-btn-next" type="button" data-launch-app="' + nextId + '">' +
          '<span class="pager-dir">Next Role &rarr;</span>' +
          '<span class="pager-label">' + escapeHtml(ROLES[nextId].shortLabel) + '</span>' +
        '</button>' +
      '</div>'
    );
  }

  function renderEngineApp() {
    var rowsHtml = ENGINE_ROWS.map(function (r, i) {
      return (
        '<div class="engine-row-card" data-engine-idx="' + i + '">' +
          '<div class="engine-row-top">' +
            '<span class="engine-row-label">' + escapeHtml(r.label) + '</span>' +
            '<span class="engine-row-val" data-baseline="' + escapeHtml(r.baseline) + '" data-program="' + escapeHtml(r.program) + '">' + escapeHtml(r.program) + '</span>' +
          '</div>' +
          '<div class="engine-bar-track" aria-hidden="true">' +
            '<span class="engine-bar-fill" data-baseline="' + r.baselineW + '" data-program="' + r.programW + '" style="--w:' + r.programW + '%"></span>' +
          '</div>' +
          '<p class="engine-row-note">' + escapeHtml(r.note) + '</p>' +
        '</div>'
      );
    }).join("");

    return (
      '<div class="native-card">' +
        '<p class="native-kicker">Verified Record</p>' +
        '<h3 class="native-title">The 0-to-1 Hiring Engine</h3>' +
        '<p>Stand up a repeatable process, fill the roles, and show the numbers. Compare the unbuilt baseline against Ezra&#39;s live recruiting operating system.</p>' +
      '</div>' +
      '<div class="stat-strip">' +
        '<div class="stat-box"><strong>11+ yrs</strong><span>Full-cycle recruiting</span></div>' +
        '<div class="stat-box"><strong>3</strong><span>0-to-1 programs built</span></div>' +
        '<div class="stat-box"><strong>2 wks</strong><span>Avg time to fill</span></div>' +
        '<div class="stat-box"><strong>20 / mo</strong><span>Peak hires</span></div>' +
        '<div class="stat-box"><strong>90%</strong><span>Offer acceptance</span></div>' +
        '<div class="stat-box"><strong>7</strong><span>Direct reports</span></div>' +
      '</div>' +
      '<div class="segmented" role="tablist" aria-label="Hiring engine comparison">' +
        '<button class="seg-btn" type="button" role="tab" aria-selected="false" data-engine-mode="baseline">Baseline (Before)</button>' +
        '<button class="seg-btn is-active" type="button" role="tab" aria-selected="true" data-engine-mode="program">With Ezra&#39;s Program</button>' +
      '</div>' +
      '<p class="native-kicker" id="engine-mode-kicker" style="margin:2px 2px -4px;">With Ezra&#39;s Program</p>' +
      rowsHtml +
      '<p class="engine-row-note" style="padding:0 4px;">Program figures are the verified results. Baseline time to fill is shown as about twice the 2-week average, matching the verified cut of roughly 50%. Other baseline rows describe the unbuilt state of a 0-to-1 program.</p>'
    );
  }

  function renderCapabilitiesApp() {
    var itemsHtml = CAPABILITIES.map(function (c, i) {
      var open = i === 0;
      return (
        '<div class="cap-item' + (open ? ' is-open' : '') + '">' +
          '<button class="cap-trigger" type="button" aria-expanded="' + String(open) + '">' +
            '<span class="cap-trigger-meta">' +
              '<span class="cap-num">CAPABILITY ' + c.num + '</span>' +
              '<span class="cap-name">' + escapeHtml(c.title) + '</span>' +
            '</span>' +
            '<svg class="cap-chev" viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 6l4 4 4-4" stroke-linecap="round" stroke-linejoin="round"/></svg>' +
          '</button>' +
          '<div class="cap-body"' + (open ? '' : ' hidden') + '>' +
            '<p class="cap-body-summary">' + escapeHtml(c.summary) + '</p>' +
            '<div><p class="cap-subhead">Deliverables</p><ul class="native-list">' +
              c.deliverables.map(function (d) { return '<li>' + escapeHtml(d) + '</li>'; }).join("") +
            '</ul></div>' +
            '<div><p class="cap-subhead">Operating Cadence</p><ul class="native-list">' +
              c.cadence.map(function (d) { return '<li>' + escapeHtml(d) + '</li>'; }).join("") +
            '</ul></div>' +
            '<div><p class="cap-subhead">Outcomes</p><ul class="native-list">' +
              c.outcomes.map(function (d) { return '<li>' + escapeHtml(d) + '</li>'; }).join("") +
            '</ul></div>' +
          '</div>' +
        '</div>'
      );
    }).join("");

    return (
      '<div class="native-card">' +
        '<p class="native-kicker">5 Core Pillars</p>' +
        '<h3 class="native-title">Five ways I help hiring teams</h3>' +
        '<p>Practical skills for teams that need a builder, a closer, and a clear operator in the same seat. Tap any capability to expand deliverables and outcomes.</p>' +
      '</div>' +
      itemsHtml
    );
  }

  function renderPlaybookApp() {
    var cardsHtml = PLAYBOOK_FAMILIES.map(function (f) {
      return (
        '<div class="native-card" data-playbook-cat="' + f.id + '">' +
          '<p class="native-kicker">Family ' + f.num + '</p>' +
          '<h3>' + escapeHtml(f.title) + '</h3>' +
          '<p>' + escapeHtml(f.body) + '</p>' +
        '</div>'
      );
    }).join("");

    return (
      '<div class="native-card">' +
        '<p class="native-kicker">Search Range</p>' +
        '<h3 class="native-title">Approved Role Playbook</h3>' +
        '<p>Role families I have closed, grouped for hiring managers who need to see search range without a full resume walkthrough.</p>' +
      '</div>' +
      '<div class="filter-pills" role="group" aria-label="Filter role families">' +
        '<button class="filter-pill-btn is-active" type="button" data-pb-filter="all">All</button>' +
        '<button class="filter-pill-btn" type="button" data-pb-filter="aiml">AI/ML &amp; Eng</button>' +
        '<button class="filter-pill-btn" type="button" data-pb-filter="ops">Ops &amp; Tech</button>' +
        '<button class="filter-pill-btn" type="button" data-pb-filter="gtm">GTM &amp; Talent</button>' +
        '<button class="filter-pill-btn" type="button" data-pb-filter="campus">Campus &amp; Global</button>' +
      '</div>' +
      cardsHtml
    );
  }

  function renderMediaApp() {
    return (
      '<div class="native-card">' +
        '<p class="native-kicker" id="media-kicker">Two Previews</p>' +
        '<h3 class="native-title">Media Studio</h3>' +
        '<p>New ways to review the work: a video version of my resume, and a podcast on the career journey behind the record.</p>' +
      '</div>' +
      '<div class="vs-published" id="published-videos" data-video-src="../videos.json" hidden></div>' +
      '<article class="media-card">' +
        '<div class="media-art media-art-video">' +
          '<div>' +
            '<span class="media-badge">Coming Soon</span>' +
            '<h3 class="media-art-title">Video Version of Resume - Coming Soon</h3>' +
          '</div>' +
          '<svg viewBox="0 0 36 36" width="34" height="34" fill="none" aria-hidden="true"><circle cx="18" cy="18" r="15" stroke="rgba(255,255,255,0.4)" stroke-width="1.8"/><path d="M15 12.5l9 5.5-9 5.5v-11z" fill="#e0b97b"/></svg>' +
        '</div>' +
        '<div class="media-body">' +
          '<p><strong>A walkthrough of the recruiting work.</strong> An upcoming video version of my resume will walk through my recruiting skills and body of work: program builds, technical and campus search, high-volume screening, and the reporting rhythm hiring leaders use.</p>' +
          '<p>The film is in production. This portfolio remains the complete written record in the meantime.</p>' +
        '</div>' +
      '</article>' +
      '<article class="media-card">' +
        '<div class="media-art media-art-podcast">' +
          '<div>' +
            '<span class="media-badge">Coming Soon</span>' +
            '<h3 class="media-art-title">Career Journey Podcast - Coming Soon</h3>' +
          '</div>' +
          '<svg viewBox="0 0 36 36" width="34" height="34" fill="none" aria-hidden="true"><rect x="14" y="8" width="8" height="13" rx="4" stroke="#e0b97b" stroke-width="2"/><path d="M10.5 18a7.5 7.5 0 0 0 15 0M18 25.5V29M14.5 29h7" stroke="rgba(255,255,255,0.55)" stroke-width="2" stroke-linecap="round"/></svg>' +
        '</div>' +
        '<div class="media-body">' +
          '<p><strong>Conversations on the path behind the work.</strong> An upcoming podcast will follow my career journey, from campus recruiting and early-career pipelines to building hiring engines from scratch.</p>' +
          '<p>Episodes will cover the searches, the team leadership, and the decisions behind 11+ years of talent acquisition work.</p>' +
        '</div>' +
      '</article>'
    );
  }

  function renderEducationApp() {
    return (
      '<div class="native-hero">' +
        '<span class="app-squircle sq-education" aria-hidden="true">' +
          '<svg viewBox="0 0 36 36" fill="none"><path d="M7.5 14.5L18 9.5l10.5 5-10.5 5-10.5-5z" stroke="currentColor" stroke-width="2.1" stroke-linejoin="round"/><path d="M11.5 17v6.2c0 1.8 2.9 3.3 6.5 3.3s6.5-1.5 6.5-3.3V17" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"/></svg>' +
        '</span>' +
        '<div>' +
          '<p class="native-kicker">Academic Credential</p>' +
          '<h3 class="native-title">B.A. in Psychology</h3>' +
          '<p class="native-sub">University of the Cumberlands</p>' +
        '</div>' +
      '</div>' +
      '<div class="native-card">' +
        '<h3>Practice Focus Areas</h3>' +
        '<ul class="native-list">' +
          '<li>Senior, Lead, and Staff Recruiter seats</li>' +
          '<li>Recruiting Manager and Director of Talent Acquisition roles</li>' +
          '<li>Campus and University Recruiting programs</li>' +
          '<li>Entertainment and Tech Recruiting</li>' +
        '</ul>' +
      '</div>' +
      '<div class="native-card">' +
        '<h3>Location &amp; Footprint</h3>' +
        '<p>Southern California: Santa Barbara, Los Angeles, and Remote US. Experienced leading globally distributed recruiting teams across time zones.</p>' +
      '</div>'
    );
  }

  function renderSettingsApp() {
    return (
      '<div class="native-card">' +
        '<p class="native-kicker">Appearance</p>' +
        '<h3>Wallpaper &amp; Finish</h3>' +
        '<div class="theme-grid" role="group" aria-label="Wallpaper theme">' +
          '<button class="theme-swatch-btn' + (currentTheme === 'titanium' ? ' is-active' : '') + '" type="button" data-set-theme="titanium">' +
            '<span class="theme-preview tp-titanium" aria-hidden="true"></span>' +
            '<span>Midnight Titanium</span>' +
          '</button>' +
          '<button class="theme-swatch-btn' + (currentTheme === 'espresso' ? ' is-active' : '') + '" type="button" data-set-theme="espresso">' +
            '<span class="theme-preview tp-espresso" aria-hidden="true"></span>' +
            '<span>Warm Espresso</span>' +
          '</button>' +
          '<button class="theme-swatch-btn' + (currentTheme === 'ceramic' ? ' is-active' : '') + '" type="button" data-set-theme="ceramic">' +
            '<span class="theme-preview tp-ceramic" aria-hidden="true"></span>' +
            '<span>Daylight Ceramic</span>' +
          '</button>' +
        '</div>' +
      '</div>' +
      '<div class="settings-row">' +
        '<div>' +
          '<strong>Reduce Motion</strong>' +
          '<span>Simplify spring transitions and boot animation</span>' +
        '</div>' +
        '<button class="os-switch" id="toggle-reduce-motion" type="button" role="switch" aria-checked="' + String(userReduceMotion) + '" aria-label="Reduce Motion">' +
          '<span class="os-switch-knob"></span>' +
        '</button>' +
      '</div>' +
      '<div class="action-stack">' +
        '<button class="native-action-btn native-action-primary" type="button" id="settings-replay-boot">Replay Boot Welcome</button>' +
        '<a class="native-action-btn" href="../">Switch to Coffee Shop Edition &rarr;</a>' +
      '</div>'
    );
  }

  function renderPhoneApp() {
    return (
      '<div class="native-hero">' +
        '<span class="app-squircle sq-phone" aria-hidden="true">' +
          '<svg viewBox="0 0 36 36" fill="none"><path d="M12.3 10.2l3.1 3.7-1.7 2.1a11.8 11.8 0 0 0 6.3 6.3l2.1-1.7 3.7 3.1-1.6 2.7a2.6 2.6 0 0 1-2.8 1.2c-6.8-1.4-12.2-6.8-13.6-13.6a2.6 2.6 0 0 1 1.2-2.8l3.3-1z" stroke="currentColor" stroke-width="2.1" stroke-linejoin="round"/></svg>' +
        '</span>' +
        '<div>' +
          '<p class="native-kicker">Direct Line</p>' +
          '<h3 class="native-title">385-910-6755</h3>' +
          '<p class="native-sub">Ezra Anderson &middot; Southern California &amp; Remote US</p>' +
        '</div>' +
      '</div>' +
      '<div class="native-card">' +
        '<h3>Let&#39;s Talk</h3>' +
        '<p>If you are reviewing my resume for a Senior, Lead, or Staff Recruiter role, Recruiting Manager, Director of Talent Acquisition, Campus or University Recruiting, or Entertainment and Tech Recruiting, I would welcome a conversation.</p>' +
      '</div>' +
      '<div class="action-stack">' +
        '<a class="native-action-btn native-action-primary" href="tel:+13859106755">Call 385-910-6755</a>' +
        '<button class="native-action-btn" type="button" data-copy-val="385-910-6755" data-copy-label="Phone">Copy Phone Number</button>' +
      '</div>'
    );
  }

  function renderMailApp() {
    return (
      '<div class="native-hero">' +
        '<span class="app-squircle sq-mail" aria-hidden="true">' +
          '<svg viewBox="0 0 36 36" fill="none"><rect x="7.5" y="10.5" width="21" height="15" rx="3" stroke="currentColor" stroke-width="2.1"/><path d="M9 12.5l9 6.8 9-6.8" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/></svg>' +
        '</span>' +
        '<div>' +
          '<p class="native-kicker">Direct Email</p>' +
          '<h3 class="native-title" style="word-break:break-all;font-size:15.5px;">ezrakeegananderson@gmail.com</h3>' +
          '<p class="native-sub">Anderson Talent Advisory</p>' +
        '</div>' +
      '</div>' +
      '<div class="native-card">' +
        '<h3>Compose Preview</h3>' +
        '<p><strong>To:</strong> ezrakeegananderson@gmail.com</p>' +
        '<p><strong>Subject:</strong> Recruiting Leadership Conversation</p>' +
      '</div>' +
      '<div class="action-stack">' +
        '<a class="native-action-btn native-action-primary" href="mailto:ezrakeegananderson@gmail.com?subject=Recruiting%20Leadership%20Conversation">Open in Mail App</a>' +
        '<button class="native-action-btn" type="button" data-copy-val="ezrakeegananderson@gmail.com" data-copy-label="Email">Copy Email Address</button>' +
      '</div>'
    );
  }

  function renderLinkedInApp() {
    return (
      '<div class="native-hero">' +
        '<span class="app-squircle sq-linkedin" aria-hidden="true">' +
          '<svg viewBox="0 0 36 36" fill="none"><rect x="9" y="15" width="3.6" height="11.5" rx="1" fill="currentColor"/><circle cx="10.8" cy="11.2" r="2.1" fill="currentColor"/><path d="M16.5 26.5V15h3.5v1.8c.9-1.3 2.3-2.1 4.2-2.1 3.1 0 4.8 2 4.8 5.4v6.4h-3.6v-5.7c0-1.7-.8-2.8-2.3-2.8-1.6 0-2.9 1.1-2.9 3v5.5h-3.7z" fill="currentColor"/></svg>' +
        '</span>' +
        '<div>' +
          '<p class="native-kicker">Public Profile</p>' +
          '<h3 class="native-title">Ezra Anderson</h3>' +
          '<p class="native-sub">linkedin.com/in/ezra-anderson-89469756</p>' +
        '</div>' +
      '</div>' +
      '<div class="native-card">' +
        '<h3>Connect on LinkedIn</h3>' +
        '<p>View public background, connect directly, or send a note regarding recruiting leadership, campus recruiting, or technical search opportunities.</p>' +
      '</div>' +
      '<div class="action-stack">' +
        '<a class="native-action-btn native-action-primary" href="https://www.linkedin.com/in/ezra-anderson-89469756" target="_blank" rel="noopener noreferrer">Open LinkedIn Profile &rarr;</a>' +
        '<button class="native-action-btn" type="button" data-copy-val="https://www.linkedin.com/in/ezra-anderson-89469756" data-copy-label="LinkedIn URL">Copy Profile Link</button>' +
      '</div>'
    );
  }

  function wireAppInteractions(appId) {
    if (!appContent) return;

    // Hiring Engine segmented toggle
    if (appId === "engine") {
      var segBtns = appContent.querySelectorAll("[data-engine-mode]");
      var kicker = appContent.querySelector("#engine-mode-kicker");
      segBtns.forEach(function (btn) {
        btn.addEventListener("click", function () {
          var mode = btn.getAttribute("data-engine-mode");
          segBtns.forEach(function (b) {
            var active = b === btn;
            b.classList.toggle("is-active", active);
            b.setAttribute("aria-selected", String(active));
          });
          if (kicker) {
            kicker.textContent = mode === "baseline"
              ? "Baseline: Before a Built Recruiting Engine"
              : "With Ezra's Program";
          }
          appContent.querySelectorAll(".engine-row-val").forEach(function (el) {
            el.textContent = el.getAttribute("data-" + mode) || "";
          });
          appContent.querySelectorAll(".engine-bar-fill").forEach(function (bar) {
            bar.style.setProperty("--w", (bar.getAttribute("data-" + mode) || "50") + "%");
          });
        });
      });
    }

    // Capabilities accordions
    if (appId === "capabilities") {
      appContent.querySelectorAll(".cap-trigger").forEach(function (trig) {
        trig.addEventListener("click", function () {
          var item = trig.closest(".cap-item");
          var body = item ? item.querySelector(".cap-body") : null;
          if (!item || !body) return;
          var willOpen = body.hidden;
          body.hidden = !willOpen;
          item.classList.toggle("is-open", willOpen);
          trig.setAttribute("aria-expanded", String(willOpen));
        });
      });
    }

    // Role Playbook filter pills
    if (appId === "playbook") {
      var pills = appContent.querySelectorAll("[data-pb-filter]");
      var cards = appContent.querySelectorAll("[data-playbook-cat]");
      pills.forEach(function (pill) {
        pill.addEventListener("click", function () {
          var cat = pill.getAttribute("data-pb-filter");
          pills.forEach(function (p) { p.classList.toggle("is-active", p === pill); });
          cards.forEach(function (c) {
            c.hidden = cat !== "all" && c.getAttribute("data-playbook-cat") !== cat;
          });
        });
      });
    }

    // Settings controls
    if (appId === "settings") {
      appContent.querySelectorAll("[data-set-theme]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          var theme = btn.getAttribute("data-set-theme");
          setTheme(theme);
          appContent.querySelectorAll("[data-set-theme]").forEach(function (b) {
            b.classList.toggle("is-active", b === btn);
          });
          showToast("Theme set to " + btn.textContent.trim());
        });
      });

      var motionSwitch = appContent.querySelector("#toggle-reduce-motion");
      if (motionSwitch) {
        motionSwitch.addEventListener("click", function () {
          userReduceMotion = !userReduceMotion;
          try {
            localStorage.setItem("ata_phone_reduce_motion", userReduceMotion ? "1" : "0");
          } catch (e) {}
          applyMotionClass();
          motionSwitch.setAttribute("aria-checked", String(userReduceMotion));
          showToast(userReduceMotion ? "Reduce Motion enabled" : "Spring animations enabled");
        });
      }

      var replayBtn = appContent.querySelector("#settings-replay-boot");
      if (replayBtn) {
        replayBtn.addEventListener("click", function () {
          startBootSequence(true);
        });
      }
    }

    // Copy buttons
    appContent.querySelectorAll("[data-copy-val]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        copyText(btn.getAttribute("data-copy-val") || "", btn.getAttribute("data-copy-label") || "Value");
      });
    });

    // Nested app launchers (e.g. Prev / Next Role)
    appContent.querySelectorAll("[data-launch-app]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        openApp(btn.getAttribute("data-launch-app"));
      });
    });
  }

  function openApp(appId) {
    if (!appId || !appSheet || !appContent) return;
    closeIslandCard();
    closeSpotlight(false);
    dismissBoot(true);

    var title = "";
    var badge = "";
    var html = "";

    if (ROLES[appId]) {
      title = ROLES[appId].navTitle;
      badge = ROLES[appId].badge;
      html = renderRoleApp(appId);
    } else if (appId === "engine") {
      title = "Hiring Engine";
      badge = "KPIs";
      html = renderEngineApp();
    } else if (appId === "capabilities") {
      title = "Capabilities";
      badge = "5 Pillars";
      html = renderCapabilitiesApp();
    } else if (appId === "playbook") {
      title = "Role Playbook";
      badge = "4 Families";
      html = renderPlaybookApp();
    } else if (appId === "media") {
      title = "Media Studio";
      badge = "Previews";
      html = renderMediaApp();
    } else if (appId === "education") {
      title = "Education";
      badge = "B.A.";
      html = renderEducationApp();
    } else if (appId === "settings") {
      title = "Settings";
      badge = "OS";
      html = renderSettingsApp();
    } else if (appId === "phone") {
      title = "Phone";
      badge = "Direct";
      html = renderPhoneApp();
    } else if (appId === "mail") {
      title = "Mail";
      badge = "Direct";
      html = renderMailApp();
    } else if (appId === "linkedin") {
      title = "LinkedIn";
      badge = "Profile";
      html = renderLinkedInApp();
    } else {
      return;
    }

    activeAppId = appId;
    appNavTitle.textContent = title;
    appNavBadge.textContent = badge;
    appContent.innerHTML = html;
    appContent.scrollTop = 0;

    // Retrigger launch animation cleanly
    appSheet.hidden = true;
    void appSheet.offsetWidth;
    appSheet.hidden = false;

    wireAppInteractions(appId);
    appNavTitle.focus();
  }

  function closeApp(restoreFocus) {
    if (!appSheet || appSheet.hidden) return;
    appSheet.hidden = true;
    activeAppId = null;
    if (restoreFocus && homeScreen) {
      homeScreen.focus();
    }
  }

  if (appBackBtn) {
    appBackBtn.addEventListener("click", function () { closeApp(true); });
  }
  if (appHomeIndicator) {
    appHomeIndicator.addEventListener("click", function () { closeApp(true); });
  }

  // Global app launcher binding (Home Screen, Dock, Island Card, Desktop Companion)
  document.querySelectorAll("[data-launch-app]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      openApp(btn.getAttribute("data-launch-app"));
    });
  });

  // Dock Home button
  var dockHomeBtn = document.getElementById("dock-home-btn");
  var homeScroll = document.getElementById("home-scroll");
  if (dockHomeBtn) {
    dockHomeBtn.addEventListener("click", function () {
      closeIslandCard();
      closeSpotlight(false);
      if (activeAppId) {
        closeApp(true);
      } else if (homeScroll) {
        homeScroll.scrollTo({ top: 0, behavior: isMotionReduced() ? "auto" : "smooth" });
      }
    });
  }

  /* ==========================================================================
     SPOTLIGHT SEARCH OVERLAY
     ========================================================================== */
  var spotlightOverlay = document.getElementById("spotlight-overlay");
  var spotlightInput = document.getElementById("spotlight-input");
  var spotlightResults = document.getElementById("spotlight-results");
  var openSpotlightBtn = document.getElementById("open-spotlight");
  var desktopSearchBtn = document.getElementById("desktop-open-search");
  var spotlightCancelBtn = document.getElementById("spotlight-cancel");
  var spotlightHomeBtn = document.getElementById("spotlight-home-indicator");

  function renderSpotlightResults(query) {
    if (!spotlightResults) return;
    var q = (query || "").trim().toLowerCase();
    var matches = SEARCH_INDEX.filter(function (item) {
      if (!q) return true;
      return (
        item.title.toLowerCase().indexOf(q) !== -1 ||
        item.sub.toLowerCase().indexOf(q) !== -1 ||
        item.keys.indexOf(q) !== -1
      );
    });

    if (matches.length === 0) {
      spotlightResults.innerHTML = '<li class="sp-empty">No matching apps for "' + escapeHtml(query) + '".</li>';
      return;
    }

    spotlightResults.innerHTML = matches.map(function (m) {
      return (
        '<li>' +
          '<button class="sp-result-btn" type="button" data-sp-open="' + m.app + '">' +
            '<span class="sp-result-dot ' + m.sq + '" aria-hidden="true">' + escapeHtml(m.code) + '</span>' +
            '<span class="sp-result-meta">' +
              '<strong>' + escapeHtml(m.title) + '</strong>' +
              '<span>' + escapeHtml(m.sub) + '</span>' +
            '</span>' +
          '</button>' +
        '</li>'
      );
    }).join("");

    spotlightResults.querySelectorAll("[data-sp-open]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        openApp(btn.getAttribute("data-sp-open"));
      });
    });
  }

  function openSpotlight() {
    if (!spotlightOverlay) return;
    closeIslandCard();
    dismissBoot(true);
    spotlightOverlay.hidden = false;
    if (spotlightInput) {
      spotlightInput.value = "";
      renderSpotlightResults("");
      setTimeout(function () { spotlightInput.focus(); }, 40);
    }
  }

  function closeSpotlight(restoreFocus) {
    if (!spotlightOverlay || spotlightOverlay.hidden) return;
    spotlightOverlay.hidden = true;
    if (restoreFocus && homeScreen) {
      homeScreen.focus();
    }
  }

  if (openSpotlightBtn) openSpotlightBtn.addEventListener("click", openSpotlight);
  if (desktopSearchBtn) desktopSearchBtn.addEventListener("click", openSpotlight);
  if (spotlightCancelBtn) spotlightCancelBtn.addEventListener("click", function () { closeSpotlight(true); });
  if (spotlightHomeBtn) spotlightHomeBtn.addEventListener("click", function () { closeSpotlight(true); });

  if (spotlightInput) {
    spotlightInput.addEventListener("input", function () {
      renderSpotlightResults(spotlightInput.value);
    });
  }

  document.querySelectorAll("[data-sp-query]").forEach(function (chip) {
    chip.addEventListener("click", function () {
      var q = chip.getAttribute("data-sp-query") || "";
      if (spotlightInput) {
        spotlightInput.value = q;
        renderSpotlightResults(q);
        spotlightInput.focus();
      }
    });
  });

  /* Desktop Replay Boot button */
  var desktopReplayBtn = document.getElementById("desktop-replay-boot");
  if (desktopReplayBtn) {
    desktopReplayBtn.addEventListener("click", function () {
      startBootSequence(true);
    });
  }

  /* Keyboard shortcuts */
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") {
      if (spotlightOverlay && !spotlightOverlay.hidden) {
        closeSpotlight(true);
      } else if (islandCard && !islandCard.hidden) {
        closeIslandCard();
      } else if (bootScreen && !bootScreen.classList.contains("is-dismissed")) {
        dismissBoot(false);
      } else if (activeAppId) {
        closeApp(true);
      }
    } else if (e.key === "/" && document.activeElement !== spotlightInput) {
      e.preventDefault();
      openSpotlight();
    }
  });

  /* Start brand-new phone boot sequence on initial load */
  startBootSequence(false);
})();
