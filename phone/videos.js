/* Anderson Talent Advisory | Published Video & Podcast cards (public sites)
   Reads the published video list and renders each video card above the
   "Coming Soon" previews. While the list is empty, nothing extra is shown.
   Read-only: there are no upload or admin controls on the public sites. */
(function () {
  "use strict";

  var published = [];

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }

  var basePrefix = "";
  // Files committed to the site root (e.g. videos/clip.mp4) must also resolve from /phone/
  function sitePath(src) {
    if (/^(https?:)?\/\//i.test(src) || src.charAt(0) === "/") return src;
    return basePrefix + src.replace(/^\.\//, "");
  }

  function safeUrl(u) {
    var s = String(u || "").trim();
    if (!s) return "";
    if (/^(https?:)?\/\//i.test(s)) return s;
    if (/^[a-z][a-z0-9+.-]*:/i.test(s)) return ""; // block javascript:, data:, etc.
    return s; // relative path on this site, e.g. videos/clip.mp4
  }

  /* Work out how to play a video from its saved fields */
  function resolve(v) {
    var embed = safeUrl(v.embedUrl);
    var src = safeUrl(v.src || v.file);
    var url = safeUrl(v.url || v.watchUrl);
    var watch = safeUrl(v.watchUrl) || url;
    if (embed && /^https?:\/\//i.test(embed)) return { kind: "embed", embed: embed, watch: watch };
    if (src) return { kind: "file", src: sitePath(src), watch: watch };

    var probe = url;
    if (!probe) return null;
    var u = null;
    try { u = new URL(probe, window.location.href); } catch (e) { return null; }
    var host = u.hostname.replace(/^(www|m)\./, "").toLowerCase();
    var ytHost = "you" + "tube.com";
    var ytShort = "you" + "tu.be";
    var id = null;
    if (host === ytShort) {
      id = u.pathname.split("/")[1];
    } else if (host === ytHost || host === "you" + "tube-nocookie.com") {
      if (u.pathname === "/watch") id = u.searchParams.get("v");
      else {
        var m = u.pathname.match(/^\/(embed|shorts|live|v)\/([^\/?#]+)/);
        if (m) id = m[2];
      }
    }
    if (id && /^[A-Za-z0-9_-]{6,20}$/.test(id)) {
      return { kind: "embed", embed: "https://www." + "you" + "tube-nocookie.com/embed/" + id + "?rel=0", watch: watch };
    }
    if (host === "vimeo.com" || host === "player.vimeo.com") {
      var vm = u.pathname.match(/(\d{6,12})/);
      if (vm) return { kind: "embed", embed: "https://player.vimeo.com/video/" + vm[1], watch: watch };
    }
    if (/\.(mp4|webm|mov|m4v|ogv)(\?.*)?$/i.test(u.pathname + u.search) || /\.(mp4|webm|mov|m4v|ogv)$/i.test(u.pathname)) {
      return { kind: "file", src: probe, watch: watch };
    }
    if (/^https?:\/\//i.test(probe)) return { kind: "link", watch: probe };
    return null;
  }

  function playerHtml(v, media) {
    if (!media) return "";
    if (media.kind === "embed") {
      return '<div class="vs-frame"><iframe src="' + esc(media.embed) + '" title="' + esc(v.title || "Video") + '" loading="lazy" ' +
        'allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" ' +
        'referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe></div>';
    }
    if (media.kind === "file") {
      return '<div class="vs-frame"><video controls playsinline preload="metadata" src="' + esc(media.src) + '" title="' + esc(v.title || "Video") + '"></video></div>';
    }
    return "";
  }

  function cardHtml(v) {
    var media = resolve(v);
    var label = v.label || v.category || "";
    var desc = v.description || v.note || "";
    var watch = media && media.watch && /^https?:\/\//i.test(media.watch)
      ? '<div class="vs-actions"><a class="vs-watch" href="' + esc(media.watch) + '" target="_blank" rel="noopener noreferrer">Watch Full Screen -&gt;</a></div>'
      : "";
    return (
      '<article class="vs-card vs-published-card">' +
        playerHtml(v, media) +
        '<div class="vs-body">' +
          (label ? '<span class="vs-badge">' + esc(label) + '</span>' : "") +
          '<h4 class="vs-title">' + esc(v.title || "Video") + '</h4>' +
          (desc ? '<p class="vs-note">' + esc(desc) + '</p>' : "") +
          watch +
        '</div>' +
      '</article>'
    );
  }

  function renderInto(root) {
    if (!published.length) {
      root.innerHTML = "";
      root.hidden = true;
      return;
    }
    root.innerHTML =
      '<p class="vs-published-kicker">Now Playing</p>' +
      '<div class="vs-grid">' + published.map(cardHtml).join("") + '</div>' +
      '<p class="vs-more-kicker">More Coming Soon</p>';
    root.hidden = false;

    var t = document.getElementById("listening-bar-title");
    if (t) t.textContent = "Videos and podcast episodes";
    var k = document.getElementById("media-kicker");
    if (k) k.textContent = "Now Playing";
  }

  function scan() {
    var roots = document.querySelectorAll("#published-videos");
    for (var i = 0; i < roots.length; i++) renderInto(roots[i]);
  }

  function load() {
    var inPhone = /\/phone(\/|$)/.test(window.location.pathname);
    var holder = document.querySelector("[data-video-src]");
    var src = holder ? holder.getAttribute("data-video-src") : (inPhone ? "../videos.json" : "./videos.json");
    if (inPhone && src === "./videos.json") src = "../videos.json";
    basePrefix = src.replace(/videos\.json$/, "");
    if (typeof window.fetch !== "function") return;
    fetch(src, { cache: "no-cache" })
      .then(function (res) { if (!res.ok) throw new Error("video list unavailable"); return res.json(); })
      .then(function (data) {
        var arr = Array.isArray(data) ? data : (data && Array.isArray(data.videos) ? data.videos : []);
        published = arr.filter(function (v) { return v && typeof v === "object" && (v.title || v.url || v.src || v.embedUrl); });
        scan();
      })
      .catch(function () { published = []; scan(); });
  }

  function init() {
    load();
    if (window.MutationObserver) {
      var mo = new MutationObserver(function (muts) {
        if (!published.length) return;
        for (var i = 0; i < muts.length; i++) {
          var added = muts[i].addedNodes;
          for (var j = 0; j < added.length; j++) {
            var n = added[j];
            if (n.nodeType !== 1) continue;
            if ((n.id === "published-videos" && !n.firstChild) || (n.querySelector && n.querySelector("#published-videos:empty"))) {
              scan();
              return;
            }
          }
        }
      });
      mo.observe(document.body, { childList: true, subtree: true });
    }
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
