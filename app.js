(function () {
  "use strict";

  var PATH = /^\/(?:macros|a\/macros\/[A-Za-z0-9.-]+|a\/[A-Za-z0-9.-]+\/macros)\/s\/([A-Za-z0-9_-]{20,})\/exec$/;
  var TRACKING = /^(app|title|fbclid|gclid|igshid|mc_cid|mc_eid|utm_.*)$/i;
  var ALLOW = "camera; microphone; geolocation; clipboard-read; clipboard-write; fullscreen";

  // คืน { url, id } เมื่อเป็นลิงก์ Apps Script ที่ถูกต้อง ไม่เช่นนั้นคืน null
  function parseGasUrl(text) {
    var u;
    try { u = new URL(String(text).trim()); } catch (e) { return null; }
    if (u.protocol !== "https:" || u.hostname !== "script.google.com") return null;
    if (u.port || u.username || u.password) return null;
    var m = PATH.exec(u.pathname);
    if (!m) return null;
    u.hash = "";
    return { url: u, id: m[1] };
  }

  function cleanTitle(text) {
    return typeof text === "string" ? text.replace(/\s+/g, " ").trim().slice(0, 80) : "";
  }

  function lookupUrl(service, appUrl) {
    var s = service ? parseGasUrl(service) : null;
    if (!s) return "";
    s.url.searchParams.set("url", appUrl);
    return s.url.href;
  }

  // รับชื่อเฉพาะข้อความจากหน้าแอปของ Apps Script
  function titleFromMessage(origin, data) {
    if (!/^https:\/\/([a-z0-9-]+\.)?([a-z0-9-]*script)\.googleusercontent\.com$/.test(origin)) return "";
    return data ? cleanTitle(data.webAppTitle) : "";
  }

  // แปลงค่า ?app= (ชื่อย่อ หรือ ลิงก์เต็ม) และส่งพารามิเตอร์อื่นต่อให้แอป
  function resolve(search, config) {
    var params = new URLSearchParams(search);
    var value = (params.get("app") || "").trim();
    if (!value) return { type: "home" };

    var apps = config.apps || {};
    var has = Object.prototype.hasOwnProperty.call(apps, value);
    var target = parseGasUrl(has ? apps[value].url : value);
    if (!target) return { type: "error", message: "Only published https://script.google.com/macros/s/.../exec URLs are allowed" };

    var entry = null;
    Object.keys(apps).some(function (key) {
      var p = parseGasUrl(apps[key].url);
      if (p && p.id === target.id) { entry = apps[key]; return true; }
      return false;
    });
    if (!entry && config.allowUnlisted !== true) {
      return { type: "error", message: "แอปนี้ไม่ได้รับอนุญาตให้เปิดผ่านเว็บนี้" };
    }

    var appUrl = target.url.origin + target.url.pathname;
    var givenTitle = cleanTitle(params.get("title")) || (entry ? cleanTitle(entry.title) : "");
    params.forEach(function (v, k) {
      if (!TRACKING.test(k)) target.url.searchParams.append(k, v);
    });

    return {
      type: "app",
      listed: !!entry,
      title: givenTitle || "Web App",
      titleLookup: givenTitle ? "" : lookupUrl(config.titleService, appUrl),
      credentialless: entry && typeof entry.credentialless === "boolean" ? entry.credentialless : config.credentialless === true,
      url: target.url.href
    };
  }

  if (typeof module !== "undefined" && module.exports) {
    module.exports = { parseGasUrl: parseGasUrl, resolve: resolve, titleFromMessage: titleFromMessage };
    return;
  }

  function showMessage(text) {
    var p = document.getElementById("message");
    p.textContent = text;
    p.hidden = false;
  }

  // กันเว็บอื่นนำตัวเปิดแอปไปซ้อนใน iframe (GitHub Pages ตั้ง HTTP header เองไม่ได้)
  if (window.top !== window.self) return showMessage("ไม่อนุญาตให้ฝังหน้านี้ในเว็บไซต์อื่น");

  var app = resolve(window.location.search, window.HSE_CONFIG || { apps: {}, allowUnlisted: false });
  if (app.type === "home") return showMessage("Missing app parameter: use /?app=ENCODED_APPS_SCRIPT_URL");
  if (app.type === "error") return showMessage(app.message);

  var frame = document.createElement("iframe");
  frame.title = app.title;
  frame.setAttribute("allow", ALLOW);
  frame.setAttribute("allowfullscreen", "");
  frame.setAttribute("referrerpolicy", "strict-origin-when-cross-origin");
  // โหลดโดยไม่ส่งคุกกี้บัญชี Google (เลี่ยงปัญหาล็อกอินหลายบัญชี) เบราว์เซอร์ที่ไม่รองรับจะข้ามค่านี้
  if (app.credentialless) frame.setAttribute("credentialless", "");
  document.title = app.title;
  var sentByApp = false;
  function setTitle(title) { document.title = title; frame.title = title; }
  window.addEventListener("message", function (event) {
    var title = titleFromMessage(event.origin, event.data);
    if (title) { sentByApp = true; setTitle(title); }
  });
  if (app.titleLookup) {
    fetch(app.titleLookup, { credentials: "omit" })
      .then(function (res) { return res.json(); })
      .then(function (data) {
        var title = cleanTitle(data && data.title);
        if (title && !sentByApp) setTitle(title);
      })
      .catch(function () { /* ดึงชื่อไม่ได้ ใช้ชื่อเดิม */ });
  }
  frame.src = app.url;
  document.body.appendChild(frame);
})();
