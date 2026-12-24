// 영화 데이터 접근 계층.
// 목록·검색·상세를 모두 TMDB API에서 실시간으로 불러옵니다 (한국어, 한국 지역 기준).
// /tmdb/* 요청은 개발 중엔 vite.config.js 프록시가, 배포(Vercel)에선 api/tmdb.js 가 API 키를 붙여 TMDB 로 넘깁니다.
// TMDB 요청이 실패하면(키 없음·네트워크 오류) 미리 받아둔 src/data/movies.json 으로 대신 보여 줍니다.
import MOCK_MOVIES from '../data/movies.json';

const byPopularity = (a, b) => b.popularity - a.popularity;
const byRating = (a, b) => b.vote_average - a.vote_average;
const byRelease = (a, b) => (b.release_date || '').localeCompare(a.release_date || '');

const KO = 'language=ko-KR';

/** TMDB 목록 항목을 화면에서 쓰는 형태로 맞춤 (빈 값 기본값 채우기) */
const normalize = (m) => ({
  ...m,
  title: m.title || m.original_title || '',
  original_title: m.original_title || m.title || '',
  release_date: m.release_date || '',
  genre_ids: m.genre_ids ?? (m.genres ?? []).map((g) => g.id),
  vote_average: m.vote_average ?? 0,
  vote_count: m.vote_count ?? 0,
  popularity: m.popularity ?? 0,
  overview: m.overview || '',
});

/** 성인물 제외, 포스터 없는 항목 제외, 중복 제거 */
const clean = (list) => {
  const seen = new Set();
  return list
    .filter((m) => !m.adult && m.poster_path && !seen.has(m.id) && seen.add(m.id))
    .map(normalize);
};

/** 여러 페이지를 한 번에 가져와 합치기 */
async function pages(path, n = 2) {
  const sep = path.includes('?') ? '&' : '?';
  const res = await Promise.all(
    Array.from({ length: n }, (_, i) => tmdb(`${path}${sep}${KO}&page=${i + 1}`))
  );
  return clean(res.flatMap((r) => r.results ?? []));
}

/** TMDB 호출이 실패하면 목업 데이터로 대신 */
async function withFallback(live, fallback) {
  try {
    const data = await live();
    return data.length ? data : fallback();
  } catch (e) {
    console.warn('[tmdb] 실시간 데이터를 불러오지 못해 저장된 데이터로 보여 줍니다.', e);
    return fallback();
  }
}

export const CATEGORIES = [
  {
    key: 'popular',
    label: '인기 영화',
    path: '/movie/popular?region=KR',
    filter: () => true,
    sort: byPopularity,
  },
  {
    key: 'korean',
    label: '한국 영화',
    path: '/discover/movie?with_original_language=ko&sort_by=popularity.desc&vote_count.gte=30',
    filter: (m) => m.original_language === 'ko',
    sort: byPopularity,
  },
  {
    key: 'foreign',
    label: '외국 영화',
    path: '/movie/popular?region=KR',
    filter: (m) => m.original_language !== 'ko',
    sort: byPopularity,
  },
  {
    key: 'action',
    label: '액션 영화',
    path: '/discover/movie?with_genres=28&sort_by=popularity.desc&vote_count.gte=300',
    filter: (m) => m.genre_ids.includes(28),
    sort: byRating,
  },
  {
    key: 'horror',
    label: '공포 영화',
    path: '/discover/movie?with_genres=27&sort_by=popularity.desc&vote_count.gte=200',
    filter: (m) => m.genre_ids.includes(27),
    sort: byRating,
  },
];

export function getCategoryMeta(key) {
  return CATEGORIES.find((c) => c.key === key);
}

/** 홈 상단 히어로에 노출할 추천작 (지금 인기 있는 영화 중 배경 이미지가 있는 5편, 러닝타임 포함) */
export async function getFeatured() {
  return withFallback(
    async () => {
      const list = (await pages('/movie/popular?region=KR', 1)).filter((m) => m.backdrop_path).slice(0, 5);
      const details = await Promise.all(
        list.map((m) => tmdb(`/movie/${m.id}?${KO}`).then((d) => ({ ...m, runtime: d.runtime, tagline: d.tagline })).catch(() => m))
      );
      return details;
    },
    () => [...MOCK_MOVIES].sort(byPopularity).slice(0, 5)
  );
}

/** 카테고리별 영화 목록 */
export async function getCategory(key) {
  const meta = getCategoryMeta(key);
  if (!meta) return [];
  return withFallback(
    async () => (await pages(meta.path, 2)).filter(meta.filter),
    () => MOCK_MOVIES.filter(meta.filter).sort(meta.sort)
  );
}

/** 최신 개봉작 (국내 상영 중) */
export async function getNewReleases() {
  return withFallback(
    async () => (await pages('/movie/now_playing?region=KR', 1)).sort(byRelease).slice(0, 20),
    () => [...MOCK_MOVIES].sort(byRelease).slice(0, 12)
  );
}

