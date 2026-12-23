/* Anderson Talent Advisory: POV Jazz Coffee Shop & 3D Resume Binder (zero dependencies) */
(function () {
  "use strict";

  var reduceQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  var reduceMotion = reduceQuery.matches;

  /* ---------- toast helper ---------- */
  var toastEl = document.getElementById("toast");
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

  /* ---------- scroll progress bar ---------- */
  var progressSpan = document.querySelector(".scroll-progress span");
  function updateScrollProgress() {
    if (!progressSpan) return;
    var doc = document.documentElement;
    var max = doc.scrollHeight - doc.clientHeight;
    var p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
    progressSpan.style.setProperty("--p", p.toFixed(4));
  }
  window.addEventListener("scroll", updateScrollProgress, { passive: true });
  updateScrollProgress();

  /* ---------- mobile nav drawer ---------- */
  var navToggle = document.querySelector(".nav-toggle");
  var siteNav = document.getElementById("site-nav");
  var toggleLabel = navToggle ? navToggle.querySelector(".nav-toggle-label") : null;

  function setNavOpen(open, returnFocus) {
    if (!navToggle || !siteNav) return;
    navToggle.setAttribute("aria-expanded", String(open));
    navToggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    if (toggleLabel) toggleLabel.textContent = open ? "Close" : "Menu";
    siteNav.classList.toggle("is-open", open);
    if (!open && returnFocus) navToggle.focus();
  }

  if (navToggle) {
    navToggle.addEventListener("click", function () {
      setNavOpen(navToggle.getAttribute("aria-expanded") !== "true");
    });
  }
  document.addEventListener("click", function (event) {
    if (!siteNav || !navToggle || navToggle.getAttribute("aria-expanded") !== "true") return;
    if (!siteNav.contains(event.target) && !navToggle.contains(event.target)) {
      setNavOpen(false);
    }
  });
  window.addEventListener("resize", function () {
    if (window.innerWidth > 1080) setNavOpen(false);
  });

  /* ==========================================================================
     1. 3-ACT CINEMATIC COFFEE-POUR INTRO
     ========================================================================== */
  var introOverlay = document.getElementById("intro-overlay");
  var introCaption = document.getElementById("intro-caption");
  var introActDots = Array.prototype.slice.call(document.querySelectorAll(".intro-act-dot"));
  var introSkipBtn = document.getElementById("intro-skip");
  var introJazzBtn = document.getElementById("intro-enter-jazz");
  var headerReplayBtn = document.getElementById("header-replay-intro");
  var footerReplayBtn = document.getElementById("footer-replay-intro");
  var introTimers = [];

  function clearIntroTimers() {
    introTimers.forEach(function (t) { clearTimeout(t); });
    introTimers = [];
  }

  function setIntroAct(actNum, captionText) {
    if (!introOverlay) return;
    introOverlay.setAttribute("data-act", String(actNum));
    if (introCaption) introCaption.textContent = captionText;
    introActDots.forEach(function (dot) {
      dot.classList.toggle("is-active", dot.getAttribute("data-act") === String(actNum));
    });
  }

  function closeIntro(immediate) {
    clearIntroTimers();
    if (!introOverlay) return;
    if (immediate) {
      introOverlay.classList.remove("is-active", "is-exiting");
      introOverlay.setAttribute("aria-hidden", "true");
      return;
    }
    introOverlay.classList.add("is-exiting");
    introTimers.push(setTimeout(function () {
      introOverlay.classList.remove("is-active", "is-exiting");
      introOverlay.setAttribute("aria-hidden", "true");
    }, 680));
  }

  function playIntro() {
    if (!introOverlay || reduceMotion) return;
    clearIntroTimers();
    introOverlay.classList.remove("is-exiting");
    introOverlay.setAttribute("aria-hidden", "false");
    introOverlay.removeAttribute("data-act");
    introOverlay.classList.add("is-active");

    // Trigger Act 1 on next frame so CSS transitions animate cleanly from empty
    introTimers.push(setTimeout(function () {
      setIntroAct(1, "Brewing a fresh pot...");
    }, 60));

    // Act 2: Pouring into ceramic mug
    introTimers.push(setTimeout(function () {
      setIntroAct(2, "Pouring your cup...");
    }, 1500));

    // Act 3: Hand lifts mug and sets it at recruiting desk beside laptop
    introTimers.push(setTimeout(function () {
      setIntroAct(3, "Pulling up to the recruiting desk...");
    }, 2900));

    // Dissolve smoothly to live POV cafe table
    introTimers.push(setTimeout(function () {
      closeIntro(false);
    }, 4350));
  }

  if (introSkipBtn) {
    introSkipBtn.addEventListener("click", function () {
      closeIntro(false);
    });
  }
  if (introJazzBtn) {
    introJazzBtn.addEventListener("click", function () {
      startCafeJazz();
      closeIntro(false);
    });
  }
  if (headerReplayBtn) {
    headerReplayBtn.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: "smooth" });
      playIntro();
    });
  }
  if (footerReplayBtn) {
    footerReplayBtn.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: "smooth" });
      playIntro();
    });
  }

  if (!reduceMotion) {
    playIntro();
  }

  /* ==========================================================================
     2. 3D PAGE-FLIPPING RESUME MENU BINDER
     ========================================================================== */
  var binderSection = document.getElementById("resume-binder");
  var binderTabs = Array.prototype.slice.call(document.querySelectorAll(".binder-tab"));
  var binderPages = Array.prototype.slice.call(document.querySelectorAll(".binder-page"));
  var tocItems = Array.prototype.slice.call(document.querySelectorAll(".toc-item"));
  var dockBtns = Array.prototype.slice.call(document.querySelectorAll(".dock-btn"));
  var pageIndicator = document.getElementById("binder-page-indicator");
  var flipLeaf = document.getElementById("flip-leaf");
  var prevBtn = document.getElementById("binder-prev");
  var nextBtn = document.getElementById("binder-next");
  var curlNextBtn = document.getElementById("page-curl-next");

  var currentPage = 0;
  var totalPages = binderPages.length;
  var flipTimer = null;
  var swapTimer = null;

  function applyActivePage(index) {
    currentPage = index;

    binderPages.forEach(function (page, i) {
      var active = i === index;
      page.hidden = !active;
      page.classList.toggle("is-active", active);
    });

    binderTabs.forEach(function (tab, i) {
      var active = i === index;
      tab.classList.toggle("is-active", active);
      tab.setAttribute("aria-selected", String(active));
      tab.setAttribute("tabindex", active ? "0" : "-1");
    });

    tocItems.forEach(function (item) {
      item.classList.toggle("is-active", Number(item.getAttribute("data-jump-page")) === index);
    });

    dockBtns.forEach(function (btn) {
      btn.classList.toggle("is-active", Number(btn.getAttribute("data-jump-page")) === index);
    });

    if (pageIndicator) {
      pageIndicator.textContent = "Page 0" + (index + 1) + " / 0" + totalPages;
    }
  }

  function flipToPage(targetIndex, shouldScroll) {
    var clamped = ((targetIndex % totalPages) + totalPages) % totalPages;

    if (shouldScroll && binderSection) {
      binderSection.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
    }

    if (clamped === currentPage) {
      return;
    }

    var direction = clamped > currentPage ? "flip-forward" : "flip-backward";
    clearTimeout(flipTimer);
    clearTimeout(swapTimer);

    if (reduceMotion || !flipLeaf) {
      applyActivePage(clamped);
      return;
    }

    flipLeaf.classList.remove("flip-forward", "flip-backward");
    // Force reflow so rapid consecutive clicks still re-trigger the 3D flip
    void flipLeaf.offsetWidth;
    flipLeaf.classList.add(direction);

    swapTimer = setTimeout(function () {
      applyActivePage(clamped);
    }, 220);

    flipTimer = setTimeout(function () {
      flipLeaf.classList.remove("flip-forward", "flip-backward");
    }, 640);
  }

  binderTabs.forEach(function (tab) {
    tab.addEventListener("click", function () {
      flipToPage(Number(tab.getAttribute("data-page")), false);
    });
  });

  // All quick-jump triggers (header nav, laptop command dock, left TOC, Page 1 menu index)
  document.querySelectorAll("[data-jump-page]").forEach(function (el) {
    el.addEventListener("click", function (event) {
      var targetPage = Number(el.getAttribute("data-jump-page"));
      var isInsideBinder = Boolean(el.closest("#resume-binder"));
      if (el.tagName === "A") {
        event.preventDefault();
        setNavOpen(false);
      }
      flipToPage(targetPage, !isInsideBinder);
    });
  });

  if (prevBtn) {
    prevBtn.addEventListener("click", function () {
      flipToPage(currentPage - 1, false);
    });
  }
  if (nextBtn) {
    nextBtn.addEventListener("click", function () {
      flipToPage(currentPage + 1, false);
    });
  }
  if (curlNextBtn) {
    curlNextBtn.addEventListener("click", function () {
      flipToPage(currentPage + 1, false);
    });
  }

  // Keyboard navigation: Left / Right arrows flip binder pages, Escape closes intro or nav
  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") {
      if (introOverlay && introOverlay.classList.contains("is-active")) {
        closeIntro(false);
        return;
      }
      if (navToggle && navToggle.getAttribute("aria-expanded") === "true") {
        setNavOpen(false, true);
      }
      return;
    }

    var tag = event.target && event.target.tagName ? event.target.tagName.toLowerCase() : "";
    if (tag === "input" || tag === "textarea" || tag === "select") return;
    if (introOverlay && introOverlay.classList.contains("is-active")) return;

    if (event.key === "ArrowRight") {
      flipToPage(currentPage + 1, false);
    } else if (event.key === "ArrowLeft") {
      flipToPage(currentPage - 1, false);
    }
  });

  /* ==========================================================================
     3. INNER BINDER INTERACTIONS (FILTERS, CAPABILITIES, ENGINE, COPY)
     ========================================================================== */

  // Page 2: Roast Log filters
  var roastFilters = Array.prototype.slice.call(document.querySelectorAll("[data-roast-filter]"));
  var roastCards = Array.prototype.slice.call(document.querySelectorAll("#roast-list .roast-card"));
  var roastEmpty = document.getElementById("roast-empty");

  roastFilters.forEach(function (pill) {
    pill.addEventListener("click", function () {
      var filter = pill.getAttribute("data-roast-filter");
      roastFilters.forEach(function (p) { p.classList.toggle("is-active", p === pill); });
      var shown = 0;
      roastCards.forEach(function (card) {
        var tags = (card.getAttribute("data-tags") || "").split(/\s+/);
        var match = filter === "all" || tags.indexOf(filter) !== -1;
        card.hidden = !match;
        if (match) shown += 1;
      });
      if (roastEmpty) roastEmpty.hidden = shown > 0;
    });
  });

  // Page 3: 5 Capabilities selector
  var capTabs = Array.prototype.slice.call(document.querySelectorAll(".cap-tab"));
  var capPanels = Array.prototype.slice.call(document.querySelectorAll(".cap-panel"));

  capTabs.forEach(function (tab) {
    tab.addEventListener("click", function () {
      var idx = Number(tab.getAttribute("data-cap"));
      capTabs.forEach(function (t, i) {
        var active = i === idx;
        t.classList.toggle("is-active", active);
        t.setAttribute("aria-selected", String(active));
        t.setAttribute("tabindex", active ? "0" : "-1");
      });
      capPanels.forEach(function (panel, i) {
        var active = i === idx;
        panel.hidden = !active;
        panel.classList.toggle("is-active", active);
      });
    });
  });

  // Page 3: Cold Start vs Dialed In letterboard toggle
  var engineTabs = Array.prototype.slice.call(document.querySelectorAll(".engine-tab"));
  var engineKicker = document.getElementById("engine-kicker");
  var engineValues = Array.prototype.slice.call(document.querySelectorAll(".engine-value"));
  var engineBars = Array.prototype.slice.call(document.querySelectorAll(".engine-bar"));

  engineTabs.forEach(function (tab) {
    tab.addEventListener("click", function () {
      var mode = tab.getAttribute("data-engine");
      engineTabs.forEach(function (t) {
        var active = t === tab;
        t.classList.toggle("is-active", active);
        t.setAttribute("aria-selected", String(active));
        t.setAttribute("tabindex", active ? "0" : "-1");
      });
      if (engineKicker) {
        engineKicker.textContent = mode === "baseline"
          ? "Cold Start: Before a Built Recruiting Engine"
          : "Dialed In: With Ezra's Program";
      }
      engineValues.forEach(function (val) {
        val.textContent = val.getAttribute("data-" + mode) || val.textContent;
      });
      engineBars.forEach(function (bar) {
        var w = bar.getAttribute("data-" + mode) || "50";
        bar.style.setProperty("--w", w + "%");
      });
    });
  });

  // Page 4: Role Playbook filters
  var roleFilters = Array.prototype.slice.call(document.querySelectorAll("[data-role-filter]"));
  var roleItems = Array.prototype.slice.call(document.querySelectorAll("#role-board-list .role-board-item"));

  roleFilters.forEach(function (pill) {
    pill.addEventListener("click", function () {
      var filter = pill.getAttribute("data-role-filter");
      roleFilters.forEach(function (p) { p.classList.toggle("is-active", p === pill); });
      roleItems.forEach(function (item) {
        var cat = item.getAttribute("data-role-cat");
        item.hidden = filter !== "all" && cat !== filter;
      });
    });
  });

  // Page 6: Copy Email & Copy Phone buttons
  document.querySelectorAll(".copy-btn").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var text = btn.getAttribute("data-copy") || "";
      var label = btn.getAttribute("data-label") || "Contact";
      if (!text) return;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function () {
          showToast(label + " copied: " + text);
        }).catch(function () {
          fallbackCopy(text, label);
        });
      } else {
        fallbackCopy(text, label);
      }
    });
  });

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
     4. 100% FREE NON-COPYRIGHT WEB AUDIO COFFEE-SHOP JAZZ ENGINE
     Warm Rhodes chords, walking upright bass, brushed ride, optional cafe murmur
     ========================================================================== */
  var headerJazzBtn = document.getElementById("header-jazz-btn");
  var headerJazzLabel = headerJazzBtn ? headerJazzBtn.querySelector(".jazz-pill-label") : null;
  var tableJazzBtn = document.getElementById("table-jazz-btn");
  var tableJazzLabel = document.getElementById("table-jazz-label");
  var turntableCard = document.getElementById("turntable-card");
  var jazzStatusBadge = document.getElementById("jazz-status-badge");
  var volumeSlider = document.getElementById("jazz-volume");
  var murmurCheckbox = document.getElementById("cafe-murmur");

  var audioCtx = null;
  var masterGain = null;
  var musicGain = null;
  var murmurGain = null;
  var murmurSource = null;
  var noiseBuffer = null;
  var isPlaying = false;
  var schedulerId = null;
  var stepIndex = 0;

  // 8-bar relaxing jazz chord progression (Hz):
  // Cmaj9 -> Am9 -> Dm9 -> G13 -> Em9 -> A13 -> Dm9 -> G9sus4
  var progression = [
    { bass: [130.81, 146.83, 164.81, 196.00], chord: [261.63, 329.63, 392.00, 493.88, 587.33] },
    { bass: [110.00, 130.81, 146.83, 164.81], chord: [220.00, 261.63, 329.63, 392.00, 493.88] },
    { bass: [146.83, 164.81, 174.61, 130.81], chord: [293.66, 349.23, 440.00, 523.25, 659.25] },
    { bass: [98.00, 123.47, 146.83, 110.00],  chord: [246.94, 329.63, 349.23, 440.00, 587.33] },
    { bass: [164.81, 146.83, 123.47, 110.00], chord: [246.94, 293.66, 369.99, 392.00, 493.88] },
    { bass: [110.00, 138.59, 164.81, 146.83], chord: [277.18, 329.63, 392.00, 493.88, 554.37] },
    { bass: [146.83, 130.81, 110.00, 98.00],  chord: [293.66, 349.23, 440.00, 523.25, 659.25] },
    { bass: [98.00, 110.00, 130.81, 146.83],  chord: [261.63, 293.66, 349.23, 440.00, 523.25] }
  ];

  function createNoiseBuffer(ctx) {
    var length = ctx.sampleRate * 3;
    var buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    var data = buffer.getChannelData(0);
    var lastOut = 0;
    for (var i = 0; i < length; i++) {
      var white = Math.random() * 2 - 1;
      // Soft brown/pink warmth for cafe ambience
      data[i] = (lastOut + 0.03 * white) / 1.03;
      lastOut = data[i];
      data[i] *= 2.4;
    }
    return buffer;
  }

  function ensureAudio() {
    var AudioContextCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextCtor) return false;
    if (!audioCtx) {
      audioCtx = new AudioContextCtor();
      masterGain = audioCtx.createGain();
      musicGain = audioCtx.createGain();
      murmurGain = audioCtx.createGain();

      var vol = volumeSlider ? Number(volumeSlider.value) / 100 : 0.48;
      masterGain.gain.value = vol * 0.65;
      musicGain.gain.value = 0.85;
      murmurGain.gain.value = (murmurCheckbox && murmurCheckbox.checked) ? 0.14 : 0;

      musicGain.connect(masterGain);
      murmurGain.connect(masterGain);
      masterGain.connect(audioCtx.destination);

      noiseBuffer = createNoiseBuffer(audioCtx);
    }
    return true;
  }

  function startMurmurLayer() {
    if (!audioCtx || !noiseBuffer || murmurSource) return;
    var src = audioCtx.createBufferSource();
    src.buffer = noiseBuffer;
    src.loop = true;

    var lp = audioCtx.createBiquadFilter();
    lp.type = "bandpass";
    lp.frequency.value = 460;
    lp.Q.value = 0.65;

    src.connect(lp);
    lp.connect(murmurGain);
    src.start();
    murmurSource = src;
  }

  function stopMurmurLayer() {
    if (!murmurSource) return;
    try { murmurSource.stop(); } catch (e) {}
    try { murmurSource.disconnect(); } catch (e) {}
    murmurSource = null;
  }

  function playRhodesChord(notes, time, duration) {
    if (!audioCtx || !musicGain) return;
    var filter = audioCtx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(1450, time);
    filter.frequency.exponentialRampToValueAtTime(720, time + duration);
    filter.connect(musicGain);

    notes.forEach(function (freq, idx) {
      var osc = audioCtx.createOscillator();
      var over = audioCtx.createOscillator();
      var env = audioCtx.createGain();

      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, time);
      over.type = "triangle";
      over.frequency.setValueAtTime(freq * 2, time);

      var overGain = audioCtx.createGain();
      overGain.gain.setValueAtTime(0.08, time);
      overGain.gain.exponentialRampToValueAtTime(0.005, time + 0.5);

      var start = time + idx * 0.018;
      env.gain.setValueAtTime(0.0001, start);
      env.gain.linearRampToValueAtTime(0.048, start + 0.045);
      env.gain.exponentialRampToValueAtTime(0.0008, start + duration);

      osc.connect(env);
      over.connect(overGain);
      overGain.connect(env);
      env.connect(filter);

      osc.start(start);
      over.start(start);
      osc.stop(start + duration + 0.05);
      over.stop(start + duration + 0.05);
    });
  }

  function playWalkingBass(freq, time, duration) {
    if (!audioCtx || !musicGain) return;
    var osc = audioCtx.createOscillator();
    var filter = audioCtx.createBiquadFilter();
    var env = audioCtx.createGain();

    osc.type = "triangle";
    osc.frequency.setValueAtTime(freq, time);
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(340, time);

    env.gain.setValueAtTime(0.0001, time);
    env.gain.linearRampToValueAtTime(0.14, time + 0.025);
    env.gain.exponentialRampToValueAtTime(0.001, time + duration);

    osc.connect(filter);
    filter.connect(env);
    env.connect(musicGain);

    osc.start(time);
    osc.stop(time + duration + 0.04);
  }

  function playBrushRide(time, accent) {
    if (!audioCtx || !noiseBuffer || !musicGain) return;
    var src = audioCtx.createBufferSource();
    src.buffer = noiseBuffer;

    var hp = audioCtx.createBiquadFilter();
    hp.type = "highpass";
    hp.frequency.setValueAtTime(4800, time);

    var env = audioCtx.createGain();
    var peak = accent ? 0.022 : 0.012;
    env.gain.setValueAtTime(0.0001, time);
    env.gain.linearRampToValueAtTime(peak, time + 0.01);
    env.gain.exponentialRampToValueAtTime(0.0001, time + 0.14);

    src.connect(hp);
    hp.connect(env);
    env.connect(musicGain);

    src.start(time, Math.random() * 1.2, 0.18);
  }

  function playSoftClink(time) {
    if (!audioCtx || !murmurGain || !murmurCheckbox || !murmurCheckbox.checked) return;
    var osc = audioCtx.createOscillator();
    var env = audioCtx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(2150 + Math.random() * 480, time);
    env.gain.setValueAtTime(0.0001, time);
    env.gain.linearRampToValueAtTime(0.015, time + 0.006);
    env.gain.exponentialRampToValueAtTime(0.0001, time + 0.22);
    osc.connect(env);
    env.connect(murmurGain);
    osc.start(time);
    osc.stop(time + 0.25);
  }

  function scheduleBeat() {
    if (!isPlaying || !audioCtx) return;
    var now = audioCtx.currentTime + 0.04;
    var barIndex = Math.floor(stepIndex / 4) % progression.length;
    var beatInBar = stepIndex % 4;
    var bar = progression[barIndex];

    // Walking upright bass on every quarter beat (relaxed ~84 BPM -> ~714ms/beat)
    playWalkingBass(bar.bass[beatInBar], now, 0.62);

    // Warm Rhodes comping on beat 1 and gentle syncopated touch on beat 3
    if (beatInBar === 0) {
      playRhodesChord(bar.chord, now, 1.9);
    } else if (beatInBar === 2) {
      playRhodesChord(bar.chord.slice(1), now + 0.12, 1.15);
    }

    // Gentle brushed jazz ride pattern with subtle swing 8th
    playBrushRide(now, beatInBar === 0 || beatInBar === 2);
    if (beatInBar === 1 || beatInBar === 3) {
      playBrushRide(now + 0.45, false);
    }

    // Occasional gentle ceramic cup clink when cafe murmur is enabled
    if (beatInBar === 3 && Math.random() < 0.22) {
      playSoftClink(now + 0.28);
    }

    stepIndex += 1;
  }

  function syncJazzUI(playing) {
    if (headerJazzBtn) {
      headerJazzBtn.classList.toggle("is-playing", playing);
      headerJazzBtn.setAttribute("aria-pressed", String(playing));
    }
    if (headerJazzLabel) {
      headerJazzLabel.textContent = playing ? "Pause Jazz" : "Play Cafe Jazz";
    }
    if (tableJazzBtn) {
      tableJazzBtn.setAttribute("aria-pressed", String(playing));
    }
    if (tableJazzLabel) {
      tableJazzLabel.textContent = playing ? "Pause Cafe Jazz" : "Play Cafe Jazz";
    }
    if (turntableCard) {
      turntableCard.classList.toggle("is-playing", playing);
    }
    if (jazzStatusBadge) {
      jazzStatusBadge.textContent = playing ? "Spinning" : "Ready";
    }
  }

  function startCafeJazz() {
    if (!ensureAudio()) {
      showToast("Web Audio is unavailable in this browser.");
      return;
    }
    if (audioCtx.state === "suspended") {
      audioCtx.resume().catch(function () {});
    }
    if (isPlaying) return;
    isPlaying = true;
    startMurmurLayer();
    scheduleBeat();
    schedulerId = setInterval(scheduleBeat, 714);
    syncJazzUI(true);
  }

  function pauseCafeJazz() {
    isPlaying = false;
    clearInterval(schedulerId);
    schedulerId = null;
    stopMurmurLayer();
    if (audioCtx && audioCtx.state === "running") {
      audioCtx.suspend().catch(function () {});
    }
    syncJazzUI(false);
  }

  function toggleCafeJazz() {
    if (isPlaying) {
      pauseCafeJazz();
    } else {
      startCafeJazz();
    }
  }

  if (headerJazzBtn) headerJazzBtn.addEventListener("click", toggleCafeJazz);
  if (tableJazzBtn) tableJazzBtn.addEventListener("click", toggleCafeJazz);

  if (volumeSlider) {
    volumeSlider.addEventListener("input", function () {
      if (masterGain && audioCtx) {
        masterGain.gain.setTargetAtTime((Number(volumeSlider.value) / 100) * 0.65, audioCtx.currentTime, 0.05);
      }
    });
  }

  if (murmurCheckbox) {
    murmurCheckbox.addEventListener("change", function () {
      if (murmurGain && audioCtx) {
        murmurGain.gain.setTargetAtTime(murmurCheckbox.checked ? 0.14 : 0, audioCtx.currentTime, 0.08);
      }
    });
  }
})();
