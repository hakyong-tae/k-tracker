import type { L10n, Lang } from './types.ts';

/**
 * Race directory (calendar page). Hand-curated, no GPX: when/where, World Athletics label, Standard Chartered series,
 * how entry works, official link. `course` links to a course page when that slug is published.
 * Labels move every year, so each one carries the year it was checked against.
 */
export type WaLabel = 'platinum' | 'gold' | 'elite' | 'label';
export type MonthPart = 'early' | 'mid' | 'late';

export interface DirRace {
  id: string;
  name: L10n;
  city: L10n;
  country: string;            // ISO-3166 alpha-2
  /** next edition when announced (YYYY-MM-DD, local) */
  date?: string;
  /** usual month (1-12) and part of it, used when the next date is not out yet */
  month: number;
  part?: MonthPart;
  label?: WaLabel | null;
  labelYear?: number;
  sc?: boolean;               // Standard Chartered title-sponsored marathon
  entry?: L10n;               // e.g. lottery · April
  url?: string;               // official site, only when verified
  course?: string;            // course page slug
  note?: L10n;
}

export const COUNTRY: Record<string, L10n> = {
  KR: { ko: '한국', en: 'Korea' }, JP: { ko: '일본', en: 'Japan' }, CN: { ko: '중국', en: 'China' }, HK: { ko: '홍콩', en: 'Hong Kong' },
  TW: { ko: '대만', en: 'Taiwan' }, SG: { ko: '싱가포르', en: 'Singapore' }, TH: { ko: '태국', en: 'Thailand' }, MY: { ko: '말레이시아', en: 'Malaysia' },
  VN: { ko: '베트남', en: 'Vietnam' }, ID: { ko: '인도네시아', en: 'Indonesia' }, PH: { ko: '필리핀', en: 'Philippines' }, KE: { ko: '케냐', en: 'Kenya' },
  JE: { ko: '저지(영국령)', en: 'Jersey' }, FK: { ko: '포클랜드', en: 'Falklands' }, US: { ko: '미국', en: 'USA' }, ZA: { ko: '남아공', en: 'South Africa' },
};

export const LABEL_NAME: Record<WaLabel, L10n> = {
  platinum: { ko: '플래티넘', en: 'Platinum' }, gold: { ko: '골드', en: 'Gold' }, elite: { ko: '엘리트', en: 'Elite' }, label: { ko: '라벨', en: 'Label' },
};

const PART_DAY: Record<MonthPart, number> = { early: 5, mid: 15, late: 25 };
const PART_NAME: Record<MonthPart, L10n> = { early: { ko: '초', en: 'early' }, mid: { ko: '중순', en: 'mid' }, late: { ko: '말', en: 'late' } };
const MON_EN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const pad = (n: number) => String(n).padStart(2, '0');

export interface DirView {
  race: DirRace;
  /** confirmed upcoming date, else null */
  date: string | null;
  /** sort / grouping date: the confirmed date or the next expected one */
  when: string;
  /** "예년 1월 초" style text */
  usual: string;
}

/** Put each race on the coming 12 months: confirmed future dates as they are, everything else on its usual month. */
export function directoryView(list: DirRace[], today: string, lang: Lang): DirView[] {
  const [ty] = today.split('-').map(Number);
  return list.map((race) => {
    const date = race.date && race.date >= today ? race.date : null;
    let when = date;
    if (!when) {
      const day = PART_DAY[race.part ?? 'mid'];
      let y = ty;
      // usual slot already behind us this year, or the edition we know of just ran → next year
      if (`${y}-${pad(race.month)}-${pad(day)}` < today || (race.date && race.date.slice(0, 4) === String(y))) y++;
      when = `${y}-${pad(race.month)}-${pad(day)}`;
    }
    const part = race.part ? PART_NAME[race.part][lang] : '';
    const usual = lang === 'ko' ? `예년 ${race.month}월${part ? ' ' + part : ''}` : `Usually ${part ? part + ' ' : ''}${MON_EN[race.month - 1]}`;
    return { race, date, when, usual };
  }).sort((a, b) => a.when.localeCompare(b.when) || a.race.id.localeCompare(b.race.id));
}

