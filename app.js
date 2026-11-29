/* N2 Study: JLPT N2 vocabulary and grammar, quizzed in the real exam's formats.
   Built by tools/build_app.py from this file (app.src.js) and the word/grammar map view
   (tools/map_view.js) -> app.js. Edit these sources, not app.js. */
(function () {
  "use strict";

  // ------------------------------------------------------------------ meta
  var TYPES = {
    yomi: { jp: "漢字読み", en: "Kanji reading", no: "問題1", sec: "v", instr: "＿＿＿の言葉の読み方として最もよいものを、１・２・３・４から一つ選びなさい。" },
    hyoki: { jp: "表記", en: "Writing in kanji", no: "問題2", sec: "v", instr: "＿＿＿の言葉を漢字で書くとき、最もよいものを１・２・３・４から一つ選びなさい。" },
    gokeisei: { jp: "語形成", en: "Word formation", no: "問題3", sec: "v", instr: "（　　）に入れるのに最もよいものを、１・２・３・４から一つ選びなさい。" },
    bunmyaku: { jp: "文脈規定", en: "Word in context", no: "問題4", sec: "v", instr: "（　　）に入れるのに最もよいものを、１・２・３・４から一つ選びなさい。" },
    iikae: { jp: "言い換え類義", en: "Closest meaning", no: "問題5", sec: "v", instr: "＿＿＿の言葉に意味が最も近いものを、１・２・３・４から一つ選びなさい。" },
    yoho: { jp: "用法", en: "Usage", no: "問題6", sec: "v", instr: "次の言葉の使い方として最もよいものを、１・２・３・４から一つ選びなさい。" },
    bunpo: { jp: "文法形式の判断", en: "Grammar form", no: "問題7", sec: "g", instr: "次の文の（　　）に入れるのに最もよいものを、１・２・３・４から一つ選びなさい。" },
    narabe: { jp: "文の組み立て", en: "Sentence order ★", no: "問題8", sec: "g", instr: "次の文の　★　に入る最もよいものを、１・２・３・４から一つ選びなさい。" }
  };
  // the past papers' own sections (tools/extract_past.py): 問題1–9 vocabulary and grammar, 問題10–14 reading
  [["1", "漢字読み", "Kanji reading"], ["2", "表記", "Writing in kanji"], ["3", "語形成", "Word formation"], ["4", "文脈規定", "Word in context"],
    ["5", "言い換え類義", "Closest meaning"], ["6", "用法", "Usage"], ["7", "文法形式の判断", "Grammar form"], ["8", "文の組み立て", "Sentence order ★"],
    ["9", "文章の文法", "Grammar in a text"], ["10", "内容理解（短文）", "Short passages"], ["11", "内容理解（中文）", "Medium passages"],
    ["12", "統合理解", "Comparing two texts"], ["13", "主張理解（長文）", "Long passage"], ["14", "情報検索", "Finding information"]].forEach(function (t) {
    TYPES["p" + t[0]] = { jp: t[1], en: t[2], no: "問題" + t[0], sec: "p", instr: "" };
  });
  var TYPE_KEYS = Object.keys(TYPES);
  var SECS = { v: { jp: "語彙", en: "Vocabulary" }, g: { jp: "文法", en: "Grammar" }, p: { jp: "過去問", en: "Past papers" } };
  var SEC_KEYS = ["v", "g", "p"];
  var WPOS = [["v", "動詞", "Verbs"], ["vs", "する動詞", "する-verbs"], ["n", "名詞", "Nouns"], ["ai", "い形容詞", "い-adjectives"],
    ["an", "な形容詞", "な-adjectives"], ["adv", "副詞", "Adverbs"], ["x", "表現・その他", "Other"], ["af", "接辞", "Prefixes & suffixes"]];
  var WPOS_JP = {};
  WPOS.forEach(function (p) { WPOS_JP[p[0]] = p[1]; });
  var ROWS = [["a", "あ行"], ["ka", "か行"], ["sa", "さ行"], ["ta", "た行"], ["na", "な行"], ["ha", "は行"], ["ma", "ま行"], ["ya", "や行"], ["ra", "ら行"], ["wa", "わ行"]];
  var ROW_NAME = {};
  ROWS.forEach(function (r) { ROW_NAME[r[0]] = r[1]; });
  var POS_COLOR = { v: "#e4572e", vs: "#e09f1f", n: "#3a86ff", ai: "#9b5de5", an: "#d0439d", adv: "#1f9e89", x: "#8d99ae", af: "#6b7a8f" };
  var POS_NAME = { v: "動詞 verb", vs: "する動詞", n: "名詞 noun", ai: "い形容詞", an: "な形容詞", adv: "副詞 adverb", x: "表現・その他", af: "接辞 affix" };
  var REG_NAME = { written: "書き言葉 · written", formal: "改まった · formal", spoken: "話し言葉 · spoken", neutral: "" };

  // ------------------------------------------------------------------ data
  var WORDS = window.N2_WORDS || [];          // tools/build_data.py
  var QW = window.N2_QW || {};                // word questions, by word id
  var GR = window.N2_GRAMMAR || { cats: {}, list: [], quiz: {} };
  var CATS = GR.cats || {};                   // code -> [jp, en, colour]
  var CAT_KEYS = Object.keys(CATS);
  var WORD = {}, PAT = {};
  WORDS.forEach(function (w) { WORD[w.id] = w; });
  GR.list.forEach(function (p) { PAT[p.id] = p; });
  var ALL = [], BY_QID = {}, QIDS_OF = {};
  function addQ(x) { ALL.push(x); BY_QID[x.qid] = x; (QIDS_OF[x.id] = QIDS_OF[x.id] || []).push(x.qid); }
  WORDS.forEach(function (w) {
    (QW[w.id] || []).forEach(function (q, k) { if (q) addQ({ qid: w.id + "#" + k, id: w.id, sec: "v", t: q[0], c: w.c, row: w.row }); });
  });
  GR.list.forEach(function (p) {
    (GR.quiz[p.id] || []).forEach(function (q, k) { if (q) addQ({ qid: p.id + "#" + k, id: p.id, sec: "g", t: q[0], cat: p.cat }); });
  });
  var PAST = (window.N2_PAST || { files: {} }).files;
  var TESTS = [], TEST_SEEN = {};
  Object.keys(PAST).sort().forEach(function (name) {
    var f = PAST[name];
    if (!TEST_SEEN[f.test]) { TEST_SEEN[f.test] = 1; TESTS.push(f.test); }
    f.byK = {};
    f.groupById = {};
    f.groups.forEach(function (g) { f.groupById[g.id] = g; });
    f.q.forEach(function (r) {
      f.byK[r[0]] = r;
      var qid = name + "#" + r[0];
      // questions on one passage stay together when a session is shuffled or cut short
      addQ({ qid: qid, id: name, sec: "p", t: "p" + r[1].slice(1), test: f.test, cl: r[3] ? name + ":" + r[3] : qid });
    });
  });
  TESTS.sort();
  function testName(t) { var p = t.split("-"); return p[0] + "年" + (+p[1]) + "月"; }
  function wordQids(ids) { var out = []; ids.forEach(function (id) { out = out.concat(QIDS_OF[id] || []); }); return out; }
  function patQids(gid) { return (QIDS_OF[gid] || []).slice(); }
  function qOf(qid) {
    var x = BY_QID[qid];
    if (!x) return null;
    if (x.sec === "p") {
      var f = PAST[x.id], r = f && f.byK[+qid.split("#")[1]];
      if (!r) return null;
      var g = f.groupById[r[1]] || {};
      return { t: x.t, stem: r[2], choices: r[4], answer: r[5], why: r[6], wrong: r[7] || {}, flag: r[8], ref: r[9],
        passage: r[3] ? f.passages[r[3]] : "", instr: g.instruction || "", html: true, test: f.test, title: g.title || "" };
    }
    var arr = x.sec === "v" ? QW[x.id] : GR.quiz[x.id];
    var r = arr && arr[+qid.split("#")[1]];
    return r ? { t: r[0], stem: r[1], choices: r[2], answer: r[3], why: r[4], wrong: r[5] || {} } : null;
  }

  // ------------------------------------------------------------------ storage
  var store = {
    get: function (k, d) {
      try { var v = localStorage.getItem("n2s." + k); return v ? JSON.parse(v) : d; } catch (e) { return d; }
    },
    set: function (k, v) {
      try { localStorage.setItem("n2s." + k, JSON.stringify(v)); } catch (e) { /* storage unavailable */ }
    }
  };
  var prefs = Object.assign({
    types: null, wpos: null, rows: null, cats: null, only: "all", order: "shuffle", limit: 20,
    theme: "auto", font: "sans", size: "m", shuffleChoices: 1, hideRead: false, hideMean: false
  }, store.get("prefs", {}));
  var history = store.get("history", {});
  var session = store.get("session", null);
  if (session && (!session.deck || !session.deck.length)) session = null;

  function savePrefs() { store.set("prefs", prefs); }
  function saveHistory() { store.set("history", history); syncProgress(); }
  // Back up progress to the local server (tools/serve.py writes build/progress.json). Only on this Mac:
  // the published copy (GitHub Pages) is static, so progress there lives in the browser alone.
  var LOCAL = /^https?:$/.test(location.protocol) && /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname);
  var syncTimer = null;
  function syncProgress(now) {
    if (!LOCAL) return;
    clearTimeout(syncTimer);
    syncTimer = setTimeout(function () {
      try {
        fetch("api/progress", { method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ saved: Date.now(), history: history }) }).catch(function () {});
      } catch (e) { /* no fetch */ }
    }, now ? 0 : 1500);
  }
  function saveSession() { if (session && session.peek) return; store.set("session", session); }
  function typesOn() {
    var on = {};
    (prefs.types || TYPE_KEYS).forEach(function (t) { on[t] = 1; });
    return on;
  }

  // ------------------------------------------------------------------ helpers
  var app = document.getElementById("app");
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  // escape, but keep the <u>…</u> underlining the questions use
  function fmtU(s) { return esc(s).replace(/&lt;u&gt;/g, "<u>").replace(/&lt;\/u&gt;/g, "</u>"); }
  function pct(a, b) { return b ? Math.round((a / b) * 100) : 0; }
  function shuffle(a) {
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  function stripTags(h) { var d = document.createElement("div"); d.innerHTML = h || ""; return (d.textContent || "").trim(); }
  function applyLook() {
    var r = document.documentElement;
    if (prefs.theme === "auto") delete r.dataset.theme; else r.dataset.theme = prefs.theme;
    r.dataset.font = prefs.font;
    r.dataset.size = prefs.size;
  }
  function clearHash() { if (location.hash) window.history.replaceState(null, "", location.pathname + location.search); }
  // an example sentence [ja, start, end, en] with the word highlighted
  function exHTML(x) {
    var t = x[0], a = x[1], b = x[2];
    return '<div class="jp">' + esc(t.slice(0, a)) + '<mark>' + esc(t.slice(a, b)) + '</mark>' + esc(t.slice(b)) + '</div>' +
      (x[3] ? '<div class="exen">' + esc(x[3]) + '</div>' : '');
  }
  function wrongCount(qid) { var h = history[qid]; return h ? Math.max(0, h.n - (h.c || 0)) : 0; }
  function wrongTally(qid) {
    var h = history[qid];
    if (!h) return "";
    var w = wrongCount(qid);
    return w ? "wrong " + w + " of " + h.n + (h.n === 1 ? " try" : " tries") : "right all " + h.n + (h.n === 1 ? " try" : " tries");
  }
  function wrongFor(id) { var n = 0; (QIDS_OF[id] || []).forEach(function (q) { n += wrongCount(q); }); return n; }
  function lifetime() {
    var n = 0, ok = 0;
    Object.keys(history).forEach(function (k) { if (!BY_QID[k]) return; n++; if (history[k].right) ok++; });
    return { n: n, ok: ok };
  }
  function lookControls() {
    return '<div class="seg lookseg" title="Japanese font">' +
      [["sans", "ゴシック"], ["mincho", "明朝"], ["klee", "教科書"]].map(function (f) {
        return '<button class="jp" data-look="font" data-val="' + f[0] + '" aria-pressed="' + (prefs.font === f[0]) + '">' + f[1] + '</button>';
      }).join("") + '</div>' +
      '<div class="seg" title="Text size">' + [["s", "A−"], ["m", "A"], ["l", "A+"]].map(function (f) {
        return '<button data-look="size" data-val="' + f[0] + '" aria-pressed="' + (prefs.size === f[0]) + '">' + f[1] + '</button>';
      }).join("") + '</div>' +
      '<button class="iconbtn" data-act="theme" title="Theme: ' + prefs.theme + '">' + ({ auto: "◐ Auto", light: "☀ Light", dark: "☾ Dark" })[prefs.theme] + '</button>';
  }
  // top bar for the home page and the study pages
  function topbar(here) {
    var links = [["words", "#words", "Words", "Words"], ["grammar", "#grammar", "Grammar", "Grammar"],
      ["map", "#map", "Word map", "Map"], ["gmap", "#gmap", "Grammar map", "G-map"]];
    return '<header class="topbar">' + (here ? '<a class="iconbtn" href="#" data-act="home">← Home</a>' : '') +
      '<a class="brand" href="#" data-act="home"><span class="logo">N2</span><span class="label">N2 Study</span></a>' +
      '<nav class="toplinks">' + links.map(function (l) {
        return '<a class="iconbtn" href="' + l[1] + '"' + (l[0] === here ? ' aria-current="page"' : '') + '><span class="lg">' + l[2] + '</span><span class="sm">' + l[3] + '</span></a>';
      }).join("") + '</nav><div class="spacer"></div>' + (here ? '' : lookControls()) + '</header>';
  }

  // ------------------------------------------------------------------ deck building
  function inPool(x, on) {
    if (!on[x.t]) return false;
    if (x.sec === "p") return true;
    if (x.sec === "v") return (!prefs.wpos || prefs.wpos.indexOf(x.c) >= 0) && (!prefs.rows || prefs.rows.indexOf(x.row) >= 0);
    return !prefs.cats || prefs.cats.indexOf(x.cat) >= 0;
  }
  function filteredPool() { var on = typesOn(); return ALL.filter(function (x) { return inPool(x, on); }); }
  function buildDeck() {
    var pool = filteredPool();
    if (prefs.only === "new") pool = pool.filter(function (x) { return !history[x.qid]; });
    if (prefs.only === "missed") pool = pool.filter(function (x) { return history[x.qid] && !history[x.qid].right; });
    return arrange(pool, prefs.order === "shuffle", prefs.limit);
  }
  // questions that share a passage form one cluster: shuffled as a unit, and a card limit only
  // takes whole clusters (unless the first one alone is bigger than the limit)
  function arrange(items, shuffled, limit) {
    var groups = [], byCl = {};
    items.forEach(function (x) {
      var k = x.cl || x.qid, g = byCl[k];
      if (!g) { g = byCl[k] = []; groups.push(g); }
      g.push(x.qid);
    });
    if (shuffled) shuffle(groups);
    if (!limit) return [].concat.apply([], groups);
    var ids = [];
    for (var i = 0; i < groups.length && ids.length < limit; i++) {
      if (ids.length + groups[i].length <= limit) ids = ids.concat(groups[i]);
    }
    return ids.length ? ids : (groups[0] || []).slice();
  }
  function startSession(ids, label) {
    if (!ids.length) return;
    session = { deck: ids, i: 0, picks: {}, results: {}, orders: {}, label: label || "", started: Date.now() };
    saveSession();
    showCard();
  }
  // a quiz started from a study page or a map: `keep` saves it as the session to resume,
  // otherwise it is a quick look that leaves the saved session alone
  var stash = null;
  function openQuiz(qids, label, keep, backTo) {
    if (!qids.length) return;
    leaveMap();
    var back = backTo || location.hash || "";
    if (keep) {
      leavePeek();
      startSession(shuffle(qids.slice()), label);
      session.returnTo = back; saveSession();
      return showCard();
    }
    if (!(session && session.peek)) stash = session;
    session = { deck: qids, i: 0, picks: {}, results: {}, orders: {}, label: label, started: Date.now(), peek: true, returnTo: back };
    showCard();
  }
  function leavePeek() { if (session && session.peek) { session = stash; stash = null; } }
  function backFromQuiz() {
    var to = (session && session.returnTo) || "";
    leavePeek();
    if (!to || to === "#") return renderHome();
    if (location.hash === to) route(); else location.hash = to;
  }

  // ------------------------------------------------------------------ HOME
  var homeDeck = null;
  function chipRow(label, attr, items, sel, counts) {
    return '<div class="wpos" role="group" aria-label="' + label + '"><span class="lbl">' + label + '</span>' +
      '<button class="wpos-chip" data-' + attr + '="" aria-pressed="' + !sel + '">All</button>' +
      items.map(function (p) {
        var on = !!sel && sel.indexOf(p[0]) >= 0;
        return '<button class="wpos-chip" data-' + attr + '="' + p[0] + '" aria-pressed="' + on + '"' + (p[2] ? ' title="' + esc(p[2]) + '"' : '') + '>' +
          '<span class="jp">' + p[1] + '</span>' + (counts ? ' <small>' + (counts[p[0]] || 0).toLocaleString() + '</small>' : '') + '</button>';
      }).join("") + '</div>';
  }
  function opt(label, key, items) {
    return '<div class="opt"><label>' + label + '</label><div class="seg">' + items.map(function (it) {
      return '<button data-pref="' + key + '" data-val="' + it[0] + '" aria-pressed="' + (String(prefs[key]) === String(it[0])) + '">' + it[1] + '</button>';
    }).join("") + '</div></div>';
  }
  function renderHome() {
    leavePeek(); leaveMap(); clearHash();
    document.title = "N2 Study";
    if (!ALL.length) {
      app.innerHTML = topbar("") + '<div class="loading">No questions found yet. Build the data with <code>python3 tools/build_data.py</code>.</div>';
      return;
    }
    var life = lifetime(), on = typesOn();
    var deck = homeDeck = buildDeck();
    var missedAll = ALL.filter(function (x) { return history[x.qid] && !history[x.qid].right; });
    var typeCount = {}, posCount = {}, rowCount = {}, catCount = {};
    ALL.forEach(function (x) {
      var ok = x.sec === "v" ? (!prefs.wpos || prefs.wpos.indexOf(x.c) >= 0) && (!prefs.rows || prefs.rows.indexOf(x.row) >= 0)
        : (!prefs.cats || prefs.cats.indexOf(x.cat) >= 0);
      if (x.sec === "p") ok = true;
      if (ok) typeCount[x.t] = (typeCount[x.t] || 0) + 1;
      if (x.sec === "v") { posCount[x.c] = (posCount[x.c] || 0) + 1; rowCount[x.row] = (rowCount[x.row] || 0) + 1; }
      else if (x.sec === "g") catCount[x.cat] = (catCount[x.cat] || 0) + 1;
    });
    var nWordQ = ALL.filter(function (x) { return x.sec === "v"; }).length, nPast = ALL.filter(function (x) { return x.sec === "p"; }).length;
    var html = topbar("") + '<main class="home">';
    html += '<div class="hero"><div><h1>JLPT N2 vocabulary and grammar</h1></div>' +
      '<div class="stats"><div class="stat"><b>' + life.n.toLocaleString() + '</b><span>answered</span></div>' +
      '<div class="stat"><b>' + (life.n ? pct(life.ok, life.n) + "%" : "–") + '</b><span>last-try accuracy</span></div>' +
      '<div class="stat"><b>' + missedAll.length + '</b><span>to review</span></div></div></div>';

    if (session && !session.peek && session.i < session.deck.length) {
      html += '<div class="panel resume"><div><b>Session in progress</b><div class="muted">Card ' + (session.i + 1) + ' of ' + session.deck.length + ' · ' +
        Object.keys(session.picks).length + ' answered' + (session.label ? ' · ' + esc(session.label) : '') + '</div></div>' +
        '<button class="secondary" data-act="end-session">End it</button><button class="primary" data-act="resume">Resume</button></div>';
    }

    var wrong2 = 0, wrong3 = 0;
    ALL.forEach(function (x) { var w = wrongCount(x.qid); if (w >= 2) wrong2++; if (w >= 3) wrong3++; });
    if (missedAll.length || wrong2) {
      var by = {};
      missedAll.forEach(function (x) { by[x.sec] = (by[x.sec] || 0) + 1; });
      html += '<section class="panel missedpanel"><h2>Missed questions<span class="links muted">review the ones you got wrong</span></h2>' +
        (missedAll.length ? '<div class="mrow-label">Wrong last time</div><div class="missed-chips"><button class="mchip all" data-act="review-missed" data-sec="">All <b>' + missedAll.length + '</b></button>' +
          SEC_KEYS.filter(function (s) { return by[s]; }).map(function (s) {
            return '<button class="mchip" data-act="review-missed" data-sec="' + s + '"><span class="jp">' + SECS[s].jp + '</span> <small>' + SECS[s].en + '</small> <b>' + by[s] + '</b></button>';
          }).join("") + '</div>' : '') +
        (wrong2 ? '<div class="mrow-label">Most often wrong <span class="muted">· counts every attempt, even ones you later got right · most-missed first</span></div>' +
          '<div class="missed-chips"><button class="mchip hard" data-act="review-hard" data-min="2">Wrong 2+ times <b>' + wrong2 + '</b></button>' +
          (wrong3 ? '<button class="mchip hard" data-act="review-hard" data-min="3">Wrong 3+ times <b>' + wrong3 + '</b></button>' : '') + '</div>' : '') +
        '</section>';
    }

    // what to study: question types per section, plus word / grammar filters
    html += '<section class="panel"><h2>What to study<span class="links"><button class="link" data-act="types-all">All</button>' +
      '<button class="link" data-act="types-none">None</button></span></h2><div class="sections">';
    SEC_KEYS.forEach(function (s) {
      var keys = TYPE_KEYS.filter(function (k) { return TYPES[k].sec === s; });
      if (s === "p" && !nPast) return;
      var n = keys.filter(function (k) { return on[k]; }).length;
      html += '<div class="sec sec-words"><div class="sec-head" data-act="toggle-sec" data-sec="' + s + '">' +
        '<input type="checkbox" ' + (n === keys.length ? "checked" : "") + ' ' + (n && n < keys.length ? 'data-indet="1"' : "") + ' tabindex="-1">' +
        '<span class="jp">' + SECS[s].jp + '</span><small>' + SECS[s].en + ' · ' + (s === "v" ? WORDS.length.toLocaleString() + ' words'
          : s === "g" ? GR.list.length + ' patterns' : TESTS.length + ' tests, July and December ' + TESTS[0].slice(0, 4) + '–' + TESTS[TESTS.length - 1].slice(0, 4)) + '</small></div>' +
        (s === "v" ? chipRow("Word type", "wpos", WPOS, prefs.wpos, posCount) + chipRow("Words starting with", "row", ROWS, prefs.rows, rowCount)
          : s === "g" ? chipRow("Function", "cat", CAT_KEYS.map(function (c) { return [c, CATS[c][0], CATS[c][1]]; }), prefs.cats, catCount)
          : '') +
        '<div class="types">' + keys.map(function (k) {
          return '<label class="check"><input type="checkbox" data-type="' + k + '" ' + (on[k] ? "checked" : "") + '>' +
            '<span class="t"><span class="jp">' + TYPES[k].no + ' ' + TYPES[k].jp + '</span><small>' + TYPES[k].en + ' · ' + (typeCount[k] || 0).toLocaleString() + '</small></span></label>';
        }).join("") + '</div></div>';
    });
    html += '</div></section>';

    html += '<section class="panel"><h2>Session</h2><div class="options">' +
      opt("Which cards", "only", [["all", "All"], ["new", "Unseen"], ["missed", "Missed"]]) +
      opt("Order", "order", [["shuffle", "Shuffle"], ["list", "List order"]]) +
      opt("Cards per session", "limit", [[20, "20"], [50, "50"], [100, "100"], [0, "All"]]) +
      opt("Answer choices", "shuffleChoices", [[1, "Shuffled"], [0, "As written"]]) + '</div></section>';

    var why = [];
    if (!deck.length) {
      if (!Object.keys(on).length) why.push("no question types are ticked");
      if (prefs.only !== "all") why.push("Which cards is set to " + (prefs.only === "new" ? "Unseen" : "Missed"));
      if (prefs.wpos || prefs.rows || prefs.cats) why.push("a word-type, row or function filter is on");
    }
    html += '<div class="startbar"><span class="note">' + (deck.length ? deck.length.toLocaleString() + " cards" +
      (prefs.limit && filteredPool().length > prefs.limit ? " (of " + filteredPool().length.toLocaleString() + ")" : "") +
      (prefs.order === "shuffle" ? " · shuffled" + (nPast && on.p10 ? ", keeping questions on the same passage together" : "") : "")
      : "<b>No cards match these filters</b>" + (why.length ? ": " + why.join("; ") + "." : ".")) + '</span>' +
      (deck.length ? '' : '<button class="secondary" data-act="reset-filters">Reset filters</button>') +
      '<button class="primary" data-act="start" ' + (deck.length ? "" : "disabled") + '>Start' + (deck.length ? ' ' + deck.length.toLocaleString() + ' cards' : '') + ' →</button></div>';

    html += '<div class="footer-links"><span>Progress is saved in this browser' + (LOCAL ? ' and backed up to <code>build/progress.json</code>' : '') + '.</span>' +
      '<a class="link" href="#words">Words</a><a class="link" href="#grammar">Grammar</a><a class="link" href="#map">Word map</a><a class="link" href="#gmap">Grammar map</a>' +
      '<button class="link" data-act="reset">Reset progress</button></div>' +
      '<p class="credit muted">Word list: Jonathan Waller’s JLPT N2 list (tanos.co.uk), CC BY.</p>';
    html += '</main>';
    app.innerHTML = html;
    Array.prototype.forEach.call(app.querySelectorAll('[data-indet="1"]'), function (el) { el.indeterminate = true; });
    window.scrollTo(0, 0);
  }

  // ------------------------------------------------------------------ CARD
  var current = null;
  function backLabel() {
    var to = (session && session.returnTo) || "";
    return /^#g?map/.test(to) ? "Back to map" : /^#words/.test(to) ? "Back to words" : /^#grammar/.test(to) ? "Back to grammar" : "Home";
  }
  function topbarStudy() {
    var n = session.deck.length, ok = 0, bad = 0;
    Object.keys(session.results).forEach(function (k) { if (session.results[k]) ok++; else bad++; });
    return '<header class="topbar">' + (session.returnTo
      ? '<button class="iconbtn" data-act="back" title="Back (Esc)">← ' + backLabel() + '</button>'
      : '<button class="iconbtn" data-act="home" title="Home (Esc)">← Home</button>') +
      '<div class="progress"><span class="count">' + Math.min(session.i + 1, n) + ' / ' + n + '</span>' +
      '<div class="bar"><i style="width:' + pct(Object.keys(session.picks).length, n) + '%"></i></div></div>' +
      '<div class="score"><span class="ok">✓ ' + ok + '</span><span class="bad">✗ ' + bad + '</span></div>' +
      '<div class="seg" title="Text size">' + [["s", "A−"], ["m", "A"], ["l", "A+"]].map(function (f) {
        return '<button data-look="size" data-val="' + f[0] + '" aria-pressed="' + (prefs.size === f[0]) + '">' + f[1] + '</button>';
      }).join("") + '</div></header>';
  }
  function showCard() {
    if (!session) return renderHome();
    if (session.i >= session.deck.length) return renderSummary();
    var qid = session.deck[session.i], x = BY_QID[qid], q = qOf(qid);
    if (!x || !q) { session.deck.splice(session.i, 1); saveSession(); return showCard(); }
    current = { qid: qid, x: x, q: q };
    var picked = session.picks[qid];
    var ty = TYPES[q.t] || { jp: q.t, en: "", no: "", instr: "" };
    var w = x.sec === "v" ? WORD[x.id] : x.sec === "g" ? PAT[x.id] : null;
    document.title = (w ? (w.w || w.p) + " · " : x.sec === "p" ? testName(q.test) + " · " : "") + ty.jp + " — N2 Study";
    var html = topbarStudy() + '<main class="study' + (q.passage ? ' wide' : '') + '">';
    if (q.passage) {
      var siblings = session.deck.filter(function (id) { return BY_QID[id] && BY_QID[id].cl === x.cl; }).length;
      html += '<section class="passage jp"><div class="ptitle"><span>Passage</span>' + (siblings > 1 ? '<span>' + siblings + ' questions use this text</span>' : '') +
        '</div>' + q.passage + '</section>';
    }
    html += '<article class="card">';
    html += '<div class="meta"><span class="chip accent"><span class="jp">' + SECS[x.sec].jp + '</span> · ' + SECS[x.sec].en + '</span>' +
      (x.sec === "p" ? '<span class="chip jp">' + testName(q.test) + '</span>' : '') +
      '<span class="chip"><span class="jp">' + ty.no + ' ' + ty.jp + '</span> · ' + ty.en + '</span>' +
      (x.sec === "v" && x.c ? '<span class="chip jp">' + WPOS_JP[x.c] + '</span>' : '') +
      (x.sec === "g" && CATS[x.cat] ? '<span class="chip jp">' + CATS[x.cat][0] + '</span>' : '') +
      (history[qid] && picked == null ? '<span class="chip tallychip' + (wrongCount(qid) ? ' wrongchip' : '') + '">' + wrongTally(qid) +
        ' · last ' + (history[qid].right ? "✓" : "✗") + '</span>' : '') + '</div>';
    html += '<div class="instr">' + (q.html ? q.instr : ty.instr) + '</div>';
    html += '<div class="stem' + (q.t === "yoho" ? ' yoho' : '') + '">' + stemHTML(q) + '</div>';
    current.order = orderFor(q, qid);
    html += '<ol class="choices" id="choices">' + choicesHTML(q, picked, current.order) + '</ol>';
    html += '<div id="after">' + (picked != null ? afterHTML(q, picked, current.order) : "") + '</div>';
    html += '<div class="navrow"><button class="secondary" data-act="prev" ' + (session.i === 0 ? "disabled" : "") + '>← Prev</button>' +
      '<button class="primary" data-act="next" id="nextBtn" ' + (picked == null ? 'style="visibility:hidden"' : '') + '>' +
      (session.i + 1 >= session.deck.length ? "Finish" : "Next →") + '</button>' +
      '<span class="hint"><kbd>1</kbd>–<kbd>4</kbd> answer · <kbd>Enter</kbd> next · <kbd>←</kbd> back</span></div>';
    html += '</article></main>';
    app.innerHTML = html;
    window.scrollTo(0, 0);
  }
  function stemHTML(q) {
    if (q.html) return q.stem;   // past papers: already a safe HTML subset (tools/extract_past.py)
    var s = fmtU(q.stem);
    if (q.t === "narabe") s = s.replace(/_★_/g, '<span class="slot star">★</span>').replace(/___/g, '<span class="slot"></span>');
    return s.replace(/（　　）/g, '<span class="blank">（　　）</span>');
  }
  // display order of a card's choices, fixed for the session so going back shows the same order
  function orderFor(q, qid) {
    if (!session.orders) session.orders = {};
    var o = session.orders[qid];
    if (o && o.length === q.choices.length) return o;
    o = q.choices.map(function (_, i) { return i + 1; });
    if (prefs.shuffleChoices) shuffle(o);
    session.orders[qid] = o;
    saveSession();
    return o;
  }
  function choicesHTML(q, picked, order) {
    var answered = picked != null;
    return order.map(function (n, i) {
      var cls = "choice", mark = "";
      if (answered) {
        if (n === q.answer) { cls += " correct"; mark = '✓<span class="ml"> ' + (n === picked ? "Your answer" : "Answer") + '</span>'; }
        else if (n === picked) { cls += " picked-wrong"; mark = '✗<span class="ml"> Your pick</span>'; }
        else cls += " dim";
      }
      var out = '<li><button class="' + cls + '" data-pick="' + n + '" ' + (answered ? "disabled" : "") + '>' +
        '<span class="num">' + (i + 1) + '</span><span class="txt jp">' + (q.html ? q.choices[n - 1] : fmtU(q.choices[n - 1])) + '</span>' +
        (mark ? '<span class="mark">' + mark + '</span>' : '') + '</button>';
      if (answered) {
        if (n === q.answer && q.why) out += '<div class="reason ok"><span class="tag">Why it’s right</span>' + expText(q.why) + '</div>';
        else if (q.wrong[n]) out += '<div class="reason ' + (n === picked ? "bad" : "other") + '"><span class="tag">Why not</span>' + expText(q.wrong[n]) + '</div>';
      }
      return out + '</li>';
    }).join("");
  }
  // explanations are plain text; **bold** marks the key word
  function expText(s) { return esc(s).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>"); }
  function afterHTML(q, picked, order) {
    var ok = picked === q.answer, shown = order.indexOf(q.answer) + 1;
    var html = '<div class="verdict ' + (ok ? "ok" : "bad") + '"><span class="big">' + (ok ? "✓" : "✗") + '</span>' +
      '<span>' + (ok ? "Correct" : "Not quite — the answer is " + shown) + '</span>' +
      (!ok ? '<span class="sub">See why under each choice.</span>' : '') +
      (current && history[current.qid] && history[current.qid].n > 1 ? '<span class="sub tally">' + wrongTally(current.qid) + ' so far</span>' : '') + '</div>';
    if (q.flag) html += '<div class="flag"><b>Possible answer-key issue.</b> ' + expText(q.flag) + '</div>';
    if (q.html && !q.why) html += '<div class="noexp">No written explanation for this question yet.</div>';
    if (q.ref) html += '<details class="ref"' + (q.t === "p8" ? " open" : "") + '><summary>' + (q.t === "p8" ? "The archive’s assembled sentence (★ piece underlined)" : "Archive note") +
      '</summary><div class="body">' + q.ref + '</div></details>';
    return html + aboutHTML(current.x);
  }
  // the word or pattern behind the question, with links to its page and its place on the map
  function aboutHTML(x) {
    if (x.sec === "p") return "";
    if (x.sec === "v") {
      var w = WORD[x.id];
      if (!w) return "";
      return '<div class="about"><div class="ab-head"><b class="jp">' + esc(w.w) + '</b>' + (w.r ? ' <span class="jp muted">' + esc(w.r) + '</span>' : '') +
        ' <span class="muted">' + esc(w.en) + '</span></div>' + (w.ja ? '<div class="ab-ja jp">' + esc(w.ja) + '</div>' : '') +
        '<div class="ab-links"><a href="#words=' + w.row + '&w=' + encodeURIComponent(w.id) + '">Word page</a><a href="#map=' + encodeURIComponent(w.id) + '">On the word map</a></div></div>';
    }
    var p = PAT[x.id];
    if (!p) return "";
    return '<div class="about"><div class="ab-head"><b class="jp">' + esc(p.p) + '</b> <span class="muted">' + esc(p.en) + '</span></div>' +
      (p.form ? '<div class="ab-ja jp"><span class="formlab">Form</span> ' + esc(p.form) + '</div>' : '') +
      '<div class="ab-links"><a href="#grammar=' + p.cat + '&g=' + p.id + '">Pattern page</a><a href="#gmap=' + p.id + '">On the grammar map</a></div></div>';
  }
  function pick(n) {
    if (!current) return;
    var q = current.q, qid = current.qid;
    if (session.picks[qid] != null || n < 1 || n > 4) return;
    var right = n === q.answer;
    session.picks[qid] = n;
    session.results[qid] = right;
    var h = history[qid] || { n: 0, c: 0 };
    h.n++; if (right) h.c++;
    h.right = right; h.last = n; h.t = Date.now();
    history[qid] = h;
    saveHistory(); saveSession();
    document.getElementById("choices").innerHTML = choicesHTML(q, n, current.order);
    document.getElementById("after").innerHTML = afterHTML(q, n, current.order);
    var oldTally = app.querySelector(".meta .tallychip");
    if (oldTally) oldTally.remove();
    var nb = document.getElementById("nextBtn");
    if (nb) { nb.style.visibility = "visible"; nb.focus({ preventScroll: true }); }
    var top = app.querySelector(".topbar");
    if (top) { var tmp = document.createElement("div"); tmp.innerHTML = topbarStudy(); top.replaceWith(tmp.firstChild); }
    var verdict = app.querySelector("#after .verdict");
    if (verdict && verdict.getBoundingClientRect().bottom > window.innerHeight) verdict.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }
  function go(delta) {
    if (!session) return;
    var ni = session.i + delta;
    if (ni < 0) return;
    session.i = Math.min(ni, session.deck.length);
    saveSession();
    showCard();
  }

  // ------------------------------------------------------------------ SUMMARY
  function renderSummary() {
    var ids = session.deck.filter(function (id) { return session.picks[id] != null; });
    var ok = ids.filter(function (id) { return session.results[id]; }).length;
    var byType = {};
    ids.forEach(function (id) {
      var x = BY_QID[id]; if (!x) return;
      var b = byType[x.t] = byType[x.t] || { n: 0, ok: 0 };
      b.n++; if (session.results[id]) b.ok++;
    });
    var missed = ids.filter(function (id) { return !session.results[id]; });
    var back = session.returnTo ? '<button class="iconbtn" data-act="back">← ' + backLabel() + '</button>' : '<button class="iconbtn" data-act="home">← Home</button>';
    var html = '<header class="topbar">' + back + '<div class="spacer"></div></header>';
    html += '<main class="summary"><div class="muted">Session complete</div>' +
      '<div class="big-score"><b>' + pct(ok, ids.length) + '%</b><span class="muted">' + ok + ' of ' + ids.length + ' correct</span></div>';
    html += '<div class="breakdown">' + TYPE_KEYS.filter(function (t) { return byType[t]; }).map(function (t) {
      var b = byType[t];
      return '<div class="stat"><b>' + pct(b.ok, b.n) + '%</b><span><span class="jp">' + (TYPES[t].sec === "p" ? "過去問 " : "") + TYPES[t].jp + '</span> · ' + b.ok + '/' + b.n + '</span></div>';
    }).join("") + '</div>';
    html += '<div class="sumbtns">' + (missed.length ? '<button class="primary" data-act="retry-missed">Retry the ' + missed.length + ' missed</button>' : '') +
      (session.returnTo ? '<button class="secondary" data-act="back">' + backLabel() + '</button>' : '<button class="secondary" data-act="home">Home</button>') + '</div>';
    if (missed.length) {
      html += '<h3 class="sumh">Missed this session</h3><ul class="missed">' + missed.map(function (id) {
        var x = BY_QID[id], q = qOf(id), w = x.sec === "v" ? WORD[x.id] : x.sec === "g" ? PAT[x.id] : null;
        return '<li><span class="muted"><span class="jp">' + TYPES[q.t].jp + '</span> · <span class="jp">' + esc(w ? (w.w || w.p) : testName(q.test)) + '</span></span>' +
          '<span class="q jp">' + esc(stripTags(q.stem)) + '  →  ' + esc(stripTags(q.choices[q.answer - 1])) + '</span></li>';
      }).join("") + '</ul>';
    }
    app.innerHTML = html + '</main>';
    window.scrollTo(0, 0);
  }

  // ------------------------------------------------------------------ WORDS (study list)
  var listView = null;   // {kind, ids} what the "Quiz these" button quizzes
  function wordCard(w) {
    var n = (QIDS_OF[w.id] || []).length, miss = wrongFor(w.id);
    return '<article class="wcard" id="' + w.id + '">' +
      '<div class="wc-top"><div class="wc-wordbox">' + (w.r ? '<div class="wc-read jp" data-hide="read">' + esc(w.r) + '</div>' : '') +
      '<div class="wc-word jp">' + esc(w.w) + '</div></div><div class="wc-tags">' +
      (w.c ? '<span class="wc-pos" style="--c:' + (POS_COLOR[w.c] || "#8d99ae") + '"><span class="jp">' + WPOS_JP[w.c] + '</span></span>' : '') +
      (miss ? '<span class="mp-miss">wrong ' + miss + '×</span>' : '') + '</div></div>' +
      '<div class="wc-mean" data-hide="mean"><div class="en">' + esc(w.en) + (w.note ? ' <span class="muted jp">(' + esc(w.note) + ')</span>' : '') + '</div>' +
      (w.ja ? '<div class="ja jp">' + esc(w.ja) + '</div>' : '') + '</div>' +
      (w.ex && w.ex.length ? '<ol class="wc-ex">' + w.ex.map(function (x) { return '<li>' + exHTML(x) + '</li>'; }).join("") + '</ol>' : '') +
      '<div class="wc-actions">' + (n ? '<button class="quizbtn" data-wquiz="' + w.id + '">Quiz <b>' + n + '</b></button>' : '') +
      '<a class="mp-link" href="#map=' + encodeURIComponent(w.id) + '">On the word map →</a></div></article>';
  }
  function listTools(placeholder, count) {
    return '<div class="listtools"><input type="search" id="listFilter" placeholder="' + placeholder + '" autocomplete="off">' +
      '<button class="tgl" data-act="hide-read" aria-pressed="' + !!prefs.hideRead + '">Hide readings</button>' +
      '<button class="tgl" data-act="hide-mean" aria-pressed="' + !!prefs.hideMean + '">Hide meanings</button>' +
      '<button class="primary" data-act="quiz-list" id="quizList">Quiz these · ' + count.toLocaleString() + '</button></div>';
  }
  function setQuizCount() {
    var b = document.getElementById("quizList");
    if (!b || !listView) return;
    var n = listView.kind === "w" ? wordQids(listView.ids).length : listView.ids.reduce(function (a, g) { return a + patQids(g).length; }, 0);
    b.textContent = "Quiz these · " + n.toLocaleString();
    b.disabled = !n;
  }
  function renderWords(row, focus) {
    leavePeek(); leaveMap();
    row = ROW_NAME[row] ? row : (focus && WORD[focus] ? WORD[focus].row : "a");
    document.title = "Words · " + ROW_NAME[row] + " — N2 Study";
    var list = WORDS.filter(function (w) { return w.row === row; });
    listView = { kind: "w", ids: list.map(function (w) { return w.id; }), row: row };
    var cnt = {};
    WORDS.forEach(function (w) { cnt[w.row] = (cnt[w.row] || 0) + 1; });
    var html = topbar("words") + '<main class="list' + (prefs.hideRead ? ' hide-read' : '') + (prefs.hideMean ? ' hide-mean' : '') + '" id="listMain">' +
      '<div class="listhead"><h1>Words <span class="muted">JLPT N2 vocabulary · ' + WORDS.length.toLocaleString() + '</span></h1>' +
      '<nav class="rowtabs">' + ROWS.map(function (r) {
        return '<a href="#words=' + r[0] + '"' + (r[0] === row ? ' aria-current="page"' : '') + '><span class="jp">' + r[1] + '</span><small>' + (cnt[r[0]] || 0) + '</small></a>';
      }).join("") + '</nav>' + listTools("Filter all words: kanji, reading or English", wordQids(listView.ids).length) + '</div>' +
      '<div class="wgrid" id="wlist">' + list.map(wordCard).join("") + '</div></main>';
    app.innerHTML = html;
    setQuizCount();
    focusCard(focus);
  }
  function focusCard(id) {
    if (!id) return window.scrollTo(0, 0);
    var el = document.getElementById(id);
    if (!el) return window.scrollTo(0, 0);
    el.classList.add("focus");
    el.scrollIntoView({ block: "center" });
  }
  function filterWords(qs) {
    var box = document.getElementById("wlist");
    if (!box || !listView) return;
    var s = qs.trim().toLowerCase();
    var list = !s ? WORDS.filter(function (w) { return w.row === listView.row; }) : WORDS.filter(function (w) {
      return w.w.toLowerCase().indexOf(s) >= 0 || (w.r && w.r.indexOf(s) >= 0) || w.en.toLowerCase().indexOf(s) >= 0 || (w.ja && w.ja.indexOf(s) >= 0);
    });
    listView.ids = list.map(function (w) { return w.id; });
    box.innerHTML = list.length ? list.slice(0, 300).map(wordCard).join("") + (list.length > 300 ? '<p class="muted">… and ' + (list.length - 300) + ' more. Type more to narrow it down.</p>' : '')
      : '<p class="muted">No word matches “' + esc(qs) + '”.</p>';
    setQuizCount();
  }

  // ------------------------------------------------------------------ GRAMMAR (pattern pages)
  function patCard(p) {
    var n = patQids(p.id).length, miss = wrongFor(p.id), cat = CATS[p.cat] || ["", "", "#8d99ae"];
    return '<article class="wcard gcard" id="' + p.id + '">' +
      '<div class="wc-top"><div class="wc-wordbox"><div class="wc-word jp">' + esc(p.p) + '</div>' +
      (p.alt && p.alt.length ? '<div class="wc-alt jp">also ' + p.alt.map(esc).join("、") + '</div>' : '') + '</div>' +
      '<div class="wc-tags"><span class="wc-pos" style="--c:' + cat[2] + '"><span class="jp">' + esc(cat[0]) + '</span></span>' +
      (REG_NAME[p.reg] ? '<span class="mp-reg"><span class="jp">' + REG_NAME[p.reg] + '</span></span>' : '') +
      (miss ? '<span class="mp-miss">wrong ' + miss + '×</span>' : '') + '</div></div>' +
      (p.form ? '<div class="mp-form"><span class="mp-formlab">Form</span><span class="jp">' + esc(p.form) + '</span></div>' : '') +
      '<div class="wc-mean" data-hide="mean"><div class="en"><b>' + esc(p.en) + '</b></div>' + (p.ja ? '<div class="ja jp">' + esc(p.ja) + '</div>' : '') + '</div>' +
      (p.use ? '<div class="g-use">' + esc(p.use) + '</div>' : '') +
      (p.ex && p.ex.length ? '<ol class="wc-ex">' + p.ex.map(function (x) { return '<li>' + exHTML(x) + '</li>'; }).join("") + '</ol>' : '') +
      (p.trap ? '<div class="mp-trap"><b>Test trap</b> ' + esc(p.trap) + '</div>' : '') +
      '<div class="wc-actions">' + (n ? '<button class="quizbtn" data-gquiz="' + p.id + '">Quiz <b>' + n + '</b></button>' : '') +
      '<a class="mp-link" href="#gmap=' + p.id + '">On the grammar map →</a>' +
      (p.wid && WORD[p.wid] ? '<a class="mp-link" href="#words=' + WORD[p.wid].row + '&w=' + p.wid + '">Word page →</a>' : '') + '</div></article>';
  }
  function renderGrammar(cat, focus) {
    leavePeek(); leaveMap();
    if (focus && PAT[focus]) cat = cat && CATS[cat] ? cat : PAT[focus].cat;
    cat = CATS[cat] ? cat : "";
    document.title = "Grammar" + (cat ? " · " + CATS[cat][0] : "") + " — N2 Study";
    var list = GR.list.filter(function (p) { return !cat || p.cat === cat; });
    listView = { kind: "g", ids: list.map(function (p) { return p.id; }), cat: cat };
    var cnt = {};
    GR.list.forEach(function (p) { cnt[p.cat] = (cnt[p.cat] || 0) + 1; });
    var html = topbar("grammar") + '<main class="list' + (prefs.hideMean ? ' hide-mean' : '') + '" id="listMain">' +
      '<div class="listhead"><h1>Grammar <span class="muted">JLPT N2 patterns · ' + GR.list.length + '</span></h1>' +
      '<nav class="rowtabs cattabs"><a href="#grammar"' + (!cat ? ' aria-current="page"' : '') + '>All<small>' + GR.list.length + '</small></a>' +
      CAT_KEYS.map(function (c) {
        return '<a href="#grammar=' + c + '"' + (c === cat ? ' aria-current="page"' : '') + ' title="' + esc(CATS[c][1]) + '"><i style="background:' + CATS[c][2] + '"></i><span class="jp">' + CATS[c][0] + '</span><small>' + (cnt[c] || 0) + '</small></a>';
      }).join("") + '</nav>' + listTools("Filter patterns: ものの, おかげ, or English", 0) + '</div>' +
      '<div class="wgrid ggrid" id="wlist">' + list.map(patCard).join("") + '</div></main>';
    app.innerHTML = html;
    var hr = app.querySelector('[data-act="hide-read"]');
    if (hr) hr.remove();
    setQuizCount();
    focusCard(focus);
  }
  function filterGrammar(qs) {
    var box = document.getElementById("wlist");
    if (!box || !listView) return;
    var s = qs.trim().toLowerCase().replace(/^[～〜]/, "");
    var list = GR.list.filter(function (p) {
      if (!s) return !listView.cat || p.cat === listView.cat;
      return [p.p].concat(p.alt || []).some(function (f) { return f.indexOf(s) >= 0; }) || p.en.toLowerCase().indexOf(s) >= 0 || (p.ja && p.ja.indexOf(s) >= 0);
    });
    listView.ids = list.map(function (p) { return p.id; });
    box.innerHTML = list.length ? list.map(patCard).join("") : '<p class="muted">No pattern matches “' + esc(qs) + '”.</p>';
    setQuizCount();
  }

  // ------------------------------------------------------------------ WORD MAP and GRAMMAR MAP
  // Every quizzed word placed by meaning and usage (tools/layout_map.py); click a
  // word for its meaning, an example and how it differs from its neighbours.
  // one view, two maps: words (tools/build_map.py) and grammar patterns (tools/build_grammar_map.py)
  var MAPS = {
    map: { kind: "word", hash: "map", global: "N2_MAP", src: "data/map.js", build: "tools/build_map.py", title: "Word map", one: "word", many: "words", pref: "mapMiss" },
    gmap: { kind: "grammar", hash: "gmap", global: "N2_GMAP", src: "data/grammar_map.js", build: "tools/build_grammar_map.py", title: "Grammar map", one: "pattern", many: "patterns", pref: "gmapMiss" }
  };
  var mapState = null, mapCleanup = null;
  function loadMap(cfg) {
    return new Promise(function (resolve, reject) {
      if (window[cfg.global]) return resolve(window[cfg.global]);
      var s = document.createElement("script");
      s.src = cfg.src;
      s.onload = function () { if (window[cfg.global]) resolve(window[cfg.global]); else reject(new Error("The " + cfg.title.toLowerCase() + " data is empty.")); };
      s.onerror = function () { s.remove(); reject(new Error("Could not load " + cfg.src + ". Build it with " + cfg.build + ".")); };
      document.head.appendChild(s);
    });
  }
  function leaveMap() {
    if (mapCleanup) { mapCleanup(); mapCleanup = null; }
    mapState = null;
  }
  // wrong answers per map point: a word's questions, or a pattern's questions plus its word's (affix patterns)
  function mapWrongCounts(M, cfg) {
    var n = {}, last = {}, qs = {};
    function add(id, qid) {
      var c = wrongCount(qid);
      if (!c) return;
      n[id] = (n[id] || 0) + c;
      (qs[id] = qs[id] || []).push(qid);
      if (history[qid] && history[qid].right === false) last[id] = 1;
    }
    var G = cfg && cfg.kind === "grammar", wi = M.cols.indexOf("wid"), qi = M.cols.indexOf("q");
    var past = pastByWord(M);
    M.words.forEach(function (r) {
      var ids = G ? patQids(r[0]).concat(qi >= 0 ? r[qi] || [] : [], wi >= 0 && r[wi] ? wordQids([r[wi]]) : [])
        : wordQids([r[0]]).concat(past[r[0]] || []);
      ids.forEach(function (q) { add(r[0], q); });
    });
    return { n: n, last: last, qs: qs };
  }
  // past-paper vocabulary questions that test each map word (tools/build_map.py: M.past = {qid: row})
  function pastByWord(M) {
    var out = {};
    Object.keys(M.past || {}).forEach(function (qid) {
      var r = M.words[M.past[qid]];
      if (r && BY_QID[qid]) (out[r[0]] = out[r[0]] || []).push(qid);
    });
    return out;
  }
  var MISS_MODES = [["any", "Any mistake"], ["last", "Wrong last time"], ["2", "Wrong 2+ times"], ["3", "Wrong 3+ times"]];
  function mapTopbar(cfg) {
    return '<header class="topbar"><a class="iconbtn" href="#" data-act="home">← Home</a>' +
      '<a class="brand" href="#" data-act="home"><span class="logo">N2</span></a>' +
      '<nav class="mapswitch" aria-label="Which map">' + ["map", "gmap"].map(function (h) {
        var c = MAPS[h];
        return '<a href="#' + h + '"' + (c === cfg ? ' aria-current="page"' : '') + '><span class="lg">' + c.title + '</span><span class="sm">' +
          (c.kind === "word" ? "Words" : "Grammar") + '</span></a>';
      }).join("") + '</nav><div class="spacer"></div>' +
      '<a class="iconbtn" href="#words"><span class="lg">Words</span><span class="sm">Words</span></a>' +
      '<a class="iconbtn" href="#grammar"><span class="lg">Grammar</span><span class="sm">Gram.</span></a></header>';
  }
  function renderMap(focusId, cfg) {
    cfg = cfg || MAPS.map;
    leaveMap();
    document.title = cfg.title + " — N2 Study";
    app.innerHTML = mapTopbar(cfg) + '<div class="loading">Loading the ' + cfg.title.toLowerCase() + '…</div>';
    loadMap(cfg).then(function (M) {
      if (location.hash.replace(/^#/, "").split("=")[0] !== cfg.hash) return;
      buildMapView(M, focusId, cfg);
    }).catch(function (err) {
      app.innerHTML = mapTopbar(cfg) + '<div class="loading">' + esc(err.message) + '</div>';
    });
  }
  function buildMapView(M, focusId, cfg) {
    cfg = cfg || MAPS.map;
    var G = cfg.kind === "grammar";
    var W = M.words.map(function (r, i) {
      var o = { i: i };
      M.cols.forEach(function (c, k) { o[c] = r[k]; });
      o.rel = o.rel || [];
      return o;
    });
    // colours and legend: word types on the word map, function categories on the grammar map
    var COL = POS_COLOR, NAME = POS_NAME;
    if (G) {
      COL = {}; NAME = {};
      Object.keys(M.cats).forEach(function (c) { COL[c] = M.cats[c][2]; NAME[c] = M.cats[c][1]; });
    }
    function colOf(c) { return COL[c] || "#8d99ae"; }
    var byId = {};
    W.forEach(function (o) { byId[o.id] = o; });
    var mw = mapWrongCounts(M, cfg);
    var st = mapState = { cfg: cfg, M: M, W: W, byId: byId, wrong: mw.n, lastWrong: mw.last, wrongQs: mw.qs, past: pastByWord(M), sel: -1, hover: -1, hide: {},
      keep: {}, matches: null, s: 1, s0: 1, tx: 0, ty: 0, cw: 0, ch: 0, dpr: 1, raf: 0 };
    // "Only my mistakes": "" (off), or which mistakes to show (MISS_MODES); remembered between visits
    function missOk(o, mode) {
      var n = st.wrong[o.id] || 0;
      if (!n) return false;
      return mode === "last" ? !!st.lastWrong[o.id] : mode === "2" ? n >= 2 : mode === "3" ? n >= 3 : true;
    }
    var missN = {};
    MISS_MODES.forEach(function (m) { missN[m[0]] = W.filter(function (o) { return missOk(o, m[0]); }).length; });
    var nMiss = missN.any;
    st.missMode = missN[prefs[cfg.pref + "Mode"]] ? prefs[cfg.pref + "Mode"] : "any";
    st.miss = nMiss && prefs[cfg.pref] ? st.missMode : "";
    var emptyPanel = '<div class="mp-empty">' + (G ? '<b>Click any pattern</b> to see its form, meaning, example sentences, the usual test trap, and how it differs from the patterns around it. Colours show what each pattern does.'
      : '<b>Click any word</b> to see its meaning, an example sentence, and how it differs from the words around it.') +
      (Object.keys(M.notes).length ? '' : '<br><br><span class="muted">Contrast notes are still being written; for now nearby words are shown side by side.</span>') +
      (nMiss ? '<br><br><span class="muted">Turn on <b>Only my mistakes</b> to see just the ' + nMiss + ' ' + cfg.many + ' you have answered wrong.</span>' : '') + '</div>';
    var html = mapTopbar(cfg) + '<div class="mapwrap' + (G ? ' gmap' : '') + '">' +
      '<div class="mapbar">' +
      '<div class="mapsearch"><input type="search" id="mapSearch" placeholder="' + (G ? 'Find a pattern: ものの, が早いか, or English…' : 'Find a word: kanji, reading or English…') + '" autocomplete="off">' +
      '<ol class="mapsugg" id="mapSugg"></ol></div>' +
      '<div class="maplegend">' + Object.keys(COL).map(function (c) {
        return '<button class="lg-chip" data-mpos="' + c + '" aria-pressed="true"' + (G ? ' title="' + esc(M.cats[c][0]) + '"' : '') + '><i style="background:' + COL[c] + '"></i><span class="jp">' + NAME[c] + '</span></button>';
      }).join("") + '</div>' +
      '<div class="mapbtns"><button class="mchip" data-mact="mistakes" aria-pressed="' + !!st.miss + '" ' +
      (nMiss ? '' : 'disabled title="' + (G ? 'Patterns whose questions you answer wrong show up here' : 'Words you answer wrong in a quiz show up here') + '"') + '>Only my mistakes <b>' + nMiss + '</b></button>' +
      '<button class="mchip" data-mact="fit">Reset view</button></div>' +
      '<div class="mapmiss" id="mapMiss"' + (st.miss ? '' : ' hidden') + '>' + MISS_MODES.map(function (m) {
        return missN[m[0]] ? '<button class="lg-chip mm-chip" data-mmode="' + m[0] + '" aria-pressed="' + (st.missMode === m[0]) + '">' + m[1] + ' <b>' + missN[m[0]] + '</b></button>' : '';
      }).join("") + '</div>' +
      '</div>' +
      '<div class="mapstage" id="mapStage"><canvas id="mapCanvas"></canvas><div class="maptip" id="mapTip"></div>' +
      '<div class="maphint" id="mapHint"></div>' +
      '<div class="mapsplit" id="mapSplit" role="separator" aria-orientation="vertical" aria-label="Resize the panel" title="Drag to resize · double-click to reset" tabindex="0"></div></div>' +
      '<aside class="mappanel" id="mapPanel">' + emptyPanel + '</aside>' +
      '</div>';
    app.innerHTML = html;
    var stage = document.getElementById("mapStage"), canvas = document.getElementById("mapCanvas"), ctx = canvas.getContext("2d");
    var tip = document.getElementById("mapTip");

    // panel width: drag its left edge (remembered for both maps), double-click the edge to reset
    var wrapEl = app.querySelector(".mapwrap"), split = document.getElementById("mapSplit");
    function setPanelW(w) {
      if (w) wrapEl.style.setProperty("--mpw", "min(" + Math.round(w) + "px, calc(100vw - 320px))");
      else wrapEl.style.removeProperty("--mpw");
    }
    function clampW(w) { return Math.max(320, Math.min(w, window.innerWidth - 320)); }
    setPanelW(prefs.mapPanelW);
    split.addEventListener("pointerdown", function (e) {
      e.preventDefault();
      try { split.setPointerCapture(e.pointerId); } catch (err) { /* synthetic events have no real pointer */ }
      split.classList.add("drag"); wrapEl.classList.add("resizing");
      var right = wrapEl.getBoundingClientRect().right, w = 0;
      function move(ev) { w = clampW(right - ev.clientX); setPanelW(w); }
      function up() {
        split.removeEventListener("pointermove", move); split.removeEventListener("pointerup", up); split.removeEventListener("pointercancel", up);
        split.classList.remove("drag"); wrapEl.classList.remove("resizing");
        if (w) { prefs.mapPanelW = Math.round(w); savePrefs(); }
      }
      split.addEventListener("pointermove", move); split.addEventListener("pointerup", up); split.addEventListener("pointercancel", up);
    });
    split.addEventListener("dblclick", function () { delete prefs.mapPanelW; savePrefs(); setPanelW(0); });
    split.addEventListener("keydown", function (e) {
      if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
      e.preventDefault();
      var w = clampW(document.getElementById("mapPanel").getBoundingClientRect().width + (e.key === "ArrowLeft" ? 40 : -40));
      prefs.mapPanelW = Math.round(w); savePrefs(); setPanelW(w);
    });

    function resize() {
      var r = stage.getBoundingClientRect();
      var first = !st.cw;
      st.dpr = window.devicePixelRatio || 1;
      canvas.width = Math.round(r.width * st.dpr); canvas.height = Math.round(r.height * st.dpr);
      canvas.style.width = r.width + "px"; canvas.style.height = r.height + "px";
      var ow = st.cw, oh = st.ch;
      st.cw = r.width; st.ch = r.height;
      st.s0 = Math.min(st.cw, st.ch) * 0.92;
      if (first) fit(); else { st.tx += (st.cw - ow) / 2; st.ty += (st.ch - oh) / 2; }
      draw();
    }
    function fit() { st.s = st.s0; st.tx = (st.cw - st.s) / 2; st.ty = (st.ch - st.s) / 2; }
    function sx(o) { return o.x * st.s + st.tx; }
    function sy(o) { return o.y * st.s + st.ty; }
    function inFilter(o) { return !st.miss || missOk(o, st.miss); }
    function visible(o) { return !st.hide[o.c] && (inFilter(o) || st.keep[o.i]); }
    function setHint() {
      var h = document.getElementById("mapHint");
      if (!h) return;
      h.textContent = st.miss ? "Showing the " + W.filter(function (o) { return inFilter(o) && !st.hide[o.c]; }).length + " " + cfg.many + " you got wrong (" +
        MISS_MODES.filter(function (m) { return m[0] === st.miss; })[0][1].toLowerCase() + ") · bigger = wrong more often · click a " + cfg.one
        : W.length.toLocaleString() + " " + cfg.many + " placed by meaning and use · drag to move · scroll or pinch to zoom · click a " + cfg.one;
    }
    function draw() {
      // background tabs pause animation frames: paint at once there, or a resize leaves the canvas blank
      if (document.hidden) { st.raf = 0; return paint(); }
      if (st.raf) return;
      st.raf = requestAnimationFrame(function () { st.raf = 0; paint(); });
    }
    function paint() {
      var z = st.s / st.s0, dark = matchMedia("(prefers-color-scheme: dark)").matches && document.documentElement.dataset.theme !== "light" || document.documentElement.dataset.theme === "dark";
      ctx.setTransform(st.dpr, 0, 0, st.dpr, 0, 0);
      ctx.clearRect(0, 0, st.cw, st.ch);
      var ink = dark ? "#e9e7e2" : "#1c1c22", muted = dark ? "rgba(233,231,226,.45)" : "rgba(28,28,34,.42)";
      // region names when zoomed out
      if (z < 2.2) {
        ctx.font = "600 12px system-ui, sans-serif"; ctx.textAlign = "center"; ctx.fillStyle = muted;
        st.M.regions.forEach(function (g) { if (g.label) ctx.fillText(g.label, g.x * st.s + st.tx, g.y * st.s + st.ty); });
      }
      var sel = st.sel >= 0 ? st.W[st.sel] : null;
      var nb = sel ? sel.nb : [];
      var relIn = sel ? sel.rel.filter(function (e) { return e[0] >= 0; }).map(function (e) { return e[0]; }) : [];
      if (sel) {   // solid lines to neighbours, dashed to other close-meaning words
        ctx.strokeStyle = dark ? "rgba(143,162,255,.7)" : "rgba(53,80,200,.55)"; ctx.lineWidth = 1.4;
        nb.forEach(function (j) { var o = st.W[j]; ctx.beginPath(); ctx.moveTo(sx(sel), sy(sel)); ctx.lineTo(sx(o), sy(o)); ctx.stroke(); });
        ctx.setLineDash([4, 4]); ctx.strokeStyle = dark ? "rgba(143,162,255,.45)" : "rgba(53,80,200,.35)";
        relIn.forEach(function (j) { var o = st.W[j]; ctx.beginPath(); ctx.moveTo(sx(sel), sy(sel)); ctx.lineTo(sx(o), sy(o)); ctx.stroke(); });
        ctx.setLineDash([]);
      }
      var r = Math.min(6, 1.8 + z * 0.45);
      st.W.forEach(function (o) {
        var x = sx(o), y = sy(o);
        if (x < -10 || y < -10 || x > st.cw + 10 || y > st.ch + 10) return;
        var miss = st.wrong[o.id] || 0;
        var col = colOf(o.c), rr = r, alpha = 0.85;
        if (st.hide[o.c]) alpha = 0.06;
        else if (st.miss) {
          if (inFilter(o)) { rr = r + Math.min(5, miss) * 0.8; alpha = 0.92; }
          else alpha = st.keep[o.i] ? 0.7 : 0.05;
        }
        if (st.matches && !st.matches[o.i]) alpha = Math.min(alpha, 0.15);
        ctx.globalAlpha = alpha; ctx.fillStyle = col;
        ctx.beginPath(); ctx.arc(x, y, rr, 0, 6.2832); ctx.fill();
      });
      ctx.globalAlpha = 1;
      // labels: always for the selection, its neighbours, search matches and hover; for everything when zoomed in
      var cell = {}, CW = 64, CH = 18;
      function claim(x, y, w) {
        var x0 = Math.floor((x - w / 2) / CW), x1 = Math.floor((x + w / 2) / CW), yy = Math.floor(y / CH);
        for (var a = x0; a <= x1; a++) if (cell[a + ":" + yy]) return false;
        for (var b = x0; b <= x1; b++) cell[b + ":" + yy] = 1;
        return true;
      }
      function label(o, strong, force) {
        var x = sx(o), y = sy(o) - r - 4;
        if (x < -40 || y < -10 || x > st.cw + 40 || y > st.ch + 10) return;
        ctx.font = (strong ? "700 14px " : "12px ") + '"Hiragino Sans", "Noto Sans JP", system-ui, sans-serif';
        var w = ctx.measureText(o.w).width;
        if (!force && !claim(x, y, w + 6)) return;
        if (force) claim(x, y, w + 6);
        ctx.textAlign = "center"; ctx.lineWidth = 3; ctx.strokeStyle = dark ? "rgba(17,19,23,.85)" : "rgba(255,255,255,.9)";
        ctx.strokeText(o.w, x, y); ctx.fillStyle = strong ? (dark ? "#8fa2ff" : "#3550c8") : ink; ctx.fillText(o.w, x, y);
      }
      if (sel) { label(sel, true, true); nb.forEach(function (j) { label(st.W[j], false, true); }); relIn.forEach(function (j) { label(st.W[j], false, false); }); }
      if (st.hover >= 0 && st.hover !== st.sel) label(st.W[st.hover], true, true);
      if (st.matches) st.W.forEach(function (o) { if (st.matches[o.i]) label(o, false, false); });
      if (st.miss) missList().forEach(function (o) { label(o, false, false); });   // most-missed words get a label first
      if (z >= 2.4) st.W.forEach(function (o) { if (visible(o)) label(o, false, false); });
    }
    function nearest(px, py, maxd) {
      var best = -1, bd = maxd * maxd;
      st.W.forEach(function (o) {
        if (!visible(o)) return;
        var dx = sx(o) - px, dy = sy(o) - py, d = dx * dx + dy * dy;
        if (d < bd) { bd = d; best = o.i; }
      });
      return best;
    }
    function zoomAt(px, py, f) {
      var ns = Math.max(st.s0 * 0.6, Math.min(st.s0 * 40, st.s * f));
      var wx = (px - st.tx) / st.s, wy = (py - st.ty) / st.s;
      st.s = ns; st.tx = px - wx * ns; st.ty = py - wy * ns; draw();
    }
    function centerOn(o, minZoom) {
      var target = Math.max(st.s, st.s0 * (minZoom || 4));
      var start = { s: st.s, tx: st.tx, ty: st.ty }, t0 = performance.now();
      var end = { s: target, tx: st.cw / 2 - o.x * target, ty: st.ch / 2 - o.y * target };
      if (document.hidden) { st.s = end.s; st.tx = end.tx; st.ty = end.ty; return paint(); }
      (function step(now) {
        var k = Math.min(1, (now - t0) / 380), e = 1 - Math.pow(1 - k, 3);
        st.s = start.s + (end.s - start.s) * e; st.tx = start.tx + (end.tx - start.tx) * e; st.ty = start.ty + (end.ty - start.ty) * e;
        paint();
        if (k < 1 && mapState === st) requestAnimationFrame(step);
      })(t0);
    }
    function keepAround(o) {
      st.keep = {};
      if (!o) return;
      st.keep[o.i] = 1;
      o.nb.forEach(function (j) { st.keep[j] = 1; });
      o.rel.forEach(function (e) { if (e[0] >= 0) st.keep[e[0]] = 1; });
    }
    function missList() {
      return st.W.filter(function (o) { return inFilter(o) && !st.hide[o.c]; })
        .sort(function (a, b) { return (st.wrong[b.id] || 0) - (st.wrong[a.id] || 0) || a.y - b.y; });
    }
    function missQids(list) {
      var out = [];
      list.forEach(function (o) {
        (st.wrongQs[o.id] || []).forEach(function (q) {
          if (st.miss !== "last" || (history[q] && history[q].right === false)) out.push(q);
        });
      });
      return out;
    }
    function renderMissList() {
      var panel = document.getElementById("mapPanel");
      if (!panel) return;
      var list = missList(), qids = missQids(list);
      var mode = MISS_MODES.filter(function (m) { return m[0] === st.miss; })[0][1];
      panel.innerHTML = '<div class="mp-misshead"><div class="mp-word">' + list.length + ' <span>' + cfg.many + ' you got wrong</span></div>' +
        '<div class="mp-en">' + esc(mode) + (Object.keys(st.hide).some(function (c) { return st.hide[c]; }) ? ', ' + (G ? 'categories' : 'word types') + ' you hid are left out' : '') +
        '. Most-missed first.</div></div>' +
        (qids.length ? '<div class="mp-actions"><button class="primary" data-mact="missquiz">Review the ' + qids.length + ' question' + (qids.length === 1 ? '' : 's') + ' you missed</button></div>' : '') +
        '<ol class="mp-nbs mp-misslist">' + list.map(function (o) {
          return '<li data-msel="' + o.i + '"><div class="mp-nbhead"><i style="background:' + colOf(o.c) + '"></i>' +
            '<b class="jp">' + esc(o.w) + '</b>' + (!G && o.r && o.r !== o.w ? ' <span class="jp muted">' + esc(o.r) + '</span>' : '') +
            ' <span class="mp-miss">wrong ' + st.wrong[o.id] + '×</span></div>' +
            '<div class="mp-note side">' + esc((o.en || o.ja || "").slice(0, 80)) + '</div></li>';
        }).join("") + '</ol>';
      panel.scrollTop = 0;
      panel.classList.add("open");
    }
    function showEmpty() {
      var panel = document.getElementById("mapPanel");
      if (!panel) return;
      if (st.miss) return renderMissList();
      panel.innerHTML = emptyPanel;
      panel.classList.remove("open");
    }
    function deselect() {
      st.sel = -1; keepAround(null);
      window.history.replaceState(null, "", "#" + cfg.hash);
      showEmpty(); draw();
    }
    st.selectId = function (id) { var o = byId[id]; if (o && st.sel !== o.i) select(o.i, true); };
    function select(i, center) {
      st.sel = i;
      var o = st.W[i];
      keepAround(o);
      window.history.replaceState(null, "", "#" + cfg.hash + "=" + encodeURIComponent(o.id));
      renderPanel(o);
      if (center) centerOn(o, 4); else draw();
    }
    function exampleHTML(ex) {
      if (!ex) return "";
      var t = ex[0], a = ex[1], b = ex[2];
      return '<div class="mp-ex"><div class="jp">' + esc(t.slice(0, a)) + '<mark>' + esc(t.slice(a, b)) + '</mark>' + esc(t.slice(b)) + '</div>' +
        (ex[3] ? '<div class="mp-exen">' + esc(ex[3]) + '</div>' : '') + '</div>';
    }
    function quizQids(o) {
      if (!G) return wordQids([o.id]).concat(st.past[o.id] || []);
      return patQids(o.id).concat((o.q || []).filter(function (q) { return BY_QID[q]; }), o.wid ? wordQids([o.wid]) : []);
    }
    function nbItem(n, note, fallback) {
      return '<li data-msel="' + n.i + '"><div class="mp-nbhead"><i style="background:' + colOf(n.c) + '"></i>' +
        '<b class="jp">' + esc(n.w) + '</b>' + (!G && n.r && n.r !== n.w ? ' <span class="jp muted">' + esc(n.r) + '</span>' : '') +
        (st.wrong[n.id] ? ' <span class="mp-miss">wrong ' + st.wrong[n.id] + '×</span>' : '') + '</div>' +
        (note ? '<div class="mp-note">' + esc(note) + '</div>'
          : '<div class="mp-note side"><span class="jp">' + esc(n.ja && n.ja !== n.en ? n.ja : "") + '</span>' + (n.en ? ' <span>' + esc(n.en) + '</span>' : '') + '</div>') +
        '</li>';
    }
    function listsHTML(o) {
      var html = '<h4 class="mp-h">How it differs from nearby ' + cfg.many + '</h4><ol class="mp-nbs">' + o.nb.map(function (j) {
        return nbItem(st.W[j], st.M.notes[Math.min(o.i, j) + "-" + Math.max(o.i, j)]);
      }).join("") + '</ol>';
      if (o.rel.length) {
        html += '<h4 class="mp-h">Also close in meaning</h4><ol class="mp-nbs mp-rel">' + o.rel.map(function (e) {
          if (e[0] >= 0) return nbItem(st.W[e[0]], e[3]);
          return '<li class="off"><div class="mp-nbhead"><b class="jp">' + esc(e[1]) + '</b>' + (e[2] ? ' <span class="jp muted">' + esc(e[2]) + '</span>' : '') +
            ' <span class="mp-off">not on the map</span></div><div class="mp-note">' + esc(e[3]) + '</div></li>';
        }).join("") + '</ol>';
      }
      return html;
    }
    function renderGrammarPanel(o, panel) {
      var miss = st.wrong[o.id] || 0, nq = quizQids(o).length, np = (o.q || []).length;
      var cat = M.cats[o.c] || ["", "", ""];
      var html = (st.miss ? '<button class="mp-back" data-mact="misslist">← All ' + missList().length + ' patterns you got wrong</button>' : '') +
        '<div class="mp-head"><div class="mp-word jp">' + esc(o.w) + '</div>' +
        (o.alt && o.alt.length ? '<div class="mp-alt jp">also ' + o.alt.map(esc).join("、") + '</div>' : '') +
        '<div class="mp-tags"><span class="mp-pos" style="--c:' + colOf(o.c) + '"><span class="jp">' + esc(cat[0]) + '</span> · ' + esc(cat[1]) + '</span>' +
        (REG_NAME[o.reg] ? '<span class="mp-reg"><span class="jp">' + REG_NAME[o.reg] + '</span></span>' : '') +
        (miss ? '<span class="mp-miss">wrong ' + miss + '×</span>' : '') + '</div></div>' +
        (o.r ? '<div class="mp-form"><span class="mp-formlab">Form</span><span class="jp">' + esc(o.r) + '</span></div>' : '') +
        '<div class="mp-mean">' + esc(o.en) + '</div>' + (o.ja ? '<div class="mp-en jp">' + esc(o.ja) + '</div>' : '') +
        (o.exs || []).map(exampleHTML).join("") +
        (o.trap ? '<div class="mp-trap"><b>Test trap</b> ' + esc(o.trap) + '</div>' : '') +
        '<div class="mp-actions">' + (nq ? '<button class="primary" data-mact="quiz">Quiz this pattern · ' + nq + '</button>' : '') +
        (np ? '<span class="muted mp-pastnote">incl. ' + np + ' past-paper</span>' : '') +
        '<a class="mp-link" href="#grammar=' + o.c + '&g=' + encodeURIComponent(o.id) + '">Pattern page →</a>' +
        (o.wm ? '<a class="mp-link" href="#map=' + encodeURIComponent(o.wid) + '">On the word map →</a>' : '') + '</div>' +
        listsHTML(o);
      panel.innerHTML = html;
      panel.scrollTop = 0;
      panel.classList.add("open");
    }
    function renderPanel(o) {
      var panel = document.getElementById("mapPanel");
      if (!panel) return;
      if (G) return renderGrammarPanel(o, panel);
      var nq = quizQids(o).length, npast = (st.past[o.id] || []).length, miss = st.wrong[o.id] || 0;
      var sheetLink = '<a class="mp-link" href="#words=' + (WORD[o.id] ? WORD[o.id].row : "a") + '&w=' + encodeURIComponent(o.id) + '">Word page →</a>';
      var html = (st.miss ? '<button class="mp-back" data-mact="misslist">← All ' + missList().length + ' words you got wrong</button>' : '') +
        '<div class="mp-head">' + (o.r && o.r !== o.w ? '<div class="mp-read jp">' + esc(o.r) + '</div>' : '') +
        '<div class="mp-word jp">' + esc(o.w) + '</div>' +
        '<div class="mp-tags"><span class="mp-pos" style="--c:' + colOf(o.c) + '"><span class="jp">' + (NAME[o.c] || "") + '</span></span>' +
        (miss ? '<span class="mp-miss">wrong ' + miss + '×</span>' : '') + '</div></div>';
      if (o.ja && o.ja !== o.en) html += '<div class="mp-mean jp">' + esc(o.ja) + '</div>';
      if (o.en) html += '<div class="mp-en">' + esc(o.en) + '</div>';
      html += exampleHTML(o.ex);
      html += '<div class="mp-actions">' + (nq ? '<button class="primary" data-mact="quiz">Quiz this word · ' + nq + '</button>' : '') + sheetLink + '</div>' +
        (npast ? '<div class="mp-pastnote muted">Includes ' + npast + ' past-paper question' + (npast > 1 ? 's' : '') + ' that test' + (npast > 1 ? '' : 's') + ' this word.</div>' : '');
      html += listsHTML(o);
      panel.innerHTML = html;
      panel.scrollTop = 0;
      panel.classList.add("open");
    }
    // ---- interaction
    var pointers = {}, drag = null, pinch = null, moved = 0;
    canvas.addEventListener("pointerdown", function (e) {
      canvas.setPointerCapture(e.pointerId);
      pointers[e.pointerId] = { x: e.offsetX, y: e.offsetY };
      var ids = Object.keys(pointers);
      if (ids.length === 1) { drag = { x: e.offsetX, y: e.offsetY, tx: st.tx, ty: st.ty }; moved = 0; }
      if (ids.length === 2) {
        var a = pointers[ids[0]], b = pointers[ids[1]];
        pinch = { d: Math.hypot(a.x - b.x, a.y - b.y), s: st.s }; drag = null;
      }
    });
    canvas.addEventListener("pointermove", function (e) {
      if (pointers[e.pointerId]) pointers[e.pointerId] = { x: e.offsetX, y: e.offsetY };
      var ids = Object.keys(pointers);
      if (pinch && ids.length === 2) {
        var a = pointers[ids[0]], b = pointers[ids[1]], d = Math.hypot(a.x - b.x, a.y - b.y);
        zoomAt((a.x + b.x) / 2, (a.y + b.y) / 2, (pinch.s * d / pinch.d) / st.s); moved = 99; return;
      }
      if (drag) {
        var dx = e.offsetX - drag.x, dy = e.offsetY - drag.y;
        moved = Math.max(moved, Math.abs(dx) + Math.abs(dy));
        st.tx = drag.tx + dx; st.ty = drag.ty + dy; draw(); return;
      }
      if (e.pointerType === "mouse") {
        var h = nearest(e.offsetX, e.offsetY, 10);
        if (h !== st.hover) {
          st.hover = h; draw();
          canvas.style.cursor = h >= 0 ? "pointer" : "grab";
          if (h >= 0) {
            var o = st.W[h];
            tip.innerHTML = '<b class="jp">' + esc(o.w) + '</b>' + (o.r && o.r !== o.w ? ' <span class="jp">' + esc(o.r) + '</span>' : '') +
              '<div>' + esc((o.en || o.ja || "").slice(0, 70)) + '</div>';
            tip.style.left = Math.min(e.offsetX + 14, st.cw - 220) + "px"; tip.style.top = (e.offsetY + 14) + "px"; tip.style.display = "block";
          } else tip.style.display = "none";
        }
      }
    });
    function up(e) {
      delete pointers[e.pointerId];
      if (Object.keys(pointers).length < 2) pinch = null;
      if (drag && moved < 5) {
        var h = nearest(e.offsetX, e.offsetY, e.pointerType === "mouse" ? 10 : 18);
        if (h >= 0) select(h, false);
      }
      if (!Object.keys(pointers).length) drag = null;
    }
    canvas.addEventListener("pointerup", up);
    canvas.addEventListener("pointercancel", up);
    canvas.addEventListener("pointerleave", function () { if (st.hover >= 0) { st.hover = -1; tip.style.display = "none"; draw(); } });
    canvas.addEventListener("wheel", function (e) { e.preventDefault(); zoomAt(e.offsetX, e.offsetY, Math.exp(-e.deltaY * 0.0018)); }, { passive: false });
    var wrap = app.querySelector(".mapwrap");
    wrap.addEventListener("click", function (e) {
      var li = e.target.closest("[data-msel]");
      if (li) return select(+li.dataset.msel, true);
      var chip = e.target.closest("[data-mpos]");
      if (chip) {
        var c = chip.dataset.mpos; st.hide[c] = !st.hide[c];
        chip.setAttribute("aria-pressed", !st.hide[c]);
        if (st.miss && st.sel < 0) renderMissList();
        setHint(); return draw();
      }
      var mm = e.target.closest("[data-mmode]");
      if (mm) {
        st.miss = st.missMode = prefs[cfg.pref + "Mode"] = mm.dataset.mmode; savePrefs();
        wrap.querySelectorAll("[data-mmode]").forEach(function (x) { x.setAttribute("aria-pressed", x === mm); });
        if (st.sel < 0) renderMissList(); else renderPanel(st.W[st.sel]);
        setHint(); return draw();
      }
      var b = e.target.closest("[data-mact]");
      if (!b) return;
      if (b.dataset.mact === "fit") { fit(); return draw(); }
      if (b.dataset.mact === "mistakes") {
        st.miss = st.miss ? "" : st.missMode;
        prefs[cfg.pref] = st.miss ? 1 : 0; savePrefs();
        b.setAttribute("aria-pressed", !!st.miss);
        document.getElementById("mapMiss").hidden = !st.miss;
        if (st.sel < 0) showEmpty(); else renderPanel(st.W[st.sel]);
        setHint(); return draw();
      }
      if (b.dataset.mact === "misslist") return deselect();
      if (b.dataset.mact === "missquiz") {
        var qs = missQids(missList());
        return openQuiz(qs, cfg.title + " · " + cfg.many + " you got wrong", true, "#" + cfg.hash);
      }
      if (b.dataset.mact === "quiz" && st.sel >= 0) {
        var o = st.W[st.sel];
        return openQuiz(quizQids(o), o.w, false, "#" + cfg.hash + "=" + encodeURIComponent(o.id));
      }
    });
    // search
    var input = document.getElementById("mapSearch"), sugg = document.getElementById("mapSugg");
    function hira(s) { return s.replace(/[ァ-ヶ]/g, function (ch) { return String.fromCharCode(ch.charCodeAt(0) - 0x60); }); }
    input.addEventListener("input", function () {
      var q = input.value.trim().toLowerCase();
      if (!q) { st.matches = null; sugg.innerHTML = ""; return draw(); }
      var hq = hira(q), hits = [], m = {};
      st.W.forEach(function (o) {
        var w0 = o.w.replace(/^[～〜]/, ""), alt = (o.alt || []).join(" ");
        var score = o.w === q || w0 === q ? 0 : w0.indexOf(q) === 0 ? 1 : !G && hira(o.r).indexOf(hq) === 0 ? 2 : o.w.indexOf(q) >= 0 || alt.indexOf(q) >= 0 ? 3 :
          (o.en && o.en.toLowerCase().indexOf(q) >= 0) ? 4 : (o.ja && o.ja.indexOf(q) >= 0) ? 5 : -1;
        if (score >= 0) { hits.push([score, o]); m[o.i] = 1; }
      });
      hits.sort(function (a, b) { return a[0] - b[0] || a[1].w.length - b[1].w.length; });
      st.matches = m;
      sugg.innerHTML = hits.slice(0, 8).map(function (h) {
        var o = h[1];
        return '<li data-msel="' + o.i + '"><b class="jp">' + esc(o.w) + '</b> ' + (G ? '' : '<span class="jp muted">' + esc(o.r || "") + '</span> ') + '<span class="muted">' + esc((o.en || o.ja || "").slice(0, 40)) + '</span></li>';
      }).join("") + (hits.length > 8 ? '<li class="more muted">' + (hits.length - 8) + ' more highlighted on the map</li>' : "") +
        (hits.length ? "" : '<li class="more muted">No match</li>');
      draw();
    });
    input.addEventListener("keydown", function (e) {
      if (e.key === "Enter") { var f = sugg.querySelector("[data-msel]"); if (f) { f.click(); } }
      if (e.key === "Escape") { input.value = ""; input.dispatchEvent(new Event("input")); }
    });
    sugg.addEventListener("click", function (e) {
      var li = e.target.closest("[data-msel]");
      if (li) { e.stopPropagation(); sugg.innerHTML = ""; select(+li.dataset.msel, true); }
    });
    window.addEventListener("resize", resize);
    // the panel opening on phones shrinks the map: keep the view centred on the same spot
    var ro = window.ResizeObserver ? new ResizeObserver(function () {
      var r = stage.getBoundingClientRect();
      if (Math.abs(r.width - st.cw) > 1 || Math.abs(r.height - st.ch) > 1) resize();
    }) : null;
    if (ro) ro.observe(stage);
    var media = matchMedia("(prefers-color-scheme: dark)");
    if (media.addEventListener) media.addEventListener("change", draw);
    document.addEventListener("visibilitychange", paint);
    mapCleanup = function () {
      document.removeEventListener("visibilitychange", paint);
      window.removeEventListener("resize", resize);
      if (ro) ro.disconnect();
      if (media.removeEventListener) media.removeEventListener("change", draw);
    };
    setHint();
    resize();
    if (focusId && byId[focusId]) { var f = byId[focusId]; st.sel = f.i; keepAround(f); renderPanel(f); centerOn(f, 4); }
    else if (st.miss) renderMissList();
  }


  // ------------------------------------------------------------------ routing
  function route() {
    var h = location.hash.replace(/^#/, ""), m;
    if ((m = h.match(/^(g?map)(?:=(.+))?$/))) {
      if (mapState && mapState.cfg.hash === m[1] && app.querySelector(".mapwrap")) {
        // already on this map: a new #map=<id> (typed, or a link) selects that word
        if (m[2] && mapState.selectId) mapState.selectId(decodeURIComponent(m[2]));
        return;
      }
      leavePeek();
      return renderMap(m[2] ? decodeURIComponent(m[2]) : null, MAPS[m[1]]);
    }
    leaveMap();
    if ((m = h.match(/^words(?:=([a-z]+))?(?:&w=(.+))?$/))) return renderWords(m[1], m[2] && decodeURIComponent(m[2]));
    if ((m = h.match(/^grammar(?:=([a-z]+))?(?:&g=(.+))?$/))) return renderGrammar(m[1], m[2] && decodeURIComponent(m[2]));
    return renderHome();
  }
  window.addEventListener("hashchange", route);

  // ------------------------------------------------------------------ events
  function togglePref(key, code, all) {
    if (!code) prefs[key] = null;
    else {
      var cur = (prefs[key] || []).slice(), at = cur.indexOf(code);
      if (at >= 0) cur.splice(at, 1); else cur.push(code);
      prefs[key] = cur.length && cur.length < all ? cur : null;
    }
    savePrefs(); renderHome();
  }
  app.addEventListener("click", function (e) {
    var hideEl = e.target.closest("[data-hide]"), main = document.getElementById("listMain");
    if (hideEl && main && ((hideEl.dataset.hide === "read" && main.classList.contains("hide-read")) ||
        (hideEl.dataset.hide === "mean" && main.classList.contains("hide-mean")))) {
      hideEl.classList.toggle("shown");
      return;
    }
    // a link to the page that is already in the address bar (e.g. from a quiz card back to its word)
    var a = e.target.closest('a[href^="#"]');
    if (a && !a.dataset.act) {
      if (a.getAttribute("href") === location.hash) { e.preventDefault(); route(); }
      return;
    }
    var t = e.target.closest("button, [data-act], input[data-type]");
    if (!t) return;
    if (t.dataset.pick) return pick(+t.dataset.pick);
    if (t.dataset.look) {
      prefs[t.dataset.look] = t.dataset.val; savePrefs(); applyLook();
      Array.prototype.forEach.call(app.querySelectorAll('[data-look="' + t.dataset.look + '"]'), function (b) { b.setAttribute("aria-pressed", b.dataset.val === t.dataset.val); });
      return;
    }
    if (t.dataset.wquiz) { var w = WORD[t.dataset.wquiz]; return openQuiz(wordQids([w.id]), w.w, false, "#words=" + w.row + "&w=" + encodeURIComponent(w.id)); }
    if (t.dataset.gquiz) { var p = PAT[t.dataset.gquiz]; return openQuiz(patQids(p.id), p.p, false, "#grammar=" + p.cat + "&g=" + p.id); }
    if (t.dataset.wpos != null) return togglePref("wpos", t.dataset.wpos, WPOS.length);
    if (t.dataset.row != null) return togglePref("rows", t.dataset.row, ROWS.length);
    if (t.dataset.cat != null) return togglePref("cats", t.dataset.cat, CAT_KEYS.length);
    if (t.dataset.pref) {
      var v = t.dataset.val;
      prefs[t.dataset.pref] = (t.dataset.pref === "limit" || t.dataset.pref === "shuffleChoices") ? +v : v;
      savePrefs(); return renderHome();
    }
    if (t.dataset.type) {
      var ty = (prefs.types || TYPE_KEYS).slice(), j = ty.indexOf(t.dataset.type);
      if (j >= 0) ty.splice(j, 1); else ty.push(t.dataset.type);
      prefs.types = ty.length === TYPE_KEYS.length ? null : ty;
      savePrefs(); return renderHome();
    }
    var act = t.dataset.act;
    switch (act) {
      case "home": e.preventDefault(); leavePeek(); return renderHome();
      case "toggle-sec": {
        var keys = TYPE_KEYS.filter(function (k) { return TYPES[k].sec === t.dataset.sec; });
        var cur = (prefs.types || TYPE_KEYS).slice();
        var allOn = keys.every(function (k) { return cur.indexOf(k) >= 0; });
        cur = cur.filter(function (k) { return keys.indexOf(k) < 0; });
        if (!allOn) cur = cur.concat(keys);
        prefs.types = cur.length === TYPE_KEYS.length ? null : cur;
        savePrefs(); return renderHome();
      }
      case "types-all": prefs.types = null; savePrefs(); return renderHome();
      case "types-none": prefs.types = []; savePrefs(); return renderHome();
      case "reset-filters": prefs.types = null; prefs.wpos = prefs.rows = prefs.cats = null; prefs.only = "all"; savePrefs(); return renderHome();
      case "start": return startSession(homeDeck || buildDeck(), prefs.only === "missed" ? "missed cards" : "");
      case "resume": return showCard();
      case "end-session": session = null; saveSession(); return renderHome();
      case "review-hard": {
        var min = +t.dataset.min || 2;
        var hard = ALL.filter(function (x) { return wrongCount(x.qid) >= min; }).sort(function (a, b) {
          return wrongCount(b.qid) - wrongCount(a.qid) || (history[b.qid].t || 0) - (history[a.qid].t || 0);
        }).map(function (x) { return x.qid; });
        return startSession(hard, "wrong " + min + "+ times");
      }
      case "review-missed": {
        var sec = t.dataset.sec || "";
        var ids = arrange(ALL.filter(function (x) { return history[x.qid] && !history[x.qid].right && (!sec || x.sec === sec); }), prefs.order === "shuffle", 0);
        return startSession(ids, sec ? "missed " + SECS[sec].en.toLowerCase() : "all missed cards");
      }
      case "retry-missed": {
        var m = session.deck.filter(function (id) { return session.picks[id] != null && !session.results[id]; });
        var back = session.returnTo;
        if (session.peek) {
          session = { deck: m, i: 0, picks: {}, results: {}, orders: {}, label: "retry missed", started: Date.now(), peek: true, returnTo: back };
          return showCard();
        }
        startSession(m, "retry missed");
        if (back) { session.returnTo = back; saveSession(); showCard(); }
        return;
      }
      case "quiz-list": {
        if (!listView) return;
        var qs = listView.kind === "w" ? wordQids(listView.ids) : [].concat.apply([], listView.ids.map(patQids));
        var label = listView.kind === "w" ? "Words · " + (document.getElementById("listFilter").value.trim() || ROW_NAME[listView.row])
          : "Grammar · " + (document.getElementById("listFilter").value.trim() || (listView.cat ? CATS[listView.cat][0] : "all patterns"));
        return openQuiz(qs, label, true, location.hash);
      }
      case "next": return go(1);
      case "prev": return go(-1);
      case "back": return backFromQuiz();
      case "hide-read":
      case "hide-mean": {
        var k = act === "hide-read" ? "hideRead" : "hideMean";
        prefs[k] = !prefs[k]; savePrefs();
        var lm = document.getElementById("listMain");
        if (lm) {
          lm.classList.toggle(act, !!prefs[k]);
          Array.prototype.forEach.call(lm.querySelectorAll(".shown"), function (x) { x.classList.remove("shown"); });
        }
        t.setAttribute("aria-pressed", !!prefs[k]);
        return;
      }
      case "theme": {
        prefs.theme = { auto: "light", light: "dark", dark: "auto" }[prefs.theme] || "auto";
        savePrefs(); applyLook();
        t.textContent = ({ auto: "◐ Auto", light: "☀ Light", dark: "☾ Dark" })[prefs.theme];
        return;
      }
      case "reset":
        if (window.confirm("Clear all saved answers and the current session? This can't be undone.")) {
          history = {}; session = null; saveHistory(); saveSession(); renderHome();
        }
        return;
    }
  });
  var filterTimer = null;
  app.addEventListener("input", function (e) {
    if (e.target.id !== "listFilter" || !listView) return;
    clearTimeout(filterTimer);
    var val = e.target.value;
    filterTimer = setTimeout(function () { (listView.kind === "w" ? filterWords : filterGrammar)(val); }, 120);
  });
  document.addEventListener("keydown", function (e) {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    var tag = (e.target.tagName || "").toLowerCase();
    if (tag === "input" || tag === "select" || tag === "textarea") return;
    var inCard = !!document.getElementById("choices");
    if (e.key === "Escape" && (inCard || app.querySelector(".summary"))) {
      e.preventDefault();
      return session && session.returnTo ? backFromQuiz() : renderHome();
    }
    if (!inCard) return;
    var answered = current && session.picks[current.qid] != null;
    if (/^[1-4]$/.test(e.key) && !answered) {
      e.preventDefault();
      var o = current.order || [];
      return o[+e.key - 1] ? pick(o[+e.key - 1]) : undefined;
    }
    if ((e.key === "Enter" || e.key === "ArrowRight" || (e.key === " " && answered)) && answered) { e.preventDefault(); return go(1); }
    if (e.key === "ArrowLeft") { e.preventDefault(); return go(-1); }
  });

  // ------------------------------------------------------------------ boot
  applyLook();
  // a fresh browser (or cleared storage) picks up the progress backup from the local server
  if (!Object.keys(history).length && LOCAL && window.fetch) {
    fetch("api/progress", { cache: "no-store" }).then(function (r) { return r.ok ? r.json() : null; }).then(function (d) {
      if (d && d.history && Object.keys(d.history).length && !Object.keys(history).length) {
        history = d.history; store.set("history", history);
        if (!document.getElementById("choices")) route();
      }
    }).catch(function () {});
  }
  route();
})();
