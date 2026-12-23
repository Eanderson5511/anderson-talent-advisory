/* Anderson Talent Advisory: coffee shop interactions (no dependencies) */
(function () {
  "use strict";

  var reduceQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  var reduceMotion = reduceQuery.matches;

  /* ---------- mobile menu ---------- */
  var navToggle = document.querySelector(".nav-toggle");
  var siteNav = document.getElementById("site-nav");
  var toggleLabel = navToggle ? navToggle.querySelector(".nav-toggle-label") : null;

  function setNavOpen(open, returnFocus) {
    if (!navToggle || !siteNav) return;
    navToggle.setAttribute("aria-expanded", String(open));
    navToggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    if (toggleLabel) toggleLabel.textContent = open ? "Close" : "Menu";
    siteNav.classList.toggle("is-open", open);
    document.body.classList.toggle("nav-open", open);
    if (!open && returnFocus) navToggle.focus();
  }

  if (navToggle) {
    navToggle.addEventListener("click", function () {
      setNavOpen(navToggle.getAttribute("aria-expanded") !== "true");
    });
  }
  if (siteNav) {
    siteNav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () { setNavOpen(false); });
    });
  }
  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && navToggle && navToggle.getAttribute("aria-expanded") === "true") {
      setNavOpen(false, true);
    }
  });
  document.addEventListener("click", function (event) {
    if (!siteNav || !navToggle || navToggle.getAttribute("aria-expanded") !== "true") return;
    if (!siteNav.contains(event.target) && !navToggle.contains(event.target)) setNavOpen(false);
  });
  window.addEventListener("resize", function () {
    if (window.innerWidth > 1100) setNavOpen(false);
  });

  /* ---------- generic tablist keyboard support ---------- */
  function wireTabs(tabs, onSelect, orientation) {
    tabs.forEach(function (tab, index) {
      tab.addEventListener("click", function () { onSelect(index, false); });
      tab.addEventListener("keydown", function (event) {
        var next = null;
        var prevKeys = orientation === "vertical" ? ["ArrowUp", "ArrowLeft"] : ["ArrowLeft", "ArrowUp"];
        var nextKeys = orientation === "vertical" ? ["ArrowDown", "ArrowRight"] : ["ArrowRight", "ArrowDown"];
        if (nextKeys.indexOf(event.key) !== -1) next = (index + 1) % tabs.length;
        else if (prevKeys.indexOf(event.key) !== -1) next = (index - 1 + tabs.length) % tabs.length;
        else if (event.key === "Home") next = 0;
        else if (event.key === "End") next = tabs.length - 1;
        if (next === null) return;
        event.preventDefault();
        onSelect(next, true);
      });
    });
  }

  /* ---------- house menu tabs ---------- */
  var capTabs = Array.prototype.slice.call(document.querySelectorAll(".tasting-tab"));
  var capPanels = Array.prototype.slice.call(document.querySelectorAll(".tasting-panel"));
  function selectCapability(index, focus) {
    capTabs.forEach(function (tab, i) {
      var active = i === index;
      tab.classList.toggle("is-active", active);
      tab.setAttribute("aria-selected", String(active));
      tab.tabIndex = active ? 0 : -1;
    });
    capPanels.forEach(function (panel, i) {
      var active = i === index;
      panel.hidden = !active;
      panel.classList.toggle("is-active", active);
    });
    if (focus && capTabs[index]) capTabs[index].focus();
  }
  wireTabs(capTabs, selectCapability, "vertical");

  /* ---------- engine letterboard toggle ---------- */
  var engine = document.querySelector(".engine");
  var engineTabs = Array.prototype.slice.call(document.querySelectorAll(".engine-tab"));
  var enginePanel = document.getElementById("engine-panel");
  var engineKicker = document.getElementById("engine-kicker");
  function selectEngine(index, focus) {
    var tab = engineTabs[index];
    if (!tab) return;
    var view = tab.getAttribute("data-engine");
    engineTabs.forEach(function (t, i) {
      var active = i === index;
      t.classList.toggle("is-active", active);
      t.setAttribute("aria-selected", String(active));
      t.tabIndex = active ? 0 : -1;
    });
    if (engine) engine.setAttribute("data-view", view);
    if (enginePanel) enginePanel.setAttribute("aria-labelledby", tab.id);
    if (engineKicker) engineKicker.textContent = view === "baseline" ? "Cold Start: Baseline (Before Program)" : "Dialed In: With Ezra's Program";
    document.querySelectorAll(".engine-value").forEach(function (node) {
      node.textContent = node.getAttribute("data-" + view) || node.textContent;
    });
    document.querySelectorAll(".engine-bar").forEach(function (bar) {
      var w = bar.getAttribute("data-" + view);
      if (w) bar.style.setProperty("--w", w + "%");
    });
    if (focus) tab.focus();
  }
  wireTabs(engineTabs, selectEngine, "horizontal");
  if (engine) engine.setAttribute("data-view", "program");

  /* ---------- roast log filters ---------- */
  var roastPills = Array.prototype.slice.call(document.querySelectorAll("[data-filter]"));
  var roastCards = Array.prototype.slice.call(document.querySelectorAll(".roast-card"));
  var filterEmpty = document.getElementById("filter-empty");
  roastPills.forEach(function (pill) {
    pill.addEventListener("click", function () {
      var filter = pill.getAttribute("data-filter");
      roastPills.forEach(function (p) {
        var active = p === pill;
        p.classList.toggle("is-active", active);
        p.setAttribute("aria-pressed", String(active));
      });
      var shown = 0;
      roastCards.forEach(function (card) {
        var tags = (card.getAttribute("data-tags") || "").split(/\s+/);
        var show = filter === "all" || tags.indexOf(filter) !== -1;
        card.hidden = !show;
        if (show) {
          shown += 1;
          card.classList.add("is-visible");
        }
      });
      if (filterEmpty) filterEmpty.hidden = shown !== 0;
    });
  });

  /* ---------- role board filters ---------- */
  var rolePills = Array.prototype.slice.call(document.querySelectorAll("[data-role-filter]"));
  var boardItems = Array.prototype.slice.call(document.querySelectorAll(".board-item"));
  rolePills.forEach(function (pill) {
    pill.addEventListener("click", function () {
      var filter = pill.getAttribute("data-role-filter");
      rolePills.forEach(function (p) {
        var active = p === pill;
        p.classList.toggle("is-active", active);
        p.setAttribute("aria-pressed", String(active));
      });
      boardItems.forEach(function (item) {
        var match = filter === "all" || item.getAttribute("data-role") === filter;
        item.classList.toggle("is-dim", !match);
        item.classList.toggle("is-match", filter !== "all" && match);
      });
    });
  });

  /* ---------- copy buttons + toast ---------- */
  var toast = document.getElementById("toast");
  var toastTimer = 0;
  function showToast(message) {
    if (!toast) return;
    toast.hidden = false;
    toast.textContent = message;
    toast.classList.remove("is-in");
    void toast.offsetWidth;
    if (!reduceMotion) toast.classList.add("is-in");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      toast.hidden = true;
      toast.textContent = "";
    }, 2400);
  }

  function fallbackCopy(value) {
    var field = document.createElement("textarea");
    field.value = value;
    field.setAttribute("readonly", "");
    field.style.position = "fixed";
    field.style.left = "-9999px";
    document.body.appendChild(field);
    field.select();
    var ok = false;
    try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
    field.remove();
    return ok;
  }

  function writeClipboard(value) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(value).catch(function () { fallbackCopy(value); });
    }
    fallbackCopy(value);
    return Promise.resolve();
  }

  var copyButtons = Array.prototype.slice.call(document.querySelectorAll(".copy-btn"));
  copyButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      var value = button.getAttribute("data-copy");
      var label = button.getAttribute("data-label") || "Details";
      if (!value) return;
      writeClipboard(value).then(function () {
        copyButtons.forEach(function (b) { b.classList.remove("is-copied"); });
        button.classList.add("is-copied");
        showToast(label + " copied: " + value);
        window.setTimeout(function () { button.classList.remove("is-copied"); }, 2400);
      });
    });
  });

  /* ---------- scroll progress + active nav ---------- */
  var progress = document.querySelector(".scroll-progress");
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('.site-nav a[href^="#"]:not(.nav-cta)'));
  var sections = navLinks.map(function (link) { return document.querySelector(link.getAttribute("href")); });
  var ticking = false;

  function onScroll() {
    var doc = document.documentElement;
    var max = doc.scrollHeight - window.innerHeight;
    var p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
    if (progress) progress.style.setProperty("--p", p.toFixed(4));

    var current = -1;
    var marker = window.innerHeight * 0.35;
    sections.forEach(function (section, i) {
      if (section && section.getBoundingClientRect().top <= marker) current = i;
    });
    if (window.innerHeight + window.scrollY >= doc.scrollHeight - 4) {
      var contact = document.getElementById("contact");
      if (contact && contact.getBoundingClientRect().top < window.innerHeight) current = -1;
    }
    navLinks.forEach(function (link, i) {
      link.classList.toggle("is-current", i === current);
      if (i === current) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    });
    ticking = false;
  }
  window.addEventListener("scroll", function () {
    if (!ticking) { ticking = true; window.requestAnimationFrame(onScroll); }
  }, { passive: true });
  window.addEventListener("resize", onScroll);
  onScroll();

  /* ---------- scroll reveals ---------- */
  var reveals = Array.prototype.slice.call(document.querySelectorAll(".reveal"));
  if (reduceMotion || !("IntersectionObserver" in window)) {
    reveals.forEach(function (el) { el.classList.add("is-visible"); });
  } else {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    reveals.forEach(function (el) { observer.observe(el); });
    /* fallback for very fast scrolling (anchor jumps): reveal anything at or above the viewport */
    var revealCheck = function () {
      reveals.forEach(function (el) {
        if (!el.classList.contains("is-visible") && el.getBoundingClientRect().top < window.innerHeight * 0.95) {
          el.classList.add("is-visible");
        }
      });
    };
    window.addEventListener("scroll", function () { window.requestAnimationFrame(revealCheck); }, { passive: true });
    /* safety: anything already in view but missed becomes visible */
    window.setTimeout(function () {
      reveals.forEach(function (el) {
        var r = el.getBoundingClientRect();
        if (r.top < window.innerHeight && r.bottom > 0) el.classList.add("is-visible");
      });
    }, 1500);
  }

  /* ---------- clear glass coffee pot: load + section transitions ---------- */
  var loader = document.getElementById("brew-loader");
  var brewLabel = document.getElementById("brew-label");
  var replayBtn = document.getElementById("replay-brew");
  var loaderTimers = [];
  function clearLoaderTimers() { loaderTimers.forEach(function (t) { window.clearTimeout(t); }); loaderTimers = []; }

  function restartFill() {
    if (!loader) return;
    var fill = loader.querySelector(".pot-fill");
    if (!fill) return;
    fill.style.animation = "none";
    void fill.getBoundingClientRect();
    fill.style.animation = "";
  }

  function labelDots(text) {
    if (!brewLabel) return;
    brewLabel.innerHTML = "";
    brewLabel.appendChild(document.createTextNode(text));
    var dots = document.createElement("span");
    dots.className = "brew-dots";
    for (var i = 0; i < 3; i++) { var d = document.createElement("span"); d.textContent = "."; dots.appendChild(d); }
    brewLabel.appendChild(dots);
  }

  function playBrew(duration, mini, done) {
    if (!loader || reduceQuery.matches) { if (done) done(); return; }
    clearLoaderTimers();
    loader.classList.remove("is-done");
    loader.classList.toggle("is-mini", !!mini);
    labelDots(mini ? "Pouring the next cup" : "Brewing your cup");
    restartFill();
    loaderTimers.push(window.setTimeout(function () {
      if (done) done();
      loader.classList.add("is-done");
    }, duration));
  }

  if (loader) {
    if (reduceQuery.matches) {
      loader.classList.add("is-done");
    } else {
      document.documentElement.classList.add("is-brewing");
      // ~1.5s fill, brief hold, then fade away (about 2.2s total)
      loaderTimers.push(window.setTimeout(function () {
        loader.classList.add("is-done");
        document.documentElement.classList.remove("is-brewing");
      }, 1750));
      // safety: never leave the overlay up
      loaderTimers.push(window.setTimeout(function () { loader.classList.add("is-done"); }, 4000));
    }
  }

  if (replayBtn) {
    replayBtn.addEventListener("click", function () {
      if (reduceQuery.matches) { showToast("Brew replay is off while reduced motion is on"); return; }
      window.scrollTo({ top: 0, behavior: "smooth" });
      playBrew(1750, false);
    });
  }

  /* nav links: brisk mini-fill, then glide to the section */
  var transitionLinks = Array.prototype.slice.call(document.querySelectorAll('.site-nav a[href^="#"], .hero-actions a[href^="#"], .brand[href^="#"], .footer-top[href^="#"]'));
  transitionLinks.forEach(function (link) {
    link.addEventListener("click", function (event) {
      if (reduceQuery.matches || !loader || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
      var hash = link.getAttribute("href");
      var target = hash === "#top" ? document.body : document.querySelector(hash);
      if (!target) return;
      event.preventDefault();
      setNavOpen(false);
      playBrew(640, true, function () {
        if (hash === "#top") window.scrollTo({ top: 0, behavior: "smooth" });
        else target.scrollIntoView({ behavior: "smooth", block: "start" });
        if (window.history && window.history.replaceState) window.history.replaceState(null, "", hash);
        var focusTarget = target;
        if (focusTarget && focusTarget !== document.body) {
          focusTarget.setAttribute("tabindex", "-1");
          focusTarget.focus({ preventScroll: true });
        }
      });
    });
  });
})();
