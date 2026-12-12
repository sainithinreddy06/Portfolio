(function() {
  try {
    var saved = localStorage.getItem('sai_nithin_theme_pref');
    if (saved === 'day') {
      document.documentElement.classList.remove('dark');
      document.documentElement.classList.add('light');
    } else {
      document.documentElement.classList.remove('light');
      document.documentElement.classList.add('dark');
    }
  } catch (e) {}
})();