const L = (ko: string, en: string): L10n => ({ ko, en });

export const DIRECTORY: DirRace[] = [
  // ---------- Korea ----------
  { id: 'seoul', name: L('서울마라톤(동아마라톤)', 'Seoul Marathon'), city: L('서울', 'Seoul'), country: 'KR', date: '2027-03-21', month: 3, part: 'mid',
    label: 'platinum', labelYear: 2026, entry: L('기록 제출 4~5월 → 우선 접수 5월 → 본접수 6월', 'Record submission Apr-May, priority May, general Jun'), url: 'https://www.seoul-marathon.com', course: 'seoul-2027' },
  { id: 'daegu', name: L('대구마라톤', 'Daegu Marathon'), city: L('대구', 'Daegu'), country: 'KR', date: '2027-02-28', month: 2, part: 'late',
    label: 'gold', labelYear: 2026, entry: L('선착순 · 풀코스 10월, 추가모집 11월 말', 'First come · full Oct, extra round late Nov'), url: 'https://daegumarathon.daegu.go.kr', course: 'daegu-2027',
    note: L('2027년 국채보상공원 출발 도심 코스로 전면 개편', 'All-new downtown course from 2027') },
  { id: 'gyeongju', name: L('경주국제마라톤', 'Gyeongju International Marathon'), city: L('경주', 'Gyeongju'), country: 'KR', date: '2026-10-17', month: 10, part: 'mid',
    label: 'elite', labelYear: 2026, entry: L('선착순 · 5월 말', 'First come · late May'), url: 'https://www.gyeongjumarathon.com', course: 'gyeongju-2026',
    note: L('토요일 대회(2026년 10월 17일)', 'Held on a Saturday (Oct 17, 2026)') },
  { id: 'chuncheon', name: L('춘천마라톤', 'Chuncheon Marathon'), city: L('춘천', 'Chuncheon'), country: 'KR', date: '2026-10-25', month: 10, part: 'late',
    entry: L('선착순(5~8회 완주자 추첨) · 6~7월', 'First come (lottery for 5-8x finishers) · Jun-Jul'), url: 'https://www.chuncheonmarathon.com', course: 'chuncheon-2026',
    note: L('10월 마지막 일요일', 'Last Sunday of October') },
  { id: 'jtbc', name: L('JTBC 서울마라톤', 'JTBC Seoul Marathon'), city: L('서울', 'Seoul'), country: 'KR', date: '2026-11-01', month: 11, part: 'early',
    entry: L('추첨 · 3~4월', 'Lottery · Mar-Apr'), url: 'https://marathon.jtbc.com', course: 'jtbc-2026' },
  // ---------- Japan ----------
  { id: 'tokyo', name: L('도쿄 마라톤', 'Tokyo Marathon'), city: L('도쿄', 'Tokyo'), country: 'JP', date: '2027-03-07', month: 3, part: 'early',
    label: 'platinum', labelYear: 2026, entry: L('추첨 · 8월', 'Lottery · Aug'), url: 'https://www.marathon.tokyo', course: 'tokyo-2027',
    note: L('세계 6대 메이저', 'World Marathon Major') },
  { id: 'osaka', name: L('오사카 마라톤', 'Osaka Marathon'), city: L('오사카', 'Osaka'), country: 'JP', date: '2027-02-28', month: 2, part: 'late',
    label: 'gold', labelYear: 2026, entry: L('추첨 · 7~8월', 'Lottery · Jul-Aug'), url: 'https://www.osaka-marathon.com' },
  { id: 'beppu-oita', name: L('벳푸오이타 마이니치 마라톤', 'Beppu-Oita Mainichi Marathon'), city: L('오이타', 'Oita'), country: 'JP', date: '2027-02-07', month: 2, part: 'early',
    label: 'elite', labelYear: 2026, entry: L('기록 제한(3:30 이내) · 8~9월', 'Qualifying time (sub-3:30) · Aug-Sep'), url: 'https://www.betsudai.com' },
  { id: 'fukuoka', name: L('후쿠오카 국제마라톤', 'Fukuoka International Marathon'), city: L('후쿠오카', 'Fukuoka'), country: 'JP', month: 12, part: 'early',
    label: 'elite', labelYear: 2026, entry: L('남자 엘리트 · 기록 제한 2:35 · 8~9월', "Men's elite, sub-2:35 · Aug-Sep"), url: 'https://www.fukuoka-international-marathon.jp',
    note: L('2026년 대회는 폭우로 당일 취소', '2026 edition cancelled on the day (heavy rain)') },
  // ---------- China ----------
  { id: 'shanghai', name: L('상하이 마라톤', 'Shanghai Marathon'), city: L('상하이', 'Shanghai'), country: 'CN', date: '2026-12-06', month: 12, part: 'early',
    label: 'platinum', labelYear: 2026, entry: L('추첨 · 4~5월', 'Lottery · Apr-May'), url: 'https://www.shang-ma.com',
    note: L('메이저 승격 후보, 당첨률 낮음', 'Major candidate, low ballot odds') },
  { id: 'xiamen', name: L('샤먼 마라톤', 'C&D Xiamen Marathon'), city: L('샤먼', 'Xiamen'), country: 'CN', date: '2027-01-10', month: 1, part: 'early',
    label: 'platinum', labelYear: 2026, entry: L('추첨 · 9~10월', 'Lottery · Sep-Oct'), url: 'https://www.xmim.org' },
  { id: 'chongqing', name: L('충칭 마라톤', 'Chongqing Marathon'), city: L('충칭', 'Chongqing'), country: 'CN', date: '2027-01-10', month: 1, part: 'early',
    label: 'gold', labelYear: 2026, entry: L('추첨 · 9월', 'Lottery · Sep'), url: 'https://www.cqmarathon.com' },
  { id: 'wuxi', name: L('우시 마라톤', 'Wuxi Marathon'), city: L('우시', 'Wuxi'), country: 'CN', date: '2027-03-14', month: 3, part: 'mid',
    label: 'gold', labelYear: 2026, entry: L('기록별 등급 추첨 · 12월 개시', 'Tiered lottery by PB · opens Dec') },
  { id: 'lanzhou', name: L('란저우 마라톤', 'Lanzhou Marathon'), city: L('란저우', 'Lanzhou'), country: 'CN', date: '2026-05-24', month: 5, part: 'late',
    label: 'gold', labelYear: 2026, entry: L('추첨 · 2~3월', 'Lottery · Feb-Mar') },
  { id: 'beijing', name: L('베이징 마라톤', 'Beijing Marathon'), city: L('베이징', 'Beijing'), country: 'CN', date: '2026-10-18', month: 10, part: 'mid',
    label: 'gold', labelYear: 2026, entry: L('추첨 · 9월', 'Lottery · Sep') },
  { id: 'chengdu', name: L('청두 마라톤', 'Chengdu Marathon'), city: L('청두', 'Chengdu'), country: 'CN', date: '2026-10-25', month: 10, part: 'late',
    label: 'label', labelYear: 2026, entry: L('추첨 · 6월', 'Lottery · Jun') },
  { id: 'hangzhou', name: L('항저우 마라톤', 'Hangzhou Marathon'), city: L('항저우', 'Hangzhou'), country: 'CN', date: '2026-11-01', month: 11, part: 'early',
    label: 'gold', labelYear: 2026, entry: L('추첨 · 6월~', 'Lottery · from Jun'), url: 'https://www.hzim.org' },
  { id: 'guangzhou', name: L('광저우 마라톤', 'Guangzhou Marathon'), city: L('광저우', 'Guangzhou'), country: 'CN', date: '2026-12-20', month: 12, part: 'late',
    label: 'gold', labelYear: 2026, entry: L('추첨 · 9월', 'Lottery · Sep'), url: 'https://www.guangzhou-marathon.com' },
  // ---------- Hong Kong / Taiwan ----------
  { id: 'hongkong', name: L('스탠다드차타드 홍콩 마라톤', 'Standard Chartered Hong Kong Marathon'), city: L('홍콩', 'Hong Kong'), country: 'HK', date: '2027-01-17', month: 1, part: 'mid',
    label: 'gold', labelYear: 2026, sc: true, entry: L('추첨 · 9월', 'Ballot · Sep'), url: 'https://www.hkmarathon.com', course: 'hongkong-2027' },
  { id: 'taipei', name: L('타이베이 마라톤', 'Taipei Marathon'), city: L('타이베이', 'Taipei'), country: 'TW', date: '2026-12-20', month: 12, part: 'late',
    label: 'gold', labelYear: 2026, entry: L('추첨 · 7월', 'Lottery · Jul'), url: 'https://www.taipeicitymarathon.com' },
  { id: 'sc-taipei', name: L('스탠다드차타드 타이베이 자선 마라톤', 'Standard Chartered Taipei Charity Marathon'), city: L('타이베이', 'Taipei'), country: 'TW', date: '2027-01-10', month: 1, part: 'early',
    sc: true, entry: L('선착순 · 8~10월', 'First come · Aug-Oct'), url: 'https://www.scbmarathon.com' },
  { id: 'wanjinshi', name: L('완진스 마라톤', 'Wan Jin Shi Marathon'), city: L('신베이', 'New Taipei'), country: 'TW', date: '2027-03-21', month: 3, part: 'mid',
    label: 'gold', labelYear: 2026, entry: L('추첨 · 10월', 'Lottery · Oct'), url: 'https://www.wanjinshi-marathon.com.tw' },
  // ---------- Southeast Asia ----------
  { id: 'singapore', name: L('BYD 싱가포르 국제 마라톤', 'BYD Singapore International Marathon'), city: L('싱가포르', 'Singapore'), country: 'SG', date: '2026-12-06', month: 12, part: 'early',
    label: 'gold', labelYear: 2026, entry: L('선착순 · 4~9월', 'First come · Apr-Sep'), url: 'https://singaporeinternationalmarathon.com', course: 'singapore-2026',
    note: L('2025년까지 스탠다드차타드, 2026년부터 BYD 후원', 'Standard Chartered until 2025, BYD from 2026') },
  { id: 'buriram', name: L('부리람 마라톤', 'Buriram Marathon'), city: L('부리람', 'Buriram'), country: 'TH', date: '2027-01-23', month: 1, part: 'late',
    label: 'label', labelYear: 2026, entry: L('선착순 · 7월 말 개시', 'First come · opens late Jul'), url: 'https://www.burirammarathon.com', note: L('야간 레이스', 'Night race') },
  { id: 'bangkok', name: L('어메이징 타일랜드 마라톤 방콕', 'Amazing Thailand Marathon Bangkok'), city: L('방콕', 'Bangkok'), country: 'TH', date: '2026-11-29', month: 11, part: 'late',
    label: 'label', labelYear: 2026, entry: L('선착순 · 7월(며칠 만에 마감)', 'First come · Jul (sells out in days)'), url: 'https://amazingthailandmarathon.com',
    note: L('엘리트 라벨은 하프. 1월 방콕 마라톤과 다른 대회', 'Elite label is the half. Not the January Bangkok Marathon') },
  { id: 'bangsaen42', name: L('방센42 촌부리 마라톤', 'Bangsaen42 Chonburi Marathon'), city: L('촌부리', 'Chonburi'), country: 'TH', date: '2026-11-15', month: 11, part: 'mid',
    label: 'elite', labelYear: 2026, url: 'https://www.bangsaen42.com' },
  { id: 'kl', name: L('스탠다드차타드 쿠알라룸푸르 마라톤', 'Standard Chartered KL Marathon'), city: L('쿠알라룸푸르', 'Kuala Lumpur'), country: 'MY', date: '2026-10-04', month: 10, part: 'early',
    label: 'elite', labelYear: 2026, sc: true, entry: L('선착순 · 3월 개시', 'First come · opens Mar'), url: 'https://www.kl-marathon.com' },
  { id: 'hanoi', name: L('스탠다드차타드 하노이 헤리티지 마라톤', 'Standard Chartered Hanoi Heritage Marathon'), city: L('하노이', 'Hanoi'), country: 'VN', date: '2026-11-08', month: 11, part: 'early',
    sc: true, entry: L('선착순(가격 구간제) · 7~9월', 'First come, tiered pricing · Jul-Sep'), url: 'https://hanoi-marathon.com/en/' },
  { id: 'jakarta', name: L('자카르타 국제 마라톤(JAKIM)', 'Jakarta International Marathon'), city: L('자카르타', 'Jakarta'), country: 'ID', date: '2027-06-13', month: 6, part: 'mid',
    label: 'elite', labelYear: 2026, url: 'https://www.jakim.id' },
  { id: 'bali', name: L('메이뱅크 발리 마라톤', 'Maybank Marathon Bali'), city: L('발리', 'Bali'), country: 'ID', date: '2026-08-23', month: 8, part: 'late',
    label: 'elite', labelYear: 2026, entry: L('추첨 · 2월', 'Ballot · Feb'), url: 'https://www.maybank.co.id/maybank-marathon' },
  { id: 'borobudur', name: L('보로부두르 마라톤', 'Borobudur Marathon'), city: L('마글랑', 'Magelang'), country: 'ID', date: '2026-11-15', month: 11, part: 'mid',
    label: 'elite', labelYear: 2026, entry: L('추첨 · 7월', 'Ballot · Jul'), url: 'https://borobudurmarathon.com' },
  { id: 'manila', name: L('갤럭시 마닐라 마라톤', 'Galaxy Manila Marathon'), city: L('마닐라', 'Manila'), country: 'PH', date: '2026-06-13', month: 6, part: 'mid',
    entry: L('선착순', 'First come'), url: 'https://manilamarathon.ph', note: L('야간 레이스', 'Night race') },
  { id: 'rnr-manila', name: L('락앤롤 마닐라', "Rock 'n' Roll Manila"), city: L('마닐라', 'Manila'), country: 'PH', date: '2026-11-29', month: 11, part: 'late',
    url: 'https://runrocknroll.com/events/manila' },
  // ---------- Standard Chartered elsewhere ----------
  { id: 'nairobi', name: L('스탠다드차타드 나이로비 마라톤', 'Standard Chartered Nairobi Marathon'), city: L('나이로비', 'Nairobi'), country: 'KE', date: '2026-10-25', month: 10, part: 'late',
    sc: true, url: 'https://nairobimarathon.com' },
  { id: 'jersey', name: L('스탠다드차타드 저지 마라톤', 'Standard Chartered Jersey Marathon'), city: L('저지', 'Jersey'), country: 'JE', date: '2026-10-04', month: 10, part: 'early',
    sc: true, url: 'https://www.jersey-marathon.com' },
  { id: 'stanley', name: L('스탠다드차타드 스탠리 마라톤', 'Standard Chartered Stanley Marathon'), city: L('스탠리', 'Stanley'), country: 'FK', month: 3, part: 'mid',
    sc: true, note: L('2027년 3월 7일 또는 21일(출처마다 다름)', 'Mar 7 or 21, 2027 (sources differ)') },
  // ---------- Majors outside Asia, for reference ----------
  { id: 'nyc', name: L('뉴욕 시티 마라톤', 'New York City Marathon'), city: L('뉴욕', 'New York'), country: 'US', date: '2027-11-07', month: 11, part: 'early',
    url: 'https://www.nyrr.org/tcsnycmarathon', note: L('세계 6대 메이저', 'World Marathon Major') },
  { id: 'capetown', name: L('케이프타운 마라톤', 'Cape Town Marathon'), city: L('케이프타운', 'Cape Town'), country: 'ZA', date: '2027-05-23', month: 5, part: 'late',
    url: 'https://www.capetownmarathon.com', note: L('2027년 메이저 정식 편입', 'Becomes a World Marathon Major in 2027') },
];
