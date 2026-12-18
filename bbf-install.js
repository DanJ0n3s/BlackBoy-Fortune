/* bbf-install.js: one button, always above "Chat with us".
   Not installed yet  -> "Install app"  (opens the phone's install dialog, or shows how to on iPhone)
   Already installed  -> "Update app"   (checks for a new version and reloads into it, never a second copy)
   The app keeps one identity (manifest id), so installing again can only ever update the same app. */
(function () {
  var isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent);
  var standalone = (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;
  var evt = null;                                           // the install prompt Chrome gives us
  function flag(v) { try { if (v) localStorage.setItem('bbf:installed', '1'); return localStorage.getItem('bbf:installed') === '1'; } catch (e) { return false; } }
  if (standalone) flag(true);                               // running as the app means it is installed
  var installed = function () { return standalone || flag(); };

  var btn = document.createElement('button');
  btn.type = 'button'; btn.className = 'bbf-install'; btn.id = 'bbf-install';
  document.addEventListener('DOMContentLoaded', function () { document.body.appendChild(btn); label(); });
  function label() {
    btn.innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="currentColor" d="M12 3v10.2l3.6-3.6L17 11l-5 5-5-5 1.4-1.4 3.6 3.6V3zM5 18h14v2H5z"/></svg><span>' + (installed() ? 'Update app' : 'Install app') + '</span>';
  }

  window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); evt = e; });   // keep it until the button is tapped
  window.addEventListener('appinstalled', function () { flag(true); evt = null; label(); if (window.toast) toast('App installed'); });

  /* Check for a new version. sw.js activates new versions by itself, so a controller change means "updated". */
  function checkUpdate() {
    if (!('serviceWorker' in navigator)) { if (window.toast) toast('Updates are not supported on this browser'); return; }
    var changed = false;
    navigator.serviceWorker.addEventListener('controllerchange', function () {
      if (changed) return; changed = true;
      if (window.toast) toast('Updated. Reloading...');
      setTimeout(function () { location.reload(); }, 700);
    });
    navigator.serviceWorker.getRegistration().then(function (reg) {
      if (!reg) { if (window.toast) toast('Nothing to update yet'); return; }
      reg.update().then(function () {
        setTimeout(function () { if (!changed && window.toast) toast("You're on the latest version"); }, 2500);
      }).catch(function () { if (window.toast) toast('Could not check. Are you online?'); });
    });
  }

  btn.addEventListener('click', function () {
    if (installed()) {                                      // already installed: update, never install twice
      if (!standalone && window.toast) toast('The app is already installed. Open it from your home screen.');
      checkUpdate(); return;
    }
    if (evt) {                                              // Chrome / Android / desktop
      evt.prompt();
      evt.userChoice.then(function (c) { if (c.outcome === 'accepted') flag(true); evt = null; label(); });
      return;
    }
    var how = isIOS ? 'Tap the Share button, then <b>Add to Home Screen</b>.' : 'Open your browser menu (the three dots), then tap <b>Install app</b> or <b>Add to Home screen</b>.';
    if (window.openSheet) openSheet('Install the app', '<p>' + how + '</p>');
  });
})();
