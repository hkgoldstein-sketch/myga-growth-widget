/*! myga-growth-widget v1.0.0 | MIT | https://github.com/hkgoldstein-sketch/myga-growth-widget */
(function (root, factory) {
  var api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  root.MygaWidget = api;
  if (typeof document !== "undefined") api.autoMount();
})(typeof window !== "undefined" ? window : this, function () {
  "use strict";

  // Pure math. rate is a percent (4.5 = 4.5%), years is a whole number.
  // freq: "annual" (A = P(1+r)^n) or "monthly" (A = P(1+r/12)^(12n)).
  function growth(principal, ratePct, years, freq) {
    var r = ratePct / 100, p = +principal, n = +years;
    if (!(p >= 0) || !(r >= 0) || !(n >= 0)) return null;
    var m = freq === "monthly" ? 12 : 1;
    var value = p * Math.pow(1 + r / m, m * n);
    var rows = [];
    for (var y = 1; y <= n; y++) rows.push({ year: y, value: p * Math.pow(1 + r / m, m * y) });
    return {
      principal: p,
      value: value,
      interest: value - p,
      effectiveAnnualYield: Math.pow(1 + r / m, m) - 1,
      // Alternative: interest paid out each month, no compounding (simple interest).
      monthlyPayout: p * r / 12,
      rows: rows
    };
  }

  var usd = function (x) {
    return "$" + Math.round(x).toLocaleString("en-US");
  };

  var CSS = ":host{display:block;font:15px/1.45 system-ui,-apple-system,Segoe UI,Roboto,sans-serif;color:#1c2a39}" +
    ".w{border:1px solid #d5dde6;border-radius:10px;padding:16px;max-width:420px;background:#fff}" +
    "h3{margin:0 0 10px;font-size:17px}label{display:block;font-size:13px;margin:8px 0 3px;color:#4a5b6d}" +
    "input,select{width:100%;box-sizing:border-box;padding:8px;border:1px solid #b9c4d0;border-radius:6px;font:inherit}" +
    ".out{margin-top:14px;padding:12px;background:#f2f6fa;border-radius:8px}.big{font-size:24px;font-weight:700}" +
    ".sm{font-size:13px;color:#4a5b6d;margin-top:4px}table{width:100%;border-collapse:collapse;margin-top:10px;font-size:13px}" +
    "td,th{padding:3px 0;text-align:right;border-bottom:1px solid #e3e9ef}th:first-child,td:first-child{text-align:left}" +
    ".f{margin-top:10px;font-size:12px;color:#66768a}.f a{color:#1b5fa8}";

  function mount(el, opts) {
    opts = opts || {};
    var d = function (k, def) { return opts[k] != null ? opts[k] : (el.getAttribute("data-" + k) || def); };
    var root = el.attachShadow ? el.attachShadow({ mode: "open" }) : el;
    var credit = d("credit", "true") !== "false";
    root.innerHTML = "<style>" + CSS + "</style><div class='w'><h3>MYGA growth calculator</h3>" +
      "<label>Deposit ($)</label><input id='p' type='number' min='0' step='1000' value='" + d("principal", "100000") + "'>" +
      "<label>Guaranteed rate (% per year)</label><input id='r' type='number' min='0' step='0.05' value='" + d("rate", "4.5") + "'>" +
      "<label>Term (years)</label><input id='n' type='number' min='1' max='30' step='1' value='" + d("years", "5") + "'>" +
      "<label>Interest credited</label><select id='f'><option value='annual'>Compounded annually</option>" +
      "<option value='monthly'>Compounded monthly</option></select>" +
      "<div class='out' aria-live='polite'></div>" +
      (credit ? "<div class='f'>Educational estimate, not advice. Full suite: <a href='https://hansgoldstein.com/tools/myga-compass/' rel='nofollow noopener' target='_blank'>MYGA Compass</a></div>" : "") +
      "</div>";
    var $ = function (s) { return root.querySelector(s); };
    root.querySelector("#f").value = d("compounding", "annual");
    function render() {
      var g = growth($("#p").value, $("#r").value, Math.floor($("#n").value), $("#f").value), out = $(".out");
      if (!g) { out.textContent = "Enter a deposit, rate and term."; return; }
      var html = "<div class='big'>" + usd(g.value) + "</div><div class='sm'>Value at end of term. Interest earned " + usd(g.interest) +
        ". Effective annual yield " + (g.effectiveAnnualYield * 100).toFixed(3) + "%.</div>" +
        "<div class='sm'>If you take interest monthly instead of compounding: " + usd(g.monthlyPayout) + " per month, principal stays " + usd(g.principal) + ".</div><table><tr><th>Year</th><th>Value</th></tr>";
      g.rows.forEach(function (x) { html += "<tr><td>" + x.year + "</td><td>" + usd(x.value) + "</td></tr>"; });
      out.innerHTML = html + "</table>";
    }
    ["#p", "#r", "#n", "#f"].forEach(function (s) { $(s).addEventListener("input", render); });
    render();
  }

  function autoMount() {
    var go = function () {
      var nodes = document.querySelectorAll("[data-myga-widget]");
      for (var i = 0; i < nodes.length; i++) if (!nodes[i].__myga) { nodes[i].__myga = 1; mount(nodes[i]); }
      // Script-tag-only usage: no placeholder div on the page, so insert one right after the script.
      var s = document.currentScript;
      if (!nodes.length && s && !s.__myga) { s.__myga = 1; var div = document.createElement("div"); s.parentNode.insertBefore(div, s.nextSibling);
        ["principal", "rate", "years", "compounding", "credit"].forEach(function (k) { if (s.hasAttribute("data-" + k)) div.setAttribute("data-" + k, s.getAttribute("data-" + k)); });
        mount(div); }
    };
    if (document.readyState === "loading" && !document.currentScript) document.addEventListener("DOMContentLoaded", go); else go();
  }

  return { growth: growth, mount: mount, autoMount: autoMount };
});
