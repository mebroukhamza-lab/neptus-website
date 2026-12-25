/* Runs before the page is drawn. Turns motion on, and hides the page for a moment
   when it is about to change language, so nobody sees the wrong one flash by. */
{
  const root = document.documentElement;
  root.classList.add('js');
  if (root.lang === 'en') {
    let l = history.state && history.state.lang;
    try { l = l || localStorage.getItem('neptus-lang'); } catch (e) {}
    l = l || (navigator.language || 'en').slice(0, 2);
    if (l === 'fr' || l === 'ar') {
      root.classList.add('wait');
      setTimeout(() => root.classList.remove('wait'), 2000);
    }
  }
}
