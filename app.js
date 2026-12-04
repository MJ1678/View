(function () {
  "use strict";

  var PATH = /^\/(?:macros|a\/macros\/[A-Za-z0-9.-]+|a\/[A-Za-z0-9.-]+\/macros)\/s\/([A-Za-z0-9_-]{20,})\/exec$/;
  var TRACKING = /^(app|fbclid|gclid|igshid|mc_cid|mc_eid|utm_.*)$/i;
  var PERMISSIONS = ["camera", "microphone", "geolocation", "clipboard-write"];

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

  // แปลงค่า ?app= (ชื่อย่อ หรือ ลิงก์เต็ม) และส่งพารามิเตอร์อื่นต่อให้แอป
  function resolve(search, config) {
    var params = new URLSearchParams(search);
    var value = (params.get("app") || "").trim();
    if (!value) return { type: "home" };

    var apps = config.apps || {};
    var has = Object.prototype.hasOwnProperty.call(apps, value);
    var target = parseGasUrl(has ? apps[value].url : value);
    if (!target) return { type: "error", message: "ลิงก์ไม่ถูกต้อง รับเฉพาะ https://script.google.com/macros/s/…/exec หรือชื่อย่อในรายการ" };

    var entry = null;
    Object.keys(apps).some(function (key) {
      var p = parseGasUrl(apps[key].url);
      if (p && p.id === target.id) { entry = apps[key]; return true; }
      return false;
    });
    if (!entry && config.allowUnlisted !== true) {
      return { type: "error", message: "แอปนี้ไม่ได้รับอนุญาตให้เปิดผ่าน HSE.HYI" };
    }

    params.forEach(function (v, k) {
      if (!TRACKING.test(k)) target.url.searchParams.append(k, v);
    });

    return {
      type: "app",
      listed: !!entry,
      id: target.id,
      title: entry ? entry.title : "แอปภายนอก (ยังไม่ได้ตรวจสอบ)",
      permissions: entry ? (entry.permissions || []).filter(function (p) { return PERMISSIONS.indexOf(p) >= 0; }) : [],
      url: target.url.href
    };
  }

  if (typeof module !== "undefined" && module.exports) {
    module.exports = { parseGasUrl: parseGasUrl, resolve: resolve };
    return;
  }

  function $(id) { return document.getElementById(id); }

  // กันเว็บอื่นนำตัวเปิดแอปไปซ้อนใน iframe (GitHub Pages ตั้ง HTTP header เองไม่ได้)
  if (window.top !== window.self) {
    document.body.textContent = "ไม่อนุญาตให้ฝังหน้านี้ในเว็บไซต์อื่น";
    return;
  }

  var config = window.HSE_CONFIG || { apps: {}, allowUnlisted: false };

  function showHome(message) {
    $("home").hidden = false;
    if (message) { $("message").textContent = message; $("message").hidden = false; }
    var keys = Object.keys(config.apps || {});
    keys.forEach(function (key) {
      var li = document.createElement("li");
      var a = document.createElement("a");
      a.href = "?app=" + encodeURIComponent(key);
      a.textContent = config.apps[key].title || key;
      li.appendChild(a);
      $("apps").appendChild(li);
    });
    $("appsSection").hidden = keys.length === 0;
    $("maker").hidden = config.allowUnlisted !== true;
  }

  function openApp(app) {
    var frame = document.createElement("iframe");
    var sandbox = "allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox allow-downloads allow-modals";
    if (app.listed) sandbox += " allow-top-navigation-by-user-activation";
    frame.setAttribute("sandbox", sandbox);
    frame.setAttribute("allow", app.permissions.join("; "));
    frame.setAttribute("allowfullscreen", "");
    frame.title = app.title;

    var slow = setTimeout(function () {
      $("loading").textContent = "ใช้เวลานานกว่าปกติ ลองกด “เปิดในแท็บใหม่” ด้านบน";
    }, 12000);
    frame.addEventListener("load", function () {
      clearTimeout(slow);
      $("loading").hidden = true;
    });

    frame.src = app.url;
    $("viewer").hidden = false;
    $("viewer").appendChild(frame);
    document.body.classList.add("viewing");
  }

  function start() {
    var app = resolve(window.location.search, config);
    if (app.type === "home") return showHome();
    if (app.type === "error") return showHome(app.message);

    $("appName").textContent = app.title;
    document.title = app.title + " · HSE.HYI";
    $("openTab").href = app.url;
    $("openTab").hidden = false;

    if (app.listed) return openApp(app);
    $("confirmId").textContent = "Deployment ID: " + app.id;
    $("confirm").hidden = false;
    $("proceed").addEventListener("click", function () {
      $("confirm").hidden = true;
      openApp(app);
    });
  }

  $("make").addEventListener("click", function () {
    var target = parseGasUrl($("gasUrl").value);
    $("makeError").hidden = !!target;
    $("result").hidden = !target;
    if (!target) { $("makeError").textContent = "ต้องเป็นลิงก์ script.google.com ที่ลงท้ายด้วย /exec"; return; }
    var share = window.location.origin + window.location.pathname + "?app=" + encodeURIComponent(target.url.href);
    $("shareUrl").value = share;
    $("try").href = share;
    $("copy").textContent = "คัดลอก";
  });

  $("copy").addEventListener("click", function () {
    $("shareUrl").select();
    if (!navigator.clipboard) return;
    navigator.clipboard.writeText($("shareUrl").value).then(function () { $("copy").textContent = "คัดลอกแล้ว"; });
  });

  start();
})();
