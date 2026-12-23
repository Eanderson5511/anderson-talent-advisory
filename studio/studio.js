/* Anderson Talent Advisory | Video Upload Studio
   Lets Ezra add, preview, reorder, edit, and delete videos, then publish the
   list to videos.json on the live site (copy + paste, or 1-tap via the GitHub API).
   A GitHub token, if provided, is stored only in this browser's localStorage. */
(function () {
  "use strict";

  var DRAFT_KEY = "ata-studio-draft-v1";
  var TOKEN_KEY = "ata-studio-github-token";
  var REPO = "Eanderson5511/anderson-talent-advisory";
  var BRANCH = "main";
  var JSON_PATH = "videos.json";
  var MEDIA_DIR = "videos";
  var LIVE_JSON = "../videos.json";
  var MAX_UPLOAD_BYTES = 20 * 1024 * 1024;

  var videos = [];          // working list
  var localBlobs = {};      // id -> { url, file, name, size }
  var editingId = null;
  var pendingFile = null;
  var sourceMode = "url";

  var $ = function (id) { return document.getElementById(id); };
  var form = $("video-form");
  var fTitle = $("f-title"), fLabel = $("f-label"), fDesc = $("f-desc"), fUrl = $("f-url"), fFile = $("f-file");

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }
  function uid() { return "v-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 7); }

  function setStatus(id, msg, kind) {
    var el = $(id);
    if (!el) return;
    el.textContent = msg || "";
    el.className = "status" + (kind ? " is-" + kind : "");
  }
  var toastTimer = null;
  function toast(msg) {
    var t = $("toast");
    t.textContent = msg;
    t.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.hidden = true; }, 2400);
  }

  /* ---------- Link parsing (same rules as the public sites) ---------- */
  function safeUrl(u) {
    var s = String(u || "").trim();
    if (!s) return "";
    if (/^(https?:)?\/\//i.test(s)) return s;
    if (/^[a-z][a-z0-9+.-]*:/i.test(s)) return "";
    return s;
  }

  function resolve(v) {
    if (v.local && localBlobs[v.id]) return { kind: "file", src: localBlobs[v.id].url, watch: "" };
    var embed = safeUrl(v.embedUrl);
    var src = safeUrl(v.src);
    var url = safeUrl(v.url);
    var watch = url;
    if (embed && /^https?:\/\//i.test(embed)) return { kind: "embed", embed: embed, watch: watch };
    if (src) return { kind: "file", src: /^https?:\/\//i.test(src) ? src : "../" + src.replace(/^\.?\//, ""), watch: watch };
    if (!url) return null;
    var u;
    try { u = new URL(url, window.location.href); } catch (e) { return null; }
    var host = u.hostname.replace(/^(www|m)\./, "").toLowerCase();
    var ytHost = "you" + "tube.com", ytShort = "you" + "tu.be";
    var id = null;
    if (host === ytShort) id = u.pathname.split("/")[1];
    else if (host === ytHost || host === "you" + "tube-nocookie.com") {
      if (u.pathname === "/watch") id = u.searchParams.get("v");
      else { var m = u.pathname.match(/^\/(embed|shorts|live|v)\/([^\/?#]+)/); if (m) id = m[2]; }
    }
    if (id && /^[A-Za-z0-9_-]{6,20}$/.test(id)) {
      return { kind: "embed", embed: "https://www." + "you" + "tube-nocookie.com/embed/" + id + "?rel=0", watch: watch };
    }
    if (host === "vimeo.com" || host === "player.vimeo.com") {
      var vm = u.pathname.match(/(\d{6,12})/);
      if (vm) return { kind: "embed", embed: "https://player.vimeo.com/video/" + vm[1], watch: watch };
    }
    if (/\.(mp4|webm|mov|m4v|ogv)$/i.test(u.pathname)) return { kind: "file", src: url, watch: watch };
    if (/^https?:\/\//i.test(url)) return { kind: "link", watch: url };
    return null;
  }

  function isRecognizedUrl(url) {
    var r = resolve({ url: url });
    return !!r && r.kind !== "link";
  }

  /* ---------- Draft persistence ---------- */
  function saveDraft() {
    try {
      var clean = videos.map(function (v) {
        var o = {};
        Object.keys(v).forEach(function (k) { o[k] = v[k]; });
        return o;
      });
      localStorage.setItem(DRAFT_KEY, JSON.stringify(clean));
    } catch (e) {}
  }
  function loadDraft() {
    try {
      var raw = localStorage.getItem(DRAFT_KEY);
      if (raw == null) return false;
      var arr = JSON.parse(raw);
      if (Array.isArray(arr)) { videos = arr.filter(function (v) { return v && v.id; }); return true; }
    } catch (e) {}
    return false;
  }

  function normalizeLoaded(data) {
    var arr = Array.isArray(data) ? data : (data && Array.isArray(data.videos) ? data.videos : []);
    return arr.filter(function (v) { return v && typeof v === "object"; }).map(function (v) {
      return {
        id: v.id || uid(),
        title: v.title || "",
        label: v.label || v.category || "",
        description: v.description || v.note || "",
        url: v.url || v.watchUrl || "",
        src: v.src || v.file || "",
        embedUrl: v.embedUrl || ""
      };
    });
  }

  function loadLive(announce) {
    return fetch(LIVE_JSON, { cache: "no-cache" })
      .then(function (res) { if (!res.ok) throw new Error("not found"); return res.json(); })
      .then(function (data) {
        videos = normalizeLoaded(data);
        saveDraft();
        renderAll();
        if (announce) toast("Loaded " + videos.length + " video" + (videos.length === 1 ? "" : "s") + " from the live site");
      })
      .catch(function () {
        if (announce) toast("Could not load the live videos.json");
      });
  }

  /* ---------- Export ---------- */
  function exportObject() {
    return {
      videos: videos.filter(function (v) { return !(v.local && !v.src); }).map(function (v) {
        var o = { id: v.id, title: v.title || "", label: v.label || "", description: v.description || "" };
        if (v.url) o.url = v.url;
        if (v.src) o.src = v.src;
        if (v.embedUrl) o.embedUrl = v.embedUrl;
        return o;
      })
    };
  }
  function exportJson() { return JSON.stringify(exportObject(), null, 2) + "\n"; }

  /* ---------- Rendering ---------- */
  function previewCard(v) {
    var media = resolve(v);
    var player;
    if (media && media.kind === "embed") {
      player = '<div class="pv-frame"><iframe src="' + esc(media.embed) + '" title="' + esc(v.title || "Video") + '" loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe></div>';
    } else if (media && media.kind === "file") {
      player = '<div class="pv-frame"><video controls playsinline preload="metadata" src="' + esc(media.src) + '"></video></div>';
    } else if (v.local) {
      player = '<div class="pv-frame"><div class="pv-placeholder">Uploaded file preview is only available in the browser session where it was added. Add the file again to preview it.</div></div>';
    } else {
      player = '<div class="pv-frame"><div class="pv-placeholder">This link will show as a "Watch Full Screen" button on the public site.</div></div>';
    }
    var watch = media && media.watch && /^https?:\/\//i.test(media.watch)
      ? '<div class="pv-actions"><a class="pv-watch" href="' + esc(media.watch) + '" target="_blank" rel="noopener noreferrer">Watch Full Screen -&gt;</a></div>' : "";
    return '<article class="pv-card' + (v.local && !v.src ? " is-local" : "") + '">' + player +
      '<div class="pv-body">' +
        (v.label ? '<span class="pv-badge">' + esc(v.label) + '</span>' : "") +
        '<h4 class="pv-title">' + esc(v.title || "Untitled video") + '</h4>' +
        (v.description ? '<p class="pv-note">' + esc(v.description) + '</p>' : "") +
        watch +
      '</div></article>';
  }

  function sourceSummary(v) {
    if (v.local && !v.src) return "Uploaded file (preview only until published with GitHub)";
    if (v.src) return "File on site: " + v.src;
    return v.url || "No source";
  }

  function renderAll() {
    var pv = $("pv-published");
    pv.innerHTML = videos.length
      ? '<p class="pv-kicker">Now Playing</p>' + videos.map(previewCard).join("") + '<p class="pv-more">More Coming Soon</p>'
      : "";

    var list = $("manage-list");
    list.innerHTML = videos.map(function (v, i) {
      return '<li class="manage-item" data-id="' + esc(v.id) + '">' +
        '<span class="manage-num">' + (i + 1) + '</span>' +
        '<div class="manage-info"><strong>' + esc(v.title || "Untitled video") + '</strong>' +
          '<small>' + esc(v.label ? v.label + " | " : "") + esc(sourceSummary(v)) + '</small></div>' +
        '<div class="manage-actions">' +
          '<button type="button" class="icon-btn" data-act="up" aria-label="Move up"' + (i === 0 ? " disabled" : "") + '>Up</button>' +
          '<button type="button" class="icon-btn" data-act="down" aria-label="Move down"' + (i === videos.length - 1 ? " disabled" : "") + '>Down</button>' +
          '<button type="button" class="icon-btn" data-act="edit">Edit</button>' +
          '<button type="button" class="icon-btn del" data-act="delete">Delete</button>' +
        '</div></li>';
    }).join("");
    $("empty-note").hidden = videos.length > 0;
    $("count-pill").textContent = videos.length + (videos.length === 1 ? " video" : " videos");
    $("json-out").value = exportJson();
  }

  /* ---------- Form ---------- */
  function setSourceMode(mode) {
    sourceMode = mode;
    var urlTab = $("src-tab-url"), fileTab = $("src-tab-file");
    urlTab.classList.toggle("is-active", mode === "url");
    fileTab.classList.toggle("is-active", mode === "file");
    urlTab.setAttribute("aria-selected", mode === "url" ? "true" : "false");
    fileTab.setAttribute("aria-selected", mode === "file" ? "true" : "false");
    $("src-url").hidden = mode !== "url";
    $("src-file").hidden = mode !== "file";
  }

  function syncChips() {
    var val = fLabel.value.trim().toLowerCase();
    Array.prototype.forEach.call(document.querySelectorAll("#label-chips .chip"), function (c) {
      c.classList.toggle("is-active", c.getAttribute("data-label").toLowerCase() === val);
    });
  }

  function resetForm() {
    form.reset();
    editingId = null;
    pendingFile = null;
    $("file-picked").hidden = true;
    $("save-btn").textContent = "Add Video";
    $("cancel-edit").hidden = true;
    $("edit-pill").hidden = true;
    $("form-title").textContent = "Add a New Video";
    setSourceMode("url");
    syncChips();
  }

  function startEdit(id) {
    var v = videos.filter(function (x) { return x.id === id; })[0];
    if (!v) return;
    editingId = id;
    fTitle.value = v.title || "";
    fLabel.value = v.label || "";
    fDesc.value = v.description || "";
    fUrl.value = v.url || "";
    pendingFile = null;
    if (v.local || v.src) {
      setSourceMode("file");
      $("file-picked").textContent = v.local && localBlobs[id] ? "Current file: " + localBlobs[id].name : (v.src ? "Current file: " + v.src : "Previously uploaded file (choose it again to preview)");
      $("file-picked").hidden = false;
    } else {
      setSourceMode("url");
    }
    $("save-btn").textContent = "Save Changes";
    $("cancel-edit").hidden = false;
    $("edit-pill").hidden = false;
    $("form-title").textContent = "Edit Video";
    syncChips();
    setStatus("form-status", "");
    $("form-title").scrollIntoView({ behavior: "smooth", block: "start" });
    fTitle.focus({ preventScroll: true });
  }

  function pickFile(file) {
    if (!file) return;
    var ok = /^video\//.test(file.type || "") || /\.(mp4|webm|mov|m4v)$/i.test(file.name || "");
    if (!ok) { setStatus("form-status", "That file is not a video. Please choose an .mp4, .webm, or .mov file.", "error"); return; }
    pendingFile = file;
    var mb = (file.size / (1024 * 1024)).toFixed(1);
    $("file-picked").textContent = "Selected: " + file.name + " (" + mb + " MB)";
    $("file-picked").hidden = false;
    if (!fTitle.value.trim()) fTitle.value = file.name.replace(/\.[^.]+$/, "");
    setStatus("form-status", "");
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var title = fTitle.value.trim();
    if (!title) { setStatus("form-status", "Please add a title.", "error"); fTitle.focus(); return; }
    var existing = editingId ? videos.filter(function (x) { return x.id === editingId; })[0] : null;
    var entry = existing || { id: uid() };

    if (sourceMode === "url") {
      var url = fUrl.value.trim();
      if (!url) { setStatus("form-status", "Please paste a video URL.", "error"); fUrl.focus(); return; }
      if (!/^https?:\/\//i.test(url)) url = "https://" + url;
      if (!isRecognizedUrl(url)) {
        setStatus("form-status", "That link is not a supported video link. Use a hosted video link or a direct .mp4 link.", "error");
        fUrl.focus();
        return;
      }
      entry.url = url;
      entry.local = false;
      if (!existing || existing.url !== url) { delete entry.src; delete entry.embedUrl; }
    } else {
      if (pendingFile) {
        if (localBlobs[entry.id]) { try { URL.revokeObjectURL(localBlobs[entry.id].url); } catch (err) {} }
        localBlobs[entry.id] = { url: URL.createObjectURL(pendingFile), file: pendingFile, name: pendingFile.name, size: pendingFile.size };
        entry.local = true;
        entry.fileName = pendingFile.name;
        delete entry.src;
        delete entry.url;
        delete entry.embedUrl;
      } else if (!(existing && (existing.local || existing.src))) {
        setStatus("form-status", "Please choose a video file to upload.", "error");
        return;
      }
    }

    entry.title = title;
    entry.label = fLabel.value.trim();
    entry.description = fDesc.value.trim();

    if (!existing) videos.push(entry);
    saveDraft();
    var wasEdit = !!existing;
    resetForm();
    renderAll();
    setStatus("form-status", wasEdit ? "Changes saved." : "Video added. Check the live preview.", "ok");
  });

  $("cancel-edit").addEventListener("click", function () { resetForm(); setStatus("form-status", ""); });
  $("src-tab-url").addEventListener("click", function () { setSourceMode("url"); });
  $("src-tab-file").addEventListener("click", function () { setSourceMode("file"); });
  fLabel.addEventListener("input", syncChips);
  $("label-chips").addEventListener("click", function (e) {
    var c = e.target.closest(".chip");
    if (!c) return;
    fLabel.value = c.getAttribute("data-label");
    syncChips();
  });
  fFile.addEventListener("change", function () { pickFile(fFile.files && fFile.files[0]); });
  var drop = $("drop");
  ["dragenter", "dragover"].forEach(function (ev) { drop.addEventListener(ev, function (e) { e.preventDefault(); drop.classList.add("is-dragover"); }); });
  ["dragleave", "drop"].forEach(function (ev) { drop.addEventListener(ev, function (e) { e.preventDefault(); drop.classList.remove("is-dragover"); }); });
  drop.addEventListener("drop", function (e) {
    var files = e.dataTransfer && e.dataTransfer.files;
    if (files && files.length) pickFile(files[0]);
  });

  $("manage-list").addEventListener("click", function (e) {
    var btn = e.target.closest("[data-act]");
    if (!btn) return;
    var li = btn.closest("[data-id]");
    var id = li.getAttribute("data-id");
    var idx = -1;
    videos.forEach(function (v, i) { if (v.id === id) idx = i; });
    if (idx < 0) return;
    var act = btn.getAttribute("data-act");
    if (act === "up" && idx > 0) { var a = videos[idx - 1]; videos[idx - 1] = videos[idx]; videos[idx] = a; }
    else if (act === "down" && idx < videos.length - 1) { var b = videos[idx + 1]; videos[idx + 1] = videos[idx]; videos[idx] = b; }
    else if (act === "edit") { startEdit(id); return; }
    else if (act === "delete") {
      if (!window.confirm('Delete "' + (videos[idx].title || "this video") + '" from your list?')) return;
      if (localBlobs[id]) { try { URL.revokeObjectURL(localBlobs[id].url); } catch (err) {} delete localBlobs[id]; }
      videos.splice(idx, 1);
      if (editingId === id) resetForm();
    }
    saveDraft();
    renderAll();
  });

  $("clear-all").addEventListener("click", function () {
    if (!videos.length) return;
    if (!window.confirm("Remove all videos from your working list? The live site only changes when you publish.")) return;
    videos = [];
    resetForm();
    saveDraft();
    renderAll();
  });
  $("load-live").addEventListener("click", function () {
    if (videos.length && !window.confirm("Replace your working list with what is currently on the live site?")) return;
    loadLive(true);
  });

  /* ---------- Copy JSON ---------- */
  $("copy-json").addEventListener("click", function () {
    var text = exportJson();
    var ta = $("json-out");
    ta.value = text;
    function done() { setStatus("copy-status", "Copied. Now open videos.json on GitHub, paste, and commit.", "ok"); toast("videos.json copied"); }
    function fallback() {
      ta.focus(); ta.select();
      try { document.execCommand("copy"); done(); } catch (e) { setStatus("copy-status", "Select the JSON above and copy it manually.", "error"); }
    }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, fallback);
    else fallback();
  });

  /* ---------- GitHub token + 1-tap publish ---------- */
  function getToken() { try { return localStorage.getItem(TOKEN_KEY) || ""; } catch (e) { return ""; } }
  function refreshTokenState() {
    var el = $("token-state");
    if (getToken()) { el.textContent = "GitHub connected in this browser. Ready for 1-tap publish."; el.classList.add("is-connected"); }
    else { el.textContent = "GitHub not connected. Connect it above, or use Way 1."; el.classList.remove("is-connected"); }
  }
  $("save-token").addEventListener("click", function () {
    var t = $("gh-token").value.trim();
    if (!t) { toast("Paste a token first"); return; }
    try { localStorage.setItem(TOKEN_KEY, t); } catch (e) {}
    $("gh-token").value = "";
    refreshTokenState();
    toast("Token saved in this browser only");
  });
  $("forget-token").addEventListener("click", function () {
    try { localStorage.removeItem(TOKEN_KEY); } catch (e) {}
    refreshTokenState();
    toast("Token removed from this browser");
  });

  function b64FromBytes(bytes) {
    var bin = "";
    var chunk = 0x8000;
    for (var i = 0; i < bytes.length; i += chunk) {
      bin += String.fromCharCode.apply(null, bytes.subarray(i, i + chunk));
    }
    return btoa(bin);
  }
  function b64FromText(text) { return b64FromBytes(new TextEncoder().encode(text)); }

  function gh(path, options) {
    options = options || {};
    var headers = {
      "Accept": "application/vnd.github+json",
      "Authorization": "Bearer " + getToken(),
      "X-GitHub-Api-Version": "2022-11-28"
    };
    if (options.body) headers["Content-Type"] = "application/json";
    return fetch("https://api.github.com/repos/" + REPO + "/contents/" + path + (options.query || ""), {
      method: options.method || "GET",
      headers: headers,
      body: options.body ? JSON.stringify(options.body) : undefined
    });
  }

  function getSha(path) {
    return gh(path, { query: "?ref=" + BRANCH }).then(function (res) {
      if (res.status === 404) return null;
      if (res.status === 401 || res.status === 403) throw new Error("GitHub rejected the token. Check that it can edit contents of " + REPO + ".");
      if (!res.ok) throw new Error("GitHub returned " + res.status + " while reading " + path + ".");
      return res.json().then(function (d) { return d.sha; });
    });
  }

  function putFile(path, base64, message) {
    return getSha(path).then(function (sha) {
      var body = { message: message, content: base64, branch: BRANCH };
      if (sha) body.sha = sha;
      return gh(path, { method: "PUT", body: body });
    }).then(function (res) {
      if (res.ok) return res.json();
      if (res.status === 401 || res.status === 403) throw new Error("GitHub rejected the token. Check that it can edit contents of " + REPO + ".");
      return res.json().catch(function () { return {}; }).then(function (d) {
        throw new Error("GitHub could not save " + path + " (" + res.status + (d.message ? ": " + d.message : "") + ").");
      });
    });
  }

  function safeFileName(name) {
    var base = String(name || "video.mp4").toLowerCase().replace(/[^a-z0-9._-]+/g, "-").replace(/^-+|-+$/g, "");
    return base || "video.mp4";
  }

  $("publish-live").addEventListener("click", function () {
    var btn = $("publish-live");
    if (!getToken()) {
      $("connect-box").open = true;
      setStatus("publish-status", "Connect GitHub first, or use Way 1 (Copy videos.json).", "error");
      return;
    }
    var pending = videos.filter(function (v) { return v.local && !v.src; });
    var missing = pending.filter(function (v) { return !localBlobs[v.id]; });
    if (missing.length) {
      setStatus("publish-status", "An uploaded file is no longer in this browser session. Edit that video and choose the file again, or paste a hosted link.", "error");
      return;
    }
    var tooBig = pending.filter(function (v) { return localBlobs[v.id].size > MAX_UPLOAD_BYTES; });
    if (tooBig.length) {
      setStatus("publish-status", "Uploaded files over 20 MB cannot be published this way. Host the video online and paste its link instead.", "error");
      return;
    }

    btn.disabled = true;
    setStatus("publish-status", pending.length ? "Uploading video files to GitHub..." : "Publishing videos.json...", "");

    var chain = Promise.resolve();
    pending.forEach(function (v) {
      chain = chain.then(function () {
        var blob = localBlobs[v.id];
        var path = MEDIA_DIR + "/" + Date.now().toString(36) + "-" + safeFileName(blob.name);
        return blob.file.arrayBuffer().then(function (buf) {
          return putFile(path, b64FromBytes(new Uint8Array(buf)), "Upload video: " + (v.title || blob.name));
        }).then(function () {
          v.src = path;
          v.local = false;
        });
      });
    });

    chain.then(function () {
      setStatus("publish-status", "Publishing videos.json...", "");
      return putFile(JSON_PATH, b64FromText(exportJson()), "Update videos.json from Video Upload Studio");
    }).then(function () {
      saveDraft();
      renderAll();
      setStatus("publish-status", "Published. The public sites usually update within a minute or two.", "ok");
      toast("Published live to website");
    }).catch(function (err) {
      setStatus("publish-status", (err && err.message) || "Publish failed. Try Way 1 instead.", "error");
    }).then(function () { btn.disabled = false; });
  });

  /* ---------- Init ---------- */
  refreshTokenState();
  if (!loadDraft()) {
    renderAll();
    loadLive(false);
  } else {
    renderAll();
  }
})();
