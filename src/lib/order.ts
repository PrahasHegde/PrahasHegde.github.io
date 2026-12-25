/**
 * A new order on every page load, so each project gets its turn at the front.
 * First visit: shuffled. After that: the ones that led last time go to the back.
 */
export function takeTurns<T extends { id: string }>(items: T[], key: string, lead = 4): T[] {
  const store = `order:${key}`;
  let last: string[] = [];
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(store) ?? '[]');
    if (Array.isArray(saved)) last = saved;
  } catch { /* storage blocked or damaged: just shuffle */ }

  const known = last.flatMap((id) => items.find((x) => x.id === id) ?? []);
  const fresh = items.filter((x) => !last.includes(x.id));
  for (let i = fresh.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [fresh[i], fresh[j]] = [fresh[j], fresh[i]];
  }
  const next = [...fresh, ...known.slice(lead), ...known.slice(0, lead)];
  try { localStorage.setItem(store, JSON.stringify(next.map((x) => x.id))); } catch { /* fine without it */ }
  return next;
}
