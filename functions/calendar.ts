import type { Ctx } from './_lib/env.ts';
import { pickLang } from './_lib/lang.ts';
import { html, raw, page, type Raw } from './_lib/html.ts';
import { listRaces } from './_lib/db.ts';
import { dateTile, ddayBadge } from './_lib/ui.ts';
import { icon } from '../src/shared/icons.ts';
import { todayIn } from '../src/shared/time.ts';
import { l } from '../src/shared/i18n.ts';
import { COUNTRY, DIRECTORY, LABEL_NAME, directoryView, type DirView, type WaLabel } from '../src/shared/directory.ts';
import type { Lang } from '../src/shared/types.ts';

const MON_EN = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const MON_SHORT = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
const LABELS: WaLabel[] = ['platinum', 'gold', 'elite', 'label'];

function usualTile(v: DirView, lang: Lang): Raw {
  const m = v.race.month;
  const part = v.race.part;
  const partTxt = part ? (lang === 'ko' ? { early: '초', mid: '중순', late: '말' } : { early: 'early', mid: 'mid', late: 'late' })[part] : '';
  return html`<div class="dtile dtile-tbd" aria-hidden="true"><span class="dt-mon">${lang === 'ko' ? `${m}월` : MON_SHORT[m - 1]}</span><span class="dt-day">${partTxt || '–'}</span><span class="dt-wd">${lang === 'ko' ? '예년' : 'usual'}</span></div>`;
}

function row(v: DirView, lang: Lang, published: Set<string>, q: string): Raw {
  const r = v.race;
  const ko = lang === 'ko';
  const country = COUNTRY[r.country] ? l(lang, COUNTRY[r.country]) : r.country;
  const course = r.course && published.has(r.course) ? r.course : null;
  const labelTag = r.label
    ? html`<span class="tag tag-wa wa-${r.label}" title="${ko ? `세계육상 라벨, ${r.labelYear}년 기준` : `World Athletics label as of ${r.labelYear}`}">${l(lang, LABEL_NAME[r.label])}<small>${r.labelYear ?? ''}</small></span>`
    : '';
  return html`<li class="dr" data-country="${r.country}" data-label="${r.label ?? 'none'}" data-sc="${r.sc ? 1 : 0}" data-month="${Number(v.when.slice(5, 7))}" data-course="${course ? 1 : 0}" data-name="${`${r.name.ko} ${r.name.en} ${r.city.ko} ${r.city.en}`.toLowerCase()}">
    <div class="dr-date">${v.date ? dateTile(v.date, lang) : usualTile(v, lang)}</div>
    <div class="dr-body">
      <h3>${l(lang, r.name)}</h3>
      <div class="dr-meta">${raw(icon('pin', 14))}<span>${l(lang, r.city)} · ${country}</span>${v.date ? ddayBadge(v.date, 'Asia/Seoul', lang) : html`<span class="muted">${ko ? '날짜 미발표' : 'Date TBA'}</span>`}</div>
      <div class="dr-tags">${labelTag}${r.sc ? raw(`<span class="tag tag-sc" title="${ko ? '스탠다드차타드 마라톤 시리즈' : 'Standard Chartered marathon series'}">SC</span>`) : ''}${r.entry ? html`<span class="dr-entry">${raw(icon('calendar', 14))}${l(lang, r.entry)}</span>` : ''}</div>
      ${r.note ? html`<p class="dr-note">${l(lang, r.note)}</p>` : ''}
    </div>
    <div class="dr-actions">
      ${course ? html`<a class="btn small-btn" href="/r/${course}${q}">${raw(icon('route', 16))}${ko ? '코스 보기' : 'Course'}</a>` : ''}
      ${r.url ? html`<a class="btn ghost small-btn" href="${r.url}" target="_blank" rel="noopener">${ko ? '공식 사이트' : 'Official site'}${raw(icon('external', 14))}</a>` : ''}
    </div>
  </li>`;
}

