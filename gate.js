/* FBC Delivery Hub access gate.
   Every page and graphic in this site is encrypted (AES-GCM, 256-bit site key).
   The team access code unlocks the site key in the browser (PBKDF2, SHA-256).
   Neither the code nor the key is stored in this repository. */
(function () {
  "use strict";
  var G = {"salt": "3sgnzya7I9Edv3Jtq7OGhA==", "it": 600000, "wrap": {"iv": "KAeE3i9jj7zXnal0", "ct": "RlMzE65x6Nkkb9W1AZzTgyffWSU/PTfsvwagSUnbZYZ7AjcjD0rZGBSXcqaHW0Y7"}, "kid": "92e8e8df"};
  var te = new TextEncoder(), td = new TextDecoder();
  var subtle = window.crypto && window.crypto.subtle;
  var STORE = "fbc-hub-key-" + G.kid;
  function b2u(b) { var s = atob(b), u = new Uint8Array(s.length); for (var i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return u; }
  function u2b(u) { var s = ""; for (var i = 0; i < u.length; i++) s += String.fromCharCode(u[i]); return btoa(s); }
  function getKey() { var v = null; try { v = sessionStorage.getItem(STORE); } catch (e) {} if (!v) { try { v = localStorage.getItem(STORE); } catch (e) {} } return v; }
  function setKey(v, remember) { try { (remember ? localStorage : sessionStorage).setItem(STORE, v); } catch (e) { try { sessionStorage.setItem(STORE, v); } catch (x) {} } }
  function clearKey() { try { sessionStorage.removeItem(STORE); } catch (e) {} try { localStorage.removeItem(STORE); } catch (e) {} }
  function norm(c) { return String(c || "").replace(/\s+/g, "").toUpperCase(); }
  function safeNext(n) { return n && /^[a-z0-9-]+\.html(#[A-Za-z0-9_-]+)?$/.test(n) && n.indexOf("index.html") !== 0 ? n : "home.html"; }
  function here() { return (location.pathname.split("/").pop() || "index.html") + (location.hash || ""); }
  function toLanding() { location.replace("index.html?next=" + encodeURIComponent(here())); }
  function lock() { clearKey(); location.replace("index.html"); }
  var kp = null;
  function siteKey() { if (!kp) kp = subtle.importKey("raw", b2u(getKey()), "AES-GCM", false, ["decrypt"]); return kp; }
  function decrypt(key, iv, ct) { return subtle.decrypt({ name: "AES-GCM", iv: iv }, key, ct).then(function (b) { return new Uint8Array(b); }); }
  async function unwrap(code) {
    var base = await subtle.importKey("raw", te.encode(norm(code)), "PBKDF2", false, ["deriveKey"]);
    var k = await subtle.deriveKey({ name: "PBKDF2", salt: b2u(G.salt), iterations: G.it, hash: "SHA-256" }, base, { name: "AES-GCM", length: 256 }, false, ["decrypt"]);
    try { return new Uint8Array(await subtle.decrypt({ name: "AES-GCM", iv: b2u(G.wrap.iv), additionalData: te.encode("fbc-hub-gate") }, k, b2u(G.wrap.ct))); }
    catch (e) { return null; }
  }

  /* ---- locked pages ---- */
  function render(p) {
    document.title = p.t;
    var b = document.body;
    b.className = "";
    b.innerHTML = p.b;
    Array.prototype.forEach.call(b.querySelectorAll("script"), function (old) {
      var s = document.createElement("script"); s.text = old.text; old.parentNode.replaceChild(s, old);
    });
    if (location.hash) { var t = document.getElementById(decodeURIComponent(location.hash.slice(1))); if (t) t.scrollIntoView(); }
  }
  async function openPage(el) {
    if (!subtle) {
      var m = document.getElementById("sealmsg");
      if (m) { m.style.visibility = "visible"; m.querySelector("p").textContent = "This browser can't open the hub from here. Open the hosted site (https) in Microsoft Edge, Chrome, Safari or Firefox."; }
      return;
    }
    if (!getKey()) { toLanding(); return; }
    try {
      var p = JSON.parse(el.textContent);
      render(JSON.parse(td.decode(await decrypt(await siteKey(), b2u(p.iv), b2u(p.ct)))));
    } catch (e) { clearKey(); toLanding(); }
  }
  async function download(a) {
    try {
      var r = await fetch(a.getAttribute("href"));
      if (!r.ok) throw new Error("fetch");
      var u = new Uint8Array(await r.arrayBuffer());
      var pt = await decrypt(await siteKey(), u.slice(0, 12), u.slice(12));
      var url = URL.createObjectURL(new Blob([pt], { type: a.getAttribute("data-type") || "application/octet-stream" }));
      var d = document.createElement("a"); d.href = url; d.download = a.getAttribute("data-sealed");
      document.body.appendChild(d); d.click(); d.remove();
      setTimeout(function () { URL.revokeObjectURL(url); }, 5000);
    } catch (e) {
      var p = a.parentNode;
      if (p && !p.querySelector(".dlerr")) { var n = document.createElement("span"); n.className = "dlerr"; n.setAttribute("role", "status"); n.textContent = " Downloads work on the hosted site, not from a local folder."; p.appendChild(n); }
    }
  }
  document.addEventListener("click", function (e) {
    var t = e.target; if (!t || !t.closest) return;
    if (t.closest("[data-lock]")) { e.preventDefault(); lock(); return; }
    var a = t.closest("a[data-sealed]"); if (a) { e.preventDefault(); download(a); }
  });

  /* ---- landing page ---- */
  function landing(form) {
    var next = safeNext(new URLSearchParams(location.search).get("next"));
    var card = document.getElementById("card"), inp = document.getElementById("code"), btn = document.getElementById("go"),
        msg = document.getElementById("msg"), eye = document.getElementById("eye");
    var calm = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    function say(t, c) { msg.textContent = t; msg.className = "msg" + (c ? " " + c : ""); }
    if (!subtle) { btn.disabled = true; say("This browser can't unlock the hub from here. Open the hosted site (https) in Microsoft Edge, Chrome, Safari or Firefox.", "bad"); return; }
    if (getKey()) { location.replace(next); return; }
    if (next !== "home.html") say("Enter the code to open the page you asked for.", "");
    eye.addEventListener("click", function () {
      var show = inp.type === "password"; inp.type = show ? "text" : "password";
      eye.setAttribute("aria-pressed", show ? "true" : "false"); eye.setAttribute("aria-label", show ? "Hide the code" : "Show the code");
    });
    form.addEventListener("submit", async function (ev) {
      ev.preventDefault();
      if (!norm(inp.value)) { say("Enter the access code.", "bad"); inp.focus(); return; }
      btn.disabled = true; card.classList.add("busy"); say("Checking the code…", "");
      var key = null; try { key = await unwrap(inp.value); } catch (e) {}
      card.classList.remove("busy");
      if (key) {
        setKey(u2b(key), document.getElementById("remember").checked);
        inp.value = ""; document.body.classList.add("opened"); card.classList.add("open");
        say("Unlocked. Opening the hub…", "ok");
        setTimeout(function () { location.replace(next); }, calm ? 150 : 1100);
      } else {
        btn.disabled = false; card.classList.remove("shake"); void card.offsetWidth; card.classList.add("shake");
        say("That code doesn't match. Check it and try again.", "bad"); inp.select();
      }
    });
  }

  window.FBCGate = { lock: lock };
  var sealed = document.getElementById("fbc-sealed");
  if (sealed) openPage(sealed);
  var form = document.getElementById("unlock");
  if (form) landing(form);
})();
