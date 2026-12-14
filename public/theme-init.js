// Resolve the initial palette before the body is painted. Only explicit choices persist.
(function () {
  var saved;
  try {
    saved = localStorage.getItem('sai_nithin_theme_pref');
  } catch { /* Private browsing may block storage. */ }
  var day = saved === 'day' || (saved !== 'night' && matchMedia('(prefers-color-scheme: light)').matches);
  if (day) {
    document.documentElement.classList.replace('dark', 'light');
    document.querySelector('meta[name="theme-color"]').content = '#f7f6f2';
  }
})();