export const onRequestGet = async (ctx: Ctx) => {
  const lang = pickLang(ctx.request);
  const ko = lang === 'ko';
  const q = ko ? '' : '?lang=en';
  const today = todayIn('Asia/Seoul');
  const published = new Set((await listRaces(ctx.env).catch(() => [])).map((r) => r.slug));
  const view = directoryView(DIRECTORY, today, lang);

  const groups = new Map<string, DirView[]>();
  for (const v of view) { const k = v.when.slice(0, 7); groups.set(k, [...(groups.get(k) ?? []), v]); }
  const countries = [...new Set(DIRECTORY.map((r) => r.country))].sort((a, b) => l(lang, COUNTRY[a] ?? { ko: a, en: a }).localeCompare(l(lang, COUNTRY[b] ?? { ko: b, en: b }), lang));
  const counts = { platinum: 0, gold: 0, elite: 0, label: 0, sc: DIRECTORY.filter((r) => r.sc).length } as Record<string, number>;
  DIRECTORY.forEach((r) => { if (r.label) counts[r.label]++; });

  const body = html`<main class="calendar">
  <section class="hero wrap">
    <p class="eyebrow">${ko ? '대회 캘린더' : 'Race calendar'}</p>
    <h1>${ko ? '아시아 마라톤, 언제 어디서 열리나' : 'Asian marathons at a glance'}</h1>
    <p class="lede">${ko
      ? `앞으로 12개월 동안 열리는 아시아 주요 마라톤과 스탠다드차타드 시리즈, 메이저 등 ${DIRECTORY.length}개. 세계육상 라벨 등급, 스탠다드차타드 시리즈, 접수 방식과 시기를 한 번에 보고, 코스 페이지가 있는 대회는 바로 코스를 볼 수 있어요.`
      : `${DIRECTORY.length} major marathons over the next 12 months, with World Athletics label, Standard Chartered series, how entry works, and course pages where we have them.`}</p>
    <div class="hero-stats">
      <span>${raw(icon('flag', 16))}${ko ? `플래티넘 ${counts.platinum} · 골드 ${counts.gold} · 엘리트 ${counts.elite}` : `Platinum ${counts.platinum} · Gold ${counts.gold} · Elite ${counts.elite}`}</span>
      <span>${raw(icon('globe', 16))}${ko ? `${countries.length}개 나라·지역` : `${countries.length} countries`}</span>
    </div>
  </section>

  <section class="wrap feed-tools cal-tools" id="filters">
    <label class="search-box">${raw(icon('search', 18))}<input id="cal-search" type="search" placeholder="${ko ? '대회·도시 검색' : 'Search races or cities'}" autocomplete="off"></label>
    <div class="cal-selects">
      <label class="sel"><span>${ko ? '나라' : 'Country'}</span><select id="f-country"><option value="">${ko ? '전체' : 'All'}</option>${countries.map((c) => html`<option value="${c}">${COUNTRY[c] ? l(lang, COUNTRY[c]) : c}</option>`)}</select></label>
      <label class="sel"><span>${ko ? '등급' : 'Label'}</span><select id="f-label"><option value="">${ko ? '전체' : 'All'}</option>${LABELS.map((k) => html`<option value="${k}">${l(lang, LABEL_NAME[k])}</option>`)}<option value="any">${ko ? '라벨 있음' : 'Any label'}</option><option value="none">${ko ? '라벨 없음' : 'No label'}</option></select></label>
      <label class="sel"><span>${ko ? '월' : 'Month'}</span><select id="f-month"><option value="">${ko ? '전체' : 'All'}</option>${Array.from({ length: 12 }, (_, i) => html`<option value="${i + 1}">${ko ? `${i + 1}월` : MON_EN[i]}</option>`)}</select></label>
      <button type="button" class="chip-toggle" id="f-sc" aria-pressed="false">${ko ? 'SC 시리즈' : 'SC series'}</button>
      <button type="button" class="chip-toggle" id="f-course" aria-pressed="false">${raw(icon('route', 14))}${ko ? '코스 있음' : 'Has course'}</button>
    </div>
  </section>

  ${[...groups].map(([ym, list]) => {
    const [y, m] = ym.split('-').map(Number);
    return html`<section class="wrap block feed-sec cal-sec"><h2>${ko ? `${y}년 ${m}월` : `${MON_EN[m - 1]} ${y}`}</h2><ul class="dir-list">${list.map((v) => row(v, lang, published, q))}</ul></section>`;
  })}
  <p class="wrap muted small feed-empty" hidden>${ko ? '조건에 맞는 대회가 없어요.' : 'No races match.'}</p>

  <section class="wrap block">
    <p class="muted small cal-legend">${ko
      ? '날짜: 공식 발표된 다음 대회는 날짜로, 아직 발표 전이면 예년 시기로 보여줘요. 등급: 세계육상(World Athletics) 로드레이스 라벨로 해마다 바뀌어서 확인한 연도를 함께 적었어요. SC: 스탠다드차타드가 타이틀 후원하는 마라톤. 접수 일정과 등급은 반드시 공식 사이트에서 다시 확인하세요.'
      : 'Dates: confirmed next editions show a date; others show the usual time of year. Labels: World Athletics road race labels change yearly, so the year checked is shown. SC: Standard Chartered title-sponsored marathons. Always confirm entry dates and labels on the official site.'}</p>
  </section>
</main>`;
  return page({
    lang, env: ctx.env, path: '/calendar', body, scripts: ['calendar'],
    title: ko ? '아시아 마라톤 대회 캘린더 · 세계육상 라벨·접수 시기 | K-TRACKER' : 'Asian marathon calendar · World Athletics labels and entry | K-TRACKER',
    description: ko
      ? '서울·도쿄·상하이·홍콩·싱가포르 등 아시아 주요 마라톤의 일정, 세계육상 라벨 등급, 스탠다드차타드 시리즈, 접수 방식을 한 페이지에.'
      : 'Dates, World Athletics labels, Standard Chartered series and entry methods for major Asian marathons on one page.',
  });
};
