(() => {
  const prefix = '#import=';
  if (!location.hash.startsWith(prefix)) return;
  const key = 'arcane-ledger-progress-v1';
  const allowed = new Set([
    ...upgrades.map(gear => 'gear:' + gear.id),
    ...routes.flatMap(route => route.steps.map((_, index) => 'step:' + route.id + ':' + index))
  ]);
  let message;
  try {
    const incoming = JSON.parse(decodeURIComponent(location.hash.slice(prefix.length)));
    if (!Array.isArray(incoming) || incoming.length > allowed.size || !incoming.every(mark => allowed.has(mark))) {
      throw new Error('Invalid progress');
    }
    const saved = JSON.parse(localStorage.getItem(key) || '{}');
    const merged = saved && typeof saved === 'object' && !Array.isArray(saved) ? saved : {};
    for (const mark of incoming) merged[mark] = true;
    localStorage.setItem(key, JSON.stringify(merged));
    history.replaceState(null, '', location.pathname + location.search);
    message = incoming.length ? 'Arcane-Fortschritt übernommen' : 'Arcane-Guide geöffnet';
  } catch {
    message = 'Fortschritt konnte nicht übernommen werden';
  }
  window.addEventListener('DOMContentLoaded', () => {
    document.getElementById('storage').textContent = message;
  });
})();