/** 제목 검색 (한글 제목·영문 원제 모두 TMDB 검색) */
export async function searchMovies(query) {
  const q = query.trim();
  if (!q) return [];
  const local = () => {
    const k = q.replace(/\s+/g, '').toLowerCase();
    return MOCK_MOVIES.filter((m) =>
      [m.title, m.original_title].some((t) => t.replace(/\s+/g, '').toLowerCase().includes(k))
    ).sort(byPopularity);
  };
  try {
    const list = await pages(`/search/movie?query=${encodeURIComponent(q)}&include_adult=false`, 2);
    return list.sort(byPopularity);
  } catch (e) {
    console.warn('[tmdb] 검색 실패, 저장된 데이터에서 찾습니다.', e);
    return local();
  }
}

/** 상세 + 출연진 + 비슷한 영화 */
export async function getMovieDetail(id) {
  try {
    const d = await tmdb(`/movie/${id}?${KO}&append_to_response=credits,recommendations,similar`);
    const movie = normalize(d);
    const cast = (d.credits?.cast ?? []).slice(0, 8).map((c) => ({
      id: c.id,
      name: c.name,
      character: c.character,
      profile_path: c.profile_path,
    }));
    const recs = clean(d.recommendations?.results ?? []);
    const similar = (recs.length ? recs : clean(d.similar?.results ?? [])).filter((m) => m.id !== id).slice(0, 6);
    return { ...movie, cast, similar };
  } catch (e) {
    console.warn('[tmdb] 상세 정보를 불러오지 못해 저장된 데이터로 보여 줍니다.', e);
    const movie = MOCK_MOVIES.find((m) => m.id === id);
    if (!movie) return null;
    const similar = MOCK_MOVIES.filter((m) => m.id !== id)
      .map((m) => ({ m, score: m.genre_ids.filter((g) => movie.genre_ids.includes(g)).length }))
      .filter((x) => x.score > 0)
      .sort((a, b) => b.score - a.score || b.m.vote_average - a.m.vote_average)
      .slice(0, 6)
      .map((x) => x.m);
    return { ...movie, similar };
  }
}

/**
 * 오늘의 영화 — 날짜마다 한 편. 같은 날에는 누가 언제 눌러도 같은 영화가 나옵니다.
 * TMDB 평점 상위 작품 중에서 고릅니다.
 */
export async function getTodayMovie(date = new Date()) {
  const pool = await withFallback(
    async () => (await pages('/movie/top_rated', 2)).sort((a, b) => a.id - b.id),
    () => {
      const good = MOCK_MOVIES.filter((m) => m.vote_average >= 7);
      return (good.length >= 7 ? good : MOCK_MOVIES).slice().sort((a, b) => a.id - b.id);
    }
  );
  const key = `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`;
  let hash = 0;
  for (const ch of key) hash = (hash * 31 + ch.charCodeAt(0)) >>> 0;
  return pool[hash % pool.length];
}

// ─── TMDB 호출 (OTT 제공처, 예고편 포함) ───────────────────────────

async function tmdb(path) {
  const res = await fetch(`/tmdb${path}`);
  if (!res.ok) throw new Error(`TMDB ${res.status}`);
  return res.json();
}

const LOGO = (p) => (p ? `https://image.tmdb.org/t/p/w92${p}` : null);
const toProvider = (p) => ({ id: p.provider_id, name: p.provider_name, logo: LOGO(p.logo_path) });

/**
 * 한국에서 볼 수 있는 곳. { link, stream, rent, buy } — 없으면 null
 * stream: 구독(넷플릭스 등) + 광고형 무료, rent: 대여, buy: 구매
 */
export async function getWatchProviders(id) {
  const kr = (await tmdb(`/movie/${id}/watch/providers`)).results?.KR;
  if (!kr) return null;
  const list = (...keys) => {
    const seen = new Set();
    return keys
      .flatMap((k) => kr[k] ?? [])
      .sort((a, b) => a.display_priority - b.display_priority)
      .filter((p) => !seen.has(p.provider_id) && seen.add(p.provider_id))
      .map(toProvider);
  };
  const result = { link: kr.link, stream: list('flatrate', 'free', 'ads'), rent: list('rent'), buy: list('buy') };
  return result.stream.length || result.rent.length || result.buy.length ? result : null;
}

/** 예고편 하나 (유튜브). 한국어 예고편을 먼저, 없으면 영어 — { key, name } 또는 null */
export async function getTrailer(id) {
  const pick = (videos) => {
    const yt = videos.filter((v) => v.site === 'YouTube');
    const rank = (v) => (v.type === 'Trailer' ? 0 : v.type === 'Teaser' ? 1 : 2) * 2 + (v.official ? 0 : 1);
    return yt.sort((a, b) => rank(a) - rank(b) || b.published_at?.localeCompare(a.published_at ?? '') || 0)[0];
  };
  const ko = pick((await tmdb(`/movie/${id}/videos?language=ko-KR`)).results ?? []);
  const v = ko ?? pick((await tmdb(`/movie/${id}/videos?language=en-US`)).results ?? []);
  return v ? { key: v.key, name: v.name } : null;
}
