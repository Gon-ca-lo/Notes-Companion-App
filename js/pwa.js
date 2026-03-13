(function setupServiceWorker() {
  console.group('[PWA Service Worker] Setup started');

  if (!('serviceWorker' in navigator)) {
    console.warn('[PWA Service Worker] ServiceWorker API not available');
    console.groupEnd();
    return;
  }

  navigator.serviceWorker.register('/sw.js')
    .then(registration => {
      console.log('[PWA Service Worker] Registration successful!');
      console.log('Scope:', registration.scope);
    })
    .catch(err => {
      console.error('[PWA Service Worker] Registration failed:', err);
    });

  console.groupEnd();
})();