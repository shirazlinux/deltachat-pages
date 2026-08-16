(function () {
  var MONTHS = [
    "فروردین", "اردیبهشت", "خرداد", "تیر", "مرداد", "شهریور",
    "مهر", "آبان", "آذر", "دی", "بهمن", "اسفند"
  ];

  function toFa(n) {
    return String(n).replace(/\d/g, function (d) {
      return "۰۱۲۳۴۵۶۷۸۹"[d];
    });
  }

  function pad(n) {
    return n < 10 ? "0" + n : String(n);
  }

  function gregorianToJalali(gy, gm, gd) {
    var g_d_n = [0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334];
    var gy2 = gm > 2 ? gy + 1 : gy;
    var days = 355666 + (365 * gy) + Math.floor((gy2 + 3) / 4)
      - Math.floor((gy2 + 99) / 100) + Math.floor((gy2 + 399) / 400)
      + gd + g_d_n[gm - 1];
    var jy = -1595 + (33 * Math.floor(days / 12053));
    days %= 12053;
    jy += 4 * Math.floor(days / 1461);
    days %= 1461;
    if (days > 365) {
      jy += Math.floor((days - 1) / 365);
      days = (days - 1) % 365;
    }
    var jm, jd;
    if (days < 186) {
      jm = 1 + Math.floor(days / 31);
      jd = 1 + (days % 31);
    } else {
      jm = 7 + Math.floor((days - 186) / 30);
      jd = 1 + ((days - 186) % 30);
    }
    return [jy, jm, jd];
  }

  function formatJalali(y, m, d, withDay) {
    var j = gregorianToJalali(y, m, d);
    if (withDay === false) {
      return toFa(j[0]) + " " + MONTHS[j[1] - 1];
    }
    return toFa(j[2]) + " " + MONTHS[j[1] - 1] + " " + toFa(j[0]);
  }

  function parseIsoDate(value) {
    var m = String(value || "").match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (!m) return null;
    return [Number(m[1]), Number(m[2]), Number(m[3])];
  }

  function convertTimes() {
    document.querySelectorAll("time").forEach(function (el) {
      if (el.getAttribute("data-jalali") === "1") return;
      var parts = parseIsoDate(el.getAttribute("datetime"));
      if (!parts) {
        var t = el.textContent.trim().match(/^(\d{4})\/(\d{1,2})(?:\/(\d{1,2}))?/);
        if (!t) return;
        parts = [Number(t[1]), Number(t[2]), t[3] ? Number(t[3]) : 1];
        el.textContent = formatJalali(parts[0], parts[1], parts[2], Boolean(t[3]));
      } else {
        var text = el.textContent.trim();
        var withDay = !/^\d{4}\/\d{1,2}$/.test(text);
        el.textContent = formatJalali(parts[0], parts[1], parts[2], withDay);
      }
      el.setAttribute("data-jalali", "1");
    });

    document.querySelectorAll("p.blogdate").forEach(function (el) {
      if (el.getAttribute("data-jalali") === "1") return;
      el.innerHTML = el.innerHTML.replace(
        /(\d{4})\/(\d{1,2})\/(\d{1,2})/,
        function (_, y, m, d) {
          return formatJalali(Number(y), Number(m), Number(d), true);
        }
      );
      el.setAttribute("data-jalali", "1");
    });
  }

  function markCurrentNav() {
    var file = (location.pathname.split("/").pop() || "index.html");
    if (!file || file === "/") file = "index.html";
    document.querySelectorAll("nav a[href]").forEach(function (a) {
      if (a.classList.contains("brand")) {
        a.removeAttribute("aria-current");
        return;
      }
      var href = (a.getAttribute("href") || "").split("/").pop();
      if (href === file) {
        a.setAttribute("aria-current", "page");
      } else {
        a.removeAttribute("aria-current");
      }
    });
  }

  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.getRegistrations().then(function (regs) {
      regs.forEach(function (reg) { reg.unregister(); });
    });
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    try { localStorage.setItem("dc-theme", theme); } catch (e) {}
    var btn = document.querySelector(".theme-toggle");
    if (btn) {
      btn.setAttribute("aria-label", theme === "dark" ? "رفتن به حالت روشن" : "رفتن به حالت تاریک");
      btn.setAttribute("title", theme === "dark" ? "حالت روشن" : "حالت تاریک");
    }
  }
  var saved;
  try { saved = localStorage.getItem("dc-theme"); } catch (e) { saved = null; }
  if (saved !== "light" && saved !== "dark") {
    saved = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }
  applyTheme(saved);
  document.addEventListener("click", function (ev) {
    var btn = ev.target.closest(".theme-toggle");
    if (!btn) return;
    applyTheme(document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark");
  });

  document.documentElement.classList.add("js");
  var file = (location.pathname.split("/").pop() || "index.html");
  if (!file || file === "/" || file === "index.html") {
    document.body.classList.add("home");
  }
  if (file === "help.html") {
    document.body.classList.add("help");
  }
  markCurrentNav();
  convertTimes();
  function ready() {
    convertTimes();
    enhanceHelp();
  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", ready);
  } else {
    enhanceHelp();
  }
})();

function enhanceHelp() {
  var main = document.querySelector("body.help main");
  if (!main || main.getAttribute("data-help-ready") === "1") return;
  main.setAttribute("data-help-ready", "1");

  var children = Array.prototype.slice.call(main.children);
  var start = 0;
  var i;
  for (i = 0; i < children.length; i++) {
    if (children[i].matches("ul") && children[i].querySelector("ul")) {
      children[i].classList.add("help-toc");
      start = i + 1;
      break;
    }
  }

  var rest = children.slice(start);
  if (!rest.length) return;

  var frag = document.createDocumentFragment();
  var section = null;
  var qa = null;

  rest.forEach(function (el) {
    if (el.tagName === "H2") {
      qa = null;
      section = document.createElement("section");
      section.className = "help-section";
      section.appendChild(el);
      var top = document.createElement("a");
      top.className = "help-top";
      top.href = "#top";
      top.textContent = "بازگشت به فهرست";
      section.appendChild(top);
      frag.appendChild(section);
      return;
    }
    if (el.tagName === "H3") {
      if (!section) {
        section = document.createElement("section");
        section.className = "help-section";
        frag.appendChild(section);
      }
      qa = document.createElement("article");
      qa.className = "help-qa";
      qa.appendChild(el);
      section.appendChild(qa);
      return;
    }
    if (qa) {
      qa.appendChild(el);
    } else if (section) {
      section.appendChild(el);
    }
  });

  main.appendChild(frag);
}
