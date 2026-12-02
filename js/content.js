/* CometWorks — content.js
   从 data/*.json 读取作品与日志，渲染到各页面。 */
(function () {
  "use strict";

  var doc = document;
  var state = {
    site: null,
    games: [],
    devlogs: [],
    error: false,
    logFilter: "all"
  };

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

  function el(tag, cls, text) {
    var node = doc.createElement(tag);
    if (cls) node.className = cls;
    if (text !== undefined && text !== null) node.textContent = text;
    return node;
  }

  function esc(str) {
    return String(str === undefined || str === null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function pick(obj, key) {
    if (!obj) return "";
    if (typeof obj === "string") return obj;
    return obj[lang()] || obj.zh || "";
  }

  function fmtDate(iso) {
    if (!iso) return "";
    var parts = String(iso).slice(0, 10).split("-");
    if (parts.length !== 3) return iso;
    return parts[0] + "." + parts[1] + "." + parts[2];
  }

  function statusText(status) {
    var key = "status." + status;
    var value = t(key);
    return value === key ? status : value;
  }

  function findGame(id) {
    for (var i = 0; i < state.games.length; i++) {
      if (state.games[i].id === id) return state.games[i];
    }
    return null;
  }

  function sortedGames() {
    return state.games.slice().sort(function (a, b) {
      return (a.order || 0) - (b.order || 0);
    });
  }

  function sortedLogs() {
    return state.devlogs.slice().sort(function (a, b) {
      return String(b.date).localeCompare(String(a.date));
    });
  }

  function arrowSVG() {
    return '<svg viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M3 11 11 3M4.6 3H11v6.4"/></svg>';
  }

  /* ------------------------------------------------------------- error UI */
  function renderError(container) {
    if (!container) return;
    container.innerHTML =
      '<div class="empty"><span class="empty__mark">!</span><div>' +
      "<p class=\"empty__title\">" + esc(t("common.error")) + "</p>" +
      '<p class="empty__note">' + esc(t("common.errorHint")) + "</p>" +
      "</div></div>";
  }

  /* ------------------------------------------------------------------ hero */
  function renderHero() {
    var mount = doc.querySelector("[data-hero]");
    if (!mount) return;

    var featured = null;
    sortedGames().forEach(function (g) {
      if (!featured && g.featured) featured = g;
    });
    if (!featured) featured = sortedGames()[0];
    if (!featured) return;

    var media = doc.querySelector("[data-hero-media]");
    var art = doc.querySelector("[data-hero-art]");
    if (media && art) {
      art.src = asset(featured.keyArt);
      art.alt = pick(featured.coverAlt);
      if (featured.accent) doc.documentElement.style.setProperty("--accent", featured.accent);
    }

    var genres = (featured.genre && featured.genre[lang()]) || (featured.genre && featured.genre.zh) || [];
    var meta = [
      { label: t("home.hero.genre"), value: genres.join(" / ") },
      { label: t("home.hero.platform"), value: (featured.platforms || []).join(" / ") },
      { label: t("home.hero.status"), value: statusText(featured.status) }
    ];

    var html = "";
    html += '<p class="hero__eyebrow mono">01 — ' + esc(t("home.hero.eyebrow")) + "</p>";
    html += '<h1 class="hero__title" id="hero-title">' + esc(pick(featured.title)) + "</h1>";
    html += '<p class="hero__latin">' + esc(featured.latin || "") + "</p>";
    html += '<p class="hero__tagline">' + esc(pick(featured.tagline)) + "</p>";
    html += '<dl class="hero__meta">';
    meta.forEach(function (item) {
      html += "<div class=\"hero__meta-item\"><dt>" + esc(item.label) + "</dt><dd>" + esc(item.value) + "</dd></div>";
    });
    html += "</dl>";
    html += '<div class="hero__actions">';
    html += '<a class="btn" href="' + esc(asset(featured.detail)) + '">' + esc(t("home.hero.cta")) +
      '<svg class="btn__arrow" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M2 7h10M8 3l4 4-4 4"/></svg></a>';
    html += '<a class="btn btn--ghost" href="' + esc(base() + "games.html") + '">' + esc(t("home.hero.cta2")) + "</a>";
    html += "</div>";

    mount.innerHTML = html;
    var hero = mount.closest(".hero");
    if (hero) hero.classList.add("is-settled");
  }

  /* ----------------------------------------------------------------- works */
  function workCard(game, wide) {
    var title = pick(game.title);
    var genres = (game.genre && game.genre[lang()]) || (game.genre && game.genre.zh) || [];
    var href = asset(game.detail);
    var media =
      '<a class="work__media" href="' + esc(href) + '" aria-label="' + esc(t("home.works.open") || title) + '">' +
      '<img src="' + esc(asset(game.keyArt || game.cover)) + '" alt="' + esc(pick(game.coverAlt)) + '" loading="lazy" decoding="async" width="1200" height="750">' +
      '<span class="work__tag">' + esc(statusText(game.status)) + "</span>" +
      '<span class="work__arrow">' + arrowSVG() + "</span>" +
      "</a>";

    var article = el("article", "work" + (wide ? " work--wide" : ""));
    article.innerHTML =
      media +
      '<div class="work__body"><div>' +
      '<h3 class="work__name"><a href="' + esc(href) + '">' + esc(title) + "</a></h3>" +
      '<p class="work__sub">' + esc(genres.join(" · ")) + "</p>" +
      "</div>" +
      '<span class="work__status"><i></i>' + esc(statusText(game.status)) + "</span>" +
      "</div>";
    return article;
  }

  function moreBar() {
    var div = el("div", "works__more");
    div.innerHTML =
      '<span class="works__more-mark">+</span>' +
      '<span class="works__more-label">' + esc(t("home.works.moreTitle")) + "</span>" +
      '<span class="works__more-note">' + esc(t("home.works.moreNote")) + "</span>" +
      '<span class="works__more-rule" aria-hidden="true"></span>' +
      '<span class="works__more-hint">' + esc(t("home.works.moreHint")) + "</span>";
    return div;
  }

  function renderHomeWorks() {
    var mount = doc.querySelector("[data-works]");
    if (!mount) return;
    if (state.error) return renderError(mount);

    mount.innerHTML = "";
    var games = sortedGames();
    mount.classList.toggle("works--single", games.length === 1);
    games.forEach(function (game) {
      mount.appendChild(workCard(game, false));
    });
    mount.appendChild(moreBar());
  }

  function renderGamesPage() {
    var mount = doc.querySelector("[data-game-rows]");
    if (!mount) return;
    if (state.error) return renderError(mount);

    var games = sortedGames();
    if (!games.length) {
      mount.innerHTML = '<div class="empty"><span class="empty__mark">00</span><div><p class="empty__title">' +
        esc(t("games.empty")) + "</p></div></div>";
      return;
    }

    var html = "";
    games.forEach(function (game, i) {
      var genres = (game.genre && game.genre[lang()]) || [];
      var href = asset(game.detail);
      html += '<article class="game-row">';
      html += '<span class="game-row__idx">' + String(i + 1).padStart(2, "0") + "</span>";
      html += '<a class="game-row__media" href="' + esc(href) + '" tabindex="-1" aria-hidden="true">' +
        '<img src="' + esc(asset(game.keyArt || game.cover)) + '" alt="" loading="lazy" decoding="async" width="1200" height="750"></a>';
      html += '<div class="game-row__body">';
      html += '<h2 class="game-row__title"><a href="' + esc(href) + '">' + esc(pick(game.title)) + "</a></h2>";
      html += '<p class="game-row__latin">' + esc(game.latin || "") + "</p>";
      html += '<p class="game-row__desc">' + esc(pick(game.summary)) + "</p>";
      html += '<div class="game-row__meta">';
      html += "<span>" + esc(genres.join(" · ")) + "</span>";
      html += "<span>" + esc((game.platforms || []).join(" / ")) + "</span>";
      html += "<span>" + esc(statusText(game.status)) + "</span>";
      html += "</div></div></article>";
    });
    mount.innerHTML = html;
  }

  /* ---------------------------------------------------------------- devlog */
  function logRow(log) {
    var game = findGame(log.gameId);
    var title = pick(log.title);
    var catKey = "devlog.cat." + (log.category || "update");
    var cat = t(catKey);
    if (cat === catKey) cat = log.category || "";

    var row = doc.createElement(log.url ? "a" : "div");
    row.className = "log-item";
    if (log.url) row.href = log.url;

    row.innerHTML =
      '<span class="log-item__date">' + esc(fmtDate(log.date)) + "</span>" +
      "<div><p class=\"log-item__title\">" + esc(title) + "</p>" +
      (game ? '<p class="log-item__game">' + esc(pick(game.title)) + "</p>" : "") +
      "</div>" +
      '<span class="log-item__cat">' + esc(cat) + "</span>" +
      '<span class="log-item__arrow">' + arrowSVG() + "</span>";
    return row;
  }

  function emptyLog(container) {
    container.innerHTML =
      '<div class="empty"><span class="empty__mark">00</span><div>' +
      '<p class="empty__title">' + esc(t("home.devlog.emptyTitle")) + "</p>" +
      '<p class="empty__note">' + esc(t("home.devlog.emptyNote")) + "</p>" +
      "</div></div>";
  }

  function renderHomeDevlog() {
    var mount = doc.querySelector("[data-devlog]");
    if (!mount) return;
    if (state.error) return renderError(mount);

    var logs = sortedLogs().slice(0, 3);
    if (!logs.length) return emptyLog(mount);

    mount.innerHTML = "";
    logs.forEach(function (log) {
      mount.appendChild(logRow(log));
    });
  }

  function renderDevlogPage() {
    var mount = doc.querySelector("[data-devlog-list]");
    if (!mount) return;
    if (state.error) return renderError(mount);

    var all = sortedLogs();
    var filtered = state.logFilter === "all"
      ? all
      : all.filter(function (l) { return l.gameId === state.logFilter; });

    if (!filtered.length) {
      mount.innerHTML =
        '<div class="empty"><span class="empty__mark">00</span><div>' +
        '<p class="empty__title">' + esc(t("devlog.emptyTitle")) + "</p>" +
        '<p class="empty__note">' + esc(t("devlog.emptyNote")) + "</p>" +
        "</div></div>";
      return;
    }

    mount.innerHTML = "";
    filtered.forEach(function (log) {
      mount.appendChild(logRow(log));
    });
  }

  function renderFilters() {
    var mount = doc.querySelector("[data-log-filters]");
    if (!mount) return;

    var all = sortedLogs();
    var gameIds = [];
    all.forEach(function (log) {
      if (log.gameId && gameIds.indexOf(log.gameId) === -1) gameIds.push(log.gameId);
    });

    if (!gameIds.length) {
      mount.innerHTML = "";
      mount.hidden = true;
      return;
    }
    mount.hidden = false;

    var html = '<button type="button" class="filter-chip' +
      (state.logFilter === "all" ? " is-active" : "") + '" data-filter="all">' +
      esc(t("devlog.filterAll")) + "</button>";
    gameIds.forEach(function (id) {
      var game = findGame(id);
      if (!game) return;
      html += '<button type="button" class="filter-chip' +
        (state.logFilter === id ? " is-active" : "") + '" data-filter="' + esc(id) + '">' +
        esc(pick(game.title)) + "</button>";
    });
    mount.innerHTML = html;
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

    var L = lang();
    doc.querySelectorAll("[data-game-title]").forEach(function (node) {
      node.textContent = pick(game.title);
    });

    var title = pick(game.title) + " — CometWorks";
    doc.title = title;
    var og = doc.querySelector('meta[property="og:title"]');
    if (og) og.setAttribute("content", title);
    var tw = doc.querySelector('meta[name="twitter:title"]');
    if (tw) tw.setAttribute("content", title);
    var desc = pick(game.summary);
    ["description"].forEach(function (name) {
      var m = doc.querySelector('meta[name="' + name + '"]');
      if (m) m.setAttribute("content", desc);
      var p = doc.querySelector('meta[property="og:' + name + '"]');
      if (p) p.setAttribute("content", desc);
    });
    var ogImg = doc.querySelector('meta[property="og:image"]');
    if (ogImg) ogImg.setAttribute("content", "https://cometworks-net.github.io/" + (game.keyArt || game.cover));

    if (game.accent) doc.documentElement.style.setProperty("--accent", game.accent);

    var art = doc.querySelector("[data-detail-art]");
    if (art) {
      art.src = asset(game.keyArt || game.cover);
      art.alt = pick(game.coverAlt);
    }

    var tagline = doc.querySelector("[data-detail-tagline]");
    if (tagline) tagline.textContent = pick(game.tagline);
    var latin = doc.querySelector("[data-detail-latin]");
    if (latin) latin.textContent = game.latin || "";

    /* stats */
    var stats = doc.querySelector("[data-detail-stats]");
    if (stats) {
      var genres = (game.genre && game.genre[L]) || [];
      stats.innerHTML =
        '<div class="stat"><p class="stat__label">' + esc(t("game.statGenre")) + "</p><p class=\"stat__value\">" + esc(genres.join(" / ")) + "</p></div>" +
        '<div class="stat"><p class="stat__label">' + esc(t("game.statPlatform")) + "</p><p class=\"stat__value\">" + esc((game.platforms || []).join(" / ")) + "</p></div>" +
        '<div class="stat"><p class="stat__label">' + esc(t("game.statStatus")) + "</p><p class=\"stat__value\">" + esc(statusText(game.status)) + "</p></div>" +
        '<div class="stat"><p class="stat__label">' + esc(t("game.statLevels")) + "</p><p class=\"stat__value\">" + esc(t("game.levelsValue", { n: game.levels || 0 })) + "</p></div>";
    }

    /* overview */
    var overview = doc.querySelector("[data-detail-overview]");
    if (overview) {
      var paragraphs = (game.description && game.description[L]) || [];
      overview.innerHTML = paragraphs.map(function (p) {
        return "<p>" + esc(p) + "</p>";
      }).join("");
    }

    /* trailer */
    var video = doc.querySelector("[data-detail-video]");
    if (video) {
      var v = game.video || {};
      if (v.url) {
        var isFile = /\.(mp4|webm)$/i.test(v.url);
        video.innerHTML = isFile
          ? '<video class="video__embed" controls preload="metadata" playsinline poster="' + esc(asset(v.poster || game.keyArt)) + '"><source src="' + esc(v.url) + '"></video>'
          : '<iframe class="video__embed" src="' + esc(v.url) + '" title="' + esc(pick(v.title) || pick(game.title)) + '" loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; picture-in-picture" allowfullscreen></iframe>';
      } else {
        video.innerHTML =
          '<span class="video__corner">TRAILER / 00</span>' +
          '<span class="video__word" aria-hidden="true">TRAILER</span>' +
          '<div class="video__play"><svg viewBox="0 0 18 18" fill="currentColor" aria-hidden="true"><path d="M4 2.5 15 9 4 15.5Z"/></svg></div>' +
          '<div><p class="video__label">' + esc(t("game.videoPending")) + "</p>" +
          '<p class="video__note">' + esc(t("game.videoNote")) + "</p></div>";
      }
    }

    /* gallery */
    var gallery = doc.querySelector("[data-detail-gallery]");
    var shots = game.screenshots || [];
    if (gallery) {
      if (!shots.length) {
        gallery.innerHTML = '<div class="empty"><span class="empty__mark">00</span><div><p class="empty__title">' +
          esc(t("game.gallery")) + "</p></div></div>";
      } else {
        gallery.innerHTML = shots.map(function (s, i) {
          return '<button class="shot" type="button" data-shot="' + i + '" aria-label="' + esc(t("game.viewLarge") + ": " + pick(s.caption)) + '">' +
            '<img src="' + esc(asset(s.src)) + '" alt="' + esc(pick(s.alt)) + '" loading="lazy" decoding="async" width="1600" height="900">' +
            (s.placeholder ? '<span class="shot__tag">' + esc(t("game.placeholderTag")) + "</span>" : "") +
            (s.caption ? '<span class="shot__caption">' + String(i + 1).padStart(2, "0") + " · " + esc(pick(s.caption)) + "</span>" : "") +
            '<span class="shot__zoom"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><circle cx="6.8" cy="6.8" r="4.6"/><path d="M10.2 10.2 14 14M6.8 4.6v4.4M4.6 6.8h4.4"/></svg></span>' +
            "</button>";
        }).join("");
      }
    }

    /* gameplay */
    var gameplay = doc.querySelector("[data-detail-gameplay]");
    if (gameplay) {
      gameplay.innerHTML = (game.gameplay || []).map(function (item, i) {
        return '<div class="step"><p class="step__idx">' + String(i + 1).padStart(2, "0") + "</p>" +
          '<h3 class="step__title">' + esc(pick(item.title)) + "</h3>" +
          '<p class="step__body">' + esc(pick(item.body)) + "</p></div>";
      }).join("");
    }

    /* features */
    var features = doc.querySelector("[data-detail-features]");
    if (features) {
      features.innerHTML = (game.features || []).map(function (item) {
        return '<div class="feature"><h3 class="feature__title">' + esc(pick(item.title)) + "</h3>" +
          '<p class="feature__body">' + esc(pick(item.body)) + "</p></div>";
      }).join("");
    }

    /* links */
    var links = doc.querySelector("[data-detail-links]");
    if (links) {
      links.innerHTML = (game.links || []).map(function (link) {
        if (link.url) {
          return '<a class="link-chip" href="' + esc(link.url) + '" target="_blank" rel="noopener noreferrer">' +
            esc(link.label) + '<span class="link-chip__state">↗</span></a>';
        }
        return '<span class="link-chip link-chip--off">' + esc(link.label) +
          '<span class="link-chip__state">' + esc(t("common.pending")) + "</span></span>";
      }).join("");
    }

    var privacy = doc.querySelector("[data-detail-privacy]");
    if (privacy) {
      privacy.href = asset(game.privacy || "privacy.html");
      privacy.innerHTML = esc(t("game.privacyEntry")) + '<span aria-hidden="true">→</span>';
    }

    /* per-game devlog */
    var logsMount = doc.querySelector("[data-detail-devlog]");
    if (logsMount) {
      var mine = sortedLogs().filter(function (l) { return l.gameId === game.id; });
      if (!mine.length) {
        logsMount.innerHTML = '<div class="empty"><span class="empty__mark">00</span><div>' +
          '<p class="empty__title">' + esc(t("game.devlogEmpty")) + "</p></div></div>";
      } else {
        logsMount.innerHTML = "";
        mine.forEach(function (log) { logsMount.appendChild(logRow(log)); });
      }
    }

    if (window.Comet && window.Comet.initGallery) {
      window.Comet.initGallery(shots.map(function (s) {
        return { src: asset(s.src), alt: pick(s.alt), caption: pick(s.caption) };
      }));
    }
  }

  /* ---------------------------------------------------------------- social */
  function socialEntries() {
    var site = state.site || {};
    var social = site.social || {};
    var order = ["taptap", "bilibili", "douyin", "github"];
    var out = [];
    order.forEach(function (key) {
      var item = social[key];
      if (!item) return;
      var label = lang() === "en" && item.enLabel ? item.enLabel : item.label;
      out.push({ key: key, label: label || key, url: item.url || "" });
    });
    return out;
  }

  function renderSocial() {
    var follow = doc.querySelectorAll("[data-social-list]");
    var entries = socialEntries();

    for (var i = 0; i < follow.length; i++) {
      follow[i].innerHTML = entries.map(function (item) {
        var name = esc(item.label);
        if (item.url) {
          return '<a class="follow__item" href="' + esc(item.url) +
            '" target="_blank" rel="noopener noreferrer"><span class="follow__name">' + name +
            '</span><span class="follow__state">↗</span></a>';
        }
        return '<div class="follow__item"><span class="follow__name">' + name +
          '</span><span class="follow__state is-pending">' + esc(t("common.pending")) + "</span></div>";
      }).join("");
    }

    var lists = doc.querySelectorAll("[data-social-links]");
    for (var j = 0; j < lists.length; j++) {
      lists[j].innerHTML = entries.map(function (item) {
        if (item.url) {
          return '<li><a href="' + esc(item.url) + '" target="_blank" rel="noopener noreferrer">' +
            esc(item.label) + " ↗</a></li>";
        }
        return '<li><span class="is-pending">' + esc(item.label) + " · " + esc(t("common.pending")) + "</span></li>";
      }).join("");
    }

    var emails = doc.querySelectorAll("[data-email]");
    var email = (state.site && state.site.email) || "";
    for (var k = 0; k < emails.length; k++) {
      if (email) {
        emails[k].innerHTML = '<a href="mailto:' + esc(email) + '">' + esc(email) + "</a>";
        emails[k].classList.remove("is-pending");
      } else {
        emails[k].textContent = t("footer.contactPending");
        emails[k].classList.add("is-pending");
      }
    }
  }

  /* ------------------------------------------------------------------ init */
  function render() {
    renderSocial();
    var p = page();
    if (p === "home") {
      renderHero();
      renderHomeWorks();
      renderHomeDevlog();
    } else if (p === "games") {
      renderGamesPage();
    } else if (p === "devlog") {
      renderFilters();
      renderDevlogPage();
    } else if (p === "game") {
      renderDetail();
    }
  }

  function init() {
    var want = ["data/site.json"];
    if (doc.querySelector("[data-works], [data-game-rows], [data-detail], [data-devlog], [data-devlog-list], [data-detail-devlog]")) want.push("data/games.json");
    if (doc.querySelector("[data-devlog], [data-devlog-list], [data-detail-devlog]")) want.push("data/devlogs.json");

    Promise.all(want.map(loadJSON))
      .then(function (results) {
        state.site = results[0] || null;
        var gamesIndex = want.indexOf("data/games.json");
        var logsIndex = want.indexOf("data/devlogs.json");
        if (gamesIndex > -1) state.games = (results[gamesIndex] && results[gamesIndex].games) || [];
        if (logsIndex > -1) state.devlogs = (results[logsIndex] && results[logsIndex].devlogs) || [];
        render();
        doc.dispatchEvent(new CustomEvent("contentready"));
      })
      .catch(function (err) {
        state.error = true;
        if (window.console && console.warn) console.warn("[CometWorks] content:", err.message);
        var p = page();
        if (p === "home") { renderHomeWorks(); renderHomeDevlog(); }
        if (p === "games") renderGamesPage();
        if (p === "devlog") renderDevlogPage();
        if (p === "game") renderError(doc.querySelector("[data-detail]"));
      });

    /* 日志筛选 */
    doc.addEventListener("click", function (ev) {
      var chip = ev.target.closest("[data-filter]");
      if (!chip) return;
      state.logFilter = chip.getAttribute("data-filter");
      renderFilters();
      renderDevlogPage();
    });
  }

  window.CometContent = {
    init: init,
    rerender: function () {
      if (!state.site && !state.games.length && !state.devlogs.length) return;
      render();
    }
  };
})();
