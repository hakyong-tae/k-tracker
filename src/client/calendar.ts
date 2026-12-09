/** Client-side filters over the server-rendered race calendar. State lives in the URL so filtered views can be shared. */
const items = [...document.querySelectorAll<HTMLElement>('.dir-list > li')];
const search = document.getElementById('cal-search') as HTMLInputElement | null;
const selCountry = document.getElementById('f-country') as HTMLSelectElement | null;
const selLabel = document.getElementById('f-label') as HTMLSelectElement | null;
const selMonth = document.getElementById('f-month') as HTMLSelectElement | null;
const btnSc = document.getElementById('f-sc') as HTMLButtonElement | null;
const btnCourse = document.getElementById('f-course') as HTMLButtonElement | null;
const empty = document.querySelector<HTMLElement>('.feed-empty');

const params = new URLSearchParams(location.search);
if (selCountry) selCountry.value = params.get('country') ?? '';
if (selLabel) selLabel.value = params.get('label') ?? '';
if (selMonth) selMonth.value = params.get('month') ?? '';
btnSc?.setAttribute('aria-pressed', String(params.get('sc') === '1'));
btnCourse?.setAttribute('aria-pressed', String(params.get('course') === '1'));

const pressed = (b: HTMLButtonElement | null) => b?.getAttribute('aria-pressed') === 'true';

function apply() {
  const q = (search?.value ?? '').trim().toLowerCase();
  const country = selCountry?.value ?? '', label = selLabel?.value ?? '', month = selMonth?.value ?? '';
  const sc = pressed(btnSc), course = pressed(btnCourse);
  let shown = 0;
  for (const li of items) {
    const d = li.dataset;
    const ok = (!country || d.country === country)
      && (!label || (label === 'any' ? d.label !== 'none' : d.label === label))
      && (!month || d.month === month)
      && (!sc || d.sc === '1')
      && (!course || d.course === '1')
      && (!q || (d.name ?? '').includes(q));
    li.hidden = !ok;
    if (ok) shown++;
  }
  document.querySelectorAll<HTMLElement>('.cal-sec').forEach((s) => { s.hidden = !s.querySelector('.dir-list > li:not([hidden])'); });
  if (empty) empty.hidden = shown > 0;

  const u = new URL(location.href);
  for (const [k, v] of [['country', country], ['label', label], ['month', month], ['sc', sc ? '1' : ''], ['course', course ? '1' : '']] as const) {
    if (v) u.searchParams.set(k, v); else u.searchParams.delete(k);
  }
  history.replaceState(null, '', u);
}

[selCountry, selLabel, selMonth].forEach((s) => s?.addEventListener('change', apply));
[btnSc, btnCourse].forEach((b) => b?.addEventListener('click', () => { b.setAttribute('aria-pressed', String(!pressed(b))); apply(); }));
search?.addEventListener('input', apply);
apply();

export {};
