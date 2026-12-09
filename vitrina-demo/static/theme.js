(function () {
  var btn = document.getElementById('theme-btn');
  if (!btn) return;
  function apply(dark) {
    document.documentElement.classList.toggle('dark', dark);
    btn.textContent = dark ? '☀️' : '🌙';
  }
  apply(document.documentElement.classList.contains('dark'));
  btn.addEventListener('click', function () {
    var dark = !document.documentElement.classList.contains('dark');
    try { localStorage.setItem('theme', dark ? 'dark' : 'light'); } catch (e) {}
    apply(dark);
  });
})();
