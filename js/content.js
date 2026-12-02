/* 彗星工坊 Comet Works — content.js
   读取 data/*.json 并渲染作品、开发动态与游戏详情。 */
(function () {
  "use strict";

  var doc = document;
  var state = { site: null, games: [], devlogs: [], error: false, filter: "all" };

  function lang() {
    return window.Comet ? window.Comet.lang : "zh";
  }

  function t(key, vars) {
    return window.Comet ? window.Comet.t(key, vars) : key;
  }

  function base() {
    return (window.Comet && window.Comet.base) || "";
  }

  function asset(path) {
    return base() + path;
  }

  function page() {
    return doc.body.getAttribute("data-page") || "";
  }

  function loadJSON(path) {
    return fetch(base() + path, { credentials: "same-origin" }).then(function (res) {
      if (!res.ok) throw new Error("HTTP " + res.status + " " + path);
      return res.json();
    });
  }

  function esc(str) {
    return String(str === undefined || str === null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function pick(obj) {
    if (!obj) return "";
    if (typeof obj === "string") return obj;
    return obj[lang()] || obj.zh || "";
  }

  function list(obj) {
    if (!obj) return [];
    if (Array.isArray(obj)) return obj;
    return obj[lang()] || obj.zh || [];
  }

  function statusText(status) {
    var key = "status." + status;
    var value = t(key);
    return value === key ? status : value;
  }

  function fmtDate(iso) {
    if (!iso) return "";
    var p = String(iso).slice(0, 10).split("-");
    return p.length === 3 ? p[0] + "." + p[1] + "." + p[2] : iso;
  }

  function findGame(id) {
    for (var i = 0; i < state.games.length; i++) {
      if (state.games[i].id === id) return state.games[i];
    }
    return null;
  }

  function gamesSorted() {
    return state.games.slice().sort(function (a, b) {
      return (a.order || 0) - (b.order || 0);
    });
  }

  function logsSorted() {
    return state.devlogs.slice().sort(function (a, b) {
      return String(b.date).localeCompare(String(a.date));
    });
  }

  function externalLink(url, label, cls) {
    return '<a class="' + cls + '" href="' + esc(url) + '" target="_blank" rel="noopener noreferrer">' +
      esc(label) + '<svg class="btn__arrow" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M3 11 11 3M4.6 3H11v6.4"/></svg></a>';
  }

  function taptapGame(game) {
    var links = game.links || [];
    for (var i = 0; i < links.length; i++) {
      if (links[i].type === "taptap" && links[i].url) return links[i].url;
    }
    return "";
  }

  function taptapStudio() {
    var social = (state.site && state.site.social) || {};
    return (social.taptap && social.taptap.url) || "";
  }

  function renderError(container) {
    if (!container) return;
    container.innerHTML =
      '<div class="quiet-state"><p class="quiet-state__title">内容载入失败</p>' +
      '<p class="quiet-state__note">请通过本地服务器或线上地址访问本页。</p></div>';
  }

  /* ------------------------------------------------------------- featured */
  function featuredGame() {
    var games = gamesSorted();
    var found = null;
    games.forEach(function (g) {
      if (!found && g.featured) found = g;
    });
    return found || games[0] || null;
  }

  function featureHTML(game) {
    var href = asset(game.detail);
    var genres = list(game.genre).join(" · ");
    var platforms = list(game.platforms).join(" / ");
    var tt = taptapGame(game);
    var alt = pick(game.imageAlt);

    var h = '<article class="game-feature">';
    h += '<a class="game-feature__media" href="' + esc(href) + '" aria-label="' +
      esc(t("home.games.detail") + "：" + pick(game.title)) + '">';
    h += '<img src="' + esc(asset(game.keyart)) + '" alt="' + esc(alt) +
      '" width="1280" height="720" loading="lazy" decoding="async">';
    h += "</a>";
    h += '<p class="game-feature__caption"><span>' + esc(t("home.games.shot")) + "</span><span>" +
      esc(platforms) + "</span></p>";
    h += '<div class="game-feature__body">';
    h += "<div>";
    h += '<p class="game-feature__kicker">' + esc(genres) +
      '<span class="dot" aria-hidden="true"></span>' + esc(statusText(game.status)) + "</p>";
    h += '<h3 class="game-feature__title"><a href="' + esc(href) + '">' + esc(pick(game.title)) + "</a></h3>";
    h += '<p class="game-feature__latin">' + esc(game.latin || "") + "</p>";
    h += "</div>";
    h += "<div>";
    h += '<p class="game-feature__desc">' + esc(pick(game.summary)) + "</p>";
    h += '<div class="game-feature__actions">';
    h += '<a class="btn" href="' + esc(href) + '">' + esc(t("home.games.detail")) +
      '<svg class="btn__arrow" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M2 7h10M8 3l4 4-4 4"/></svg></a>';
    if (tt) h += externalLink(tt, t("home.games.taptap"), "btn btn--ghost");
    h += "</div></div></div></article>";
    return h;
  }

  function renderFeatured() {
    var mount = doc.querySelector("[data-featured-game]");
    if (!mount) return;
    if (state.error) return renderError(mount);
    var game = featuredGame();
    if (!game) {
      mount.innerHTML = '<p class="quiet-state__note">' + esc(t("games.empty")) + "</p>";
      return;
    }
    mount.innerHTML = featureHTML(game);
  }

  /* ---------------------------------------------------------------- games */
  function renderGamesPage() {
    var mount = doc.querySelector("[data-game-rows]");
    if (!mount) return;
    if (state.error) return renderError(mount);

    var games = gamesSorted();
    if (!games.length) {
      mount.innerHTML = '<div class="quiet-state"><p class="quiet-state__title">' + esc(t("games.empty")) + "</p></div>";
      return;
    }

    mount.innerHTML = games.map(function (game) {
      var href = asset(game.detail);
      var genres = list(game.genre).join(" · ");
      var platforms = list(game.platforms).join(" / ");
      var tt = taptapGame(game);
      var h = '<article class="game-row">';
      h += '<a class="game-row__media" href="' + esc(href) + '" tabindex="-1" aria-hidden="true">' +
        '<img src="' + esc(asset(game.keyart)) + '" alt="" width="1280" height="720" loading="lazy" decoding="async"></a>';
      h += '<div class="game-row__body">';
      h += '<h2><a href="' + esc(href) + '">' + esc(pick(game.title)) + "</a></h2>";
      h += '<p class="game-row__latin">' + esc(game.latin || "") + "</p>";
      h += '<p class="game-row__desc">' + esc(pick(game.summary)) + "</p>";
      h += '<div class="game-row__meta"><span>' + esc(genres) + "</span><span>" +
        esc(platforms) + "</span><span>" + esc(statusText(game.status)) + "</span></div>";
      h += '<div class="game-row__actions">';
      h += '<a class="btn" href="' + esc(href) + '">' + esc(t("home.games.detail")) + "</a>";
      if (tt) h += externalLink(tt, t("home.games.taptap"), "btn btn--ghost");
      h += "</div></article>";
      return h;
    }).join("");
  }

  /* --------------------------------------------------------------- devlog */
  function logRow(log) {
    var game = findGame(log.gameId);
    var catKey = "devlog.category." + (log.category || "update");
    var cat = t(catKey);
    if (cat === catKey) cat = log.category || "";

    var row = doc.createElement(log.url ? "a" : "div");
    row.className = "log-item";
    if (log.url) row.href = log.url;
    row.innerHTML =
      '<span class="log-item__date">' + esc(fmtDate(log.date)) + "</span>" +
      '<div><p class="log-item__title">' + esc(pick(log.title)) + "</p>" +
      (game ? '<p class="log-item__game">' + esc(pick(game.title)) + "</p>" : "") + "</div>" +
      '<span class="log-item__cat">' + esc(cat) + "</span>" +
      '<span class="log-item__arrow" aria-hidden="true">↗</span>';
    return row;
  }

  function renderHomeDevlog() {
    var section = doc.querySelector("[data-home-devlog]");
    if (!section) return;
    var logs = logsSorted().slice(0, 3);
    if (!logs.length) {
      section.remove();
      return;
    }
    var mount = doc.querySelector("[data-home-devlog-list]");
    section.hidden = false;
    mount.innerHTML = "";
    logs.forEach(function (log) { mount.appendChild(logRow(log)); });
  }

  function renderDevlogPage() {
    var mount = doc.querySelector("[data-log-list]");
    if (!mount) return;
    if (state.error) return renderError(mount);

    var all = logsSorted();
    var items = state.filter === "all" ? all : all.filter(function (l) { return l.gameId === state.filter; });

    if (!items.length) {
      mount.innerHTML =
        '<div class="quiet-state"><p class="quiet-state__title">' + esc(t("devlog.emptyTitle")) +
        '</p><p class="quiet-state__note">' + esc(t("devlog.emptyNote")) + "</p></div>";
      return;
    }
    mount.innerHTML = "";
    items.forEach(function (log) { mount.appendChild(logRow(log)); });
  }

  /* ---------------------------------------------------------------- social */
  function socialEntries() {
    var social = (state.site && state.site.social) || {};
    var order = ["taptap", "github", "bilibili", "douyin"];
    var out = [];
    order.forEach(function (key) {
      var item = social[key];
      if (!item || !item.url) return;
      var label = lang() === "en" && item.enLabel ? item.enLabel : item.label;
      out.push({ label: label || key, url: item.url });
    });
    return out;
  }

  function renderSocial() {
    var lists = doc.querySelectorAll("[data-social-links]");
    if (!lists.length) return;
    var entries = socialEntries();
    for (var i = 0; i < lists.length; i++) {
      lists[i].innerHTML = entries.map(function (item) {
        return '<li><a href="' + esc(item.url) + '" target="_blank" rel="noopener noreferrer">' +
          esc(item.label) + ' <span aria-hidden="true">↗</span></a></li>';
      }).join("");
    }
  }

  /* ----------------------------------------------------------- game detail */
  function renderDetail() {
    var mount = doc.querySelector("[data-detail]");
    if (!mount) return;

    var slug = doc.body.getAttribute("data-game");
    var game = findGame(slug);
    if (!game) {
      renderError(mount);
      return;
    }

    var title = pick(game.title);

    doc.querySelectorAll("[data-game-title]").forEach(function (n) { n.textContent = title; });
    var latin = doc.querySelector("[data-detail-latin]");
    if (latin) latin.textContent = game.latin || "";
    var tagline = doc.querySelector("[data-detail-tagline]");
    if (tagline) tagline.textContent = pick(game.tagline);

    var art = doc.querySelector("[data-detail-art]");
    if (art) {
      art.src = asset(game.hero || game.keyart);
      art.alt = pick(game.imageAlt);
    }

    var pageTitle = title + " — " + (lang() === "en" ? "Comet Works" : "彗星工坊 Comet Works");
    doc.title = pageTitle;
    var desc = pick(game.summary);
    var md = doc.querySelector('meta[name="description"]');
    if (md) md.setAttribute("content", desc);
    ["og:title", "twitter:title"].forEach(function (k) {
      var m = doc.querySelector('meta[property="' + k + '"], meta[name="' + k + '"]');
      if (m) m.setAttribute("content", pageTitle);
    });
    ["og:description", "twitter:description"].forEach(function (k) {
      var m = doc.querySelector('meta[property="' + k + '"], meta[name="' + k + '"]');
      if (m) m.setAttribute("content", desc);
    });

    /* hero actions */
    var actions = doc.querySelector("[data-detail-actions]");
    if (actions) {
      var html = "";
      var tt = taptapGame(game);
      var dev = taptapStudio();
      if (tt) html += externalLink(tt, t("game.taptap"), "btn");
      if (dev) html += externalLink(dev, t("game.developer"), "btn btn--outline-light");
      actions.innerHTML = html;
    }

    /* specs */
    var specs = doc.querySelector("[data-detail-specs]");
    if (specs) {
      var rows = [
        [t("game.genre"), list(game.genre).join(" / ")],
        [t("game.platform"), list(game.platforms).join(" / ")],
        [t("game.status"), statusText(game.status)],
        [t("game.levels"), t("game.levelsValue", { n: game.levels || 0 })]
      ];
      specs.innerHTML = rows.map(function (r) {
        return '<div class="spec"><p class="spec__label">' + esc(r[0]) +
          '</p><p class="spec__value">' + esc(r[1]) + "</p></div>";
      }).join("");
    }

    /* overview */
    var ov = doc.querySelector("[data-detail-overview]");
    if (ov) {
      ov.innerHTML = list(game.description).map(function (p) { return "<p>" + esc(p) + "</p>"; }).join("");
    }

    /* video（仅在配置了地址时出现） */
    var slot = doc.querySelector("[data-detail-video-slot]");
    if (slot) {
      var v = game.video || {};
      if (v.url) {
        var isFile = /\.(mp4|webm)$/i.test(v.url);
        slot.hidden = false;
        slot.className = "block";
        slot.innerHTML =
          '<div class="block__head"><h2 class="block__title">' + esc(pick(v.title) || title) + "</h2></div>" +
          '<div class="video" style="position:relative;aspect-ratio:16/9;background:#1a1512;border:1px solid var(--line)">' +
          (isFile
            ? '<video style="position:absolute;inset:0;width:100%;height:100%" controls preload="metadata" playsinline><source src="' + esc(v.url) + '"></video>'
            : '<iframe style="position:absolute;inset:0;width:100%;height:100%;border:0" src="' + esc(v.url) +
              '" title="' + esc(title) + '" loading="lazy" allowfullscreen></iframe>') +
          "</div>";
      }
    }

    /* gallery */
    var gBlock = doc.querySelector("[data-detail-gallery-block]");
    var gallery = doc.querySelector("[data-detail-gallery]");
    var shots = game.screenshots || [];
    if (gBlock && !shots.length) gBlock.hidden = true;
    if (gallery && shots.length) {
      gallery.innerHTML = shots.map(function (s, i) {
        return '<button class="shot" type="button" data-shot="' + i + '" aria-label="' +
          esc(t("game.viewLarge") + "：" + pick(s.caption)) + '">' +
          '<img src="' + esc(asset(s.src)) + '" alt="' + esc(pick(s.alt)) +
          '" loading="lazy" decoding="async" width="1280" height="720">' +
          '<span class="shot__caption">' + esc(pick(s.caption)) + "</span></button>";
      }).join("");
    }

    /* gameplay */
    var gp = doc.querySelector("[data-detail-gameplay]");
    if (gp) {
      gp.innerHTML = (game.gameplay || []).map(function (item, i) {
        return '<div class="step"><p class="step__idx">' + String(i + 1).padStart(2, "0") + "</p>" +
          '<h3 class="step__title">' + esc(pick(item.title)) + "</h3>" +
          '<p class="step__body">' + esc(pick(item.body)) + "</p></div>";
      }).join("");
    }

    /* features */
    var ft = doc.querySelector("[data-detail-features]");
    if (ft) {
      ft.innerHTML = (game.features || []).map(function (item) {
        return '<div class="feature"><h3 class="feature__title">' + esc(pick(item.title)) + "</h3>" +
          '<p class="feature__body">' + esc(pick(item.body)) + "</p></div>";
      }).join("");
    }

    /* platforms */
    var pf = doc.querySelector("[data-detail-platforms]");
    if (pf) {
      var ph = "";
      var gameUrl = taptapGame(game);
      var studioUrl = taptapStudio();
      if (gameUrl) ph += externalLink(gameUrl, t("game.taptap"), "btn");
      if (studioUrl) ph += externalLink(studioUrl, t("game.developer"), "btn btn--ghost");
      pf.innerHTML = ph;
    }

    /* devlog（无内容时整块隐藏） */
    var dv = doc.querySelector("[data-detail-devlog-block]");
    var dvList = doc.querySelector("[data-detail-devlog]");
    if (dv) {
      var mine = logsSorted().filter(function (l) { return l.gameId === game.id; });
      if (!mine.length) {
        dv.hidden = true;
      } else if (dvList) {
        dv.hidden = false;
        dvList.innerHTML = "";
        mine.forEach(function (log) { dvList.appendChild(logRow(log)); });
      }
    }

    if (window.Comet && window.Comet.initGallery && shots.length) {
      window.Comet.initGallery(shots.map(function (s) {
        return { src: asset(s.src), alt: pick(s.alt), caption: pick(s.caption) };
      }));
    }
  }

  /* ------------------------------------------------------------------ init */
  function render() {
    renderSocial();
    var p = page();
    if (p === "home") {
      renderFeatured();
      renderHomeDevlog();
    } else if (p === "games") {
      renderGamesPage();
    } else if (p === "devlog") {
      renderDevlogPage();
    } else if (p === "game") {
      renderDetail();
    }
  }

  function init() {
    var want = ["data/site.json"];
    if (doc.querySelector("[data-featured-game], [data-game-rows], [data-detail]")) {
      want.push("data/games.json");
    }
    if (doc.querySelector("[data-home-devlog], [data-log-list], [data-detail-devlog-block]")) {
      want.push("data/devlogs.json");
    }

    Promise.all(want.map(loadJSON))
      .then(function (res) {
        state.site = res[0] || null;
        var gi = want.indexOf("data/games.json");
        var di = want.indexOf("data/devlogs.json");
        if (gi > -1) state.games = (res[gi] && res[gi].games) || [];
        if (di > -1) state.devlogs = (res[di] && res[di].devlogs) || [];
        render();
        doc.dispatchEvent(new CustomEvent("contentready"));
      })
      .catch(function (err) {
        state.error = true;
        if (window.console && console.warn) console.warn("[CometWorks] content:", err.message);
        renderSocial();
        renderFeatured();
        renderGamesPage();
        renderDevlogPage();
        renderError(doc.querySelector("[data-detail]"));
      });
  }

  window.CometContent = { init: init, rerender: render };
})();
