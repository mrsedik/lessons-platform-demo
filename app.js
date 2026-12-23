/* API layer.
 * This demo has no backend: every call is answered in the browser by mock-api.js.
 * To run it against a real server, set API_URL and delete the MockAPI branch below.
 * Nothing in this repository is pointed at a live endpoint. */
var API_URL = '';

function api(action, data) {
  if (window.MockAPI) return window.MockAPI.handle(action, data || {});
  return Promise.reject(new Error('No backend configured for this demo.'));
}

/* ---------- helpers ---------- */
function el(id) { return document.getElementById(id); }

function cleanCode(v) {
  return String(v === null || v === undefined ? '' : v)
    .replace(/[\s\u200b-\u200f\u202a-\u202e\ufeff]/g, '')
    .toUpperCase();
}

function slowNotice(show, msg) {
  var s = el('login-status');
  if (!s) return;
  if (show) { s.textContent = msg || 'Connecting to the server... the first time can take 10 seconds.'; s.style.display = 'block'; }
  else { s.style.display = 'none'; s.textContent = ''; }
}

function esc(s) {
  return String(s === null || s === undefined ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

function toast(msg) {
  var t = el('toast');
  if (!t) return;
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(t._t);
  t._t = setTimeout(function () { t.classList.remove('show'); }, 2600);
}

function fmtDate(iso) {
  try {
    var d = new Date(iso);
    var p = function (n) { return n < 10 ? '0' + n : '' + n; };
    return p(d.getDate()) + '/' + p(d.getMonth() + 1) + '/' + d.getFullYear();
  } catch (e) { return ''; }
}

function fmtDateTime(iso) {
  try {
    var d = new Date(iso);
    var p = function (n) { return n < 10 ? '0' + n : '' + n; };
    return fmtDate(iso) + ' - ' + p(d.getHours()) + ':' + p(d.getMinutes());
  } catch (e) { return ''; }
}

function ytId(input) {
  var s = String(input || '').trim();
  if (!s) return '';
  var m = s.match(/(?:youtu\.be\/|v=|embed\/|shorts\/|live\/)([A-Za-z0-9_-]{11})/);
  if (m) return m[1];
  if (/^[A-Za-z0-9_-]{11}$/.test(s)) return s;
  return s.replace(/[^A-Za-z0-9_-]/g, '').slice(0, 11);
}

function pctColor(p) {
  if (p >= 85) return '#15803d';
  if (p >= 60) return '#0f766e';
  if (p >= 40) return '#d97706';
  return '#b91c1c';
}

function scoreMessage(p) {
  if (p >= 95) return 'Outstanding!';
  if (p >= 85) return 'Excellent! 👏';
  if (p >= 70) return 'Very good, keep it up 💪';
  if (p >= 50) return 'Good — a little revision needed 📚';
  return 'Do not worry — review the lesson and try again 🌱';
}

/* ---------- code entry helpers ---------- */
function codeField(id) { return document.getElementById(id); }

function syncSubmitState(inputId, btnId) {
  var i = codeField(inputId), b = document.getElementById(btnId);
  if (!i || !b) return;
  b.disabled = String(i.value || '').trim().length < 4;
}

function pasteCode(id) {
  var input = codeField(id);
  if (!input) return;
  if (navigator.clipboard && navigator.clipboard.readText) {
    navigator.clipboard.readText().then(function (t) {
      if (t) { input.value = t.trim(); input.dispatchEvent(new Event('input')); }
      input.focus();
      toast('Pasted');
    }).catch(function () {
      input.focus();
      toast('Press and hold the box, then choose Paste');
    });
  } else {
    input.focus();
    toast('Press and hold the box, then choose Paste');
  }
}

function promptCode(id) {
  var v = prompt('Type your code here:');
  if (v === null) return;
  var input = codeField(id);
  if (input) {
    input.value = v.trim();
    input.dispatchEvent(new Event('input'));
  }
}

function watchCodeField(inputId, btnId, fallbackId) {
  var input = codeField(inputId);
  if (!input) return;
  input.addEventListener('input', function () { syncSubmitState(inputId, btnId); });
  syncSubmitState(inputId, btnId);
  setTimeout(function () {
    var r = input.getBoundingClientRect();
    if (!r || r.height < 12 || r.width < 40) {
      var f = document.getElementById(fallbackId);
      if (f) { f.style.color = '#b91c1c'; f.style.fontSize = '14px'; }
    }
  }, 800);
}
