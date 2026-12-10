// 영화 데이터 접근 계층.
// 지금은 TMDB에서 미리 받아둔 실제 영화 데이터(src/data/movies.json)를 목업으로 반환하며,
// 네트워크처럼 보이도록 약간의 지연을 줍니다. 이미지(포스터·배경·배우 사진)는 TMDB 이미지 서버에서 불러옵니다.
// 실제 TMDB로 전환할 때는 이 파일의 함수 내부만 fetch 호출로 바꾸면 됩니다.
//   예) getCategory('action') -> GET /discover/movie?with_genres=28&language=ko
import MOCK_MOVIES from '../data/movies.json';

const delay = (ms = 350 + Math.random() * 350) => new Promise((r) => setTimeout(r, ms));

const byPopularity = (a, b) => b.popularity - a.popularity;
const byRating = (a, b) => b.vote_average - a.vote_average;
const byRelease = (a, b) => b.release_date.localeCompare(a.release_date);

export const CATEGORIES = [
  { key: 'popular', label: '인기 영화', filter: () => true, sort: byPopularity },
  { key: 'korean', label: '한국 영화', filter: (m) => m.original_language === 'ko', sort: byPopularity },
  { key: 'foreign', label: '외국 영화', filter: (m) => m.original_language !== 'ko', sort: byPopularity },
  { key: 'action', label: '액션 영화', filter: (m) => m.genre_ids.includes(28), sort: byRating },
  { key: 'horror', label: '공포 영화', filter: (m) => m.genre_ids.includes(27), sort: byRating },
];

export function getCategoryMeta(key) {
  return CATEGORIES.find((c) => c.key === key);
}

/** 홈 상단 히어로에 노출할 추천작 (인기 상위 5편) */
export async function getFeatured() {
  await delay();
  return [...MOCK_MOVIES].sort(byPopularity).slice(0, 5);
}

/** 카테고리별 영화 목록 */
export async function getCategory(key) {
  await delay();
  const meta = getCategoryMeta(key);
  if (!meta) return [];
  return MOCK_MOVIES.filter(meta.filter).sort(meta.sort);
}

/** 최신 개봉작 */
export async function getNewReleases() {
  await delay();
  return [...MOCK_MOVIES].sort(byRelease).slice(0, 12);
}

/** 제목(한글/원제) 검색 — 공백 무시, 대소문자 무시 */
export async function searchMovies(query) {
  await delay();
  const q = query.replace(/\s+/g, '').toLowerCase();
  if (!q) return [];
  return MOCK_MOVIES.filter((m) =>
    [m.title, m.original_title].some((t) => t.replace(/\s+/g, '').toLowerCase().includes(q))
  ).sort(byPopularity);
}

/** 상세 + 비슷한 영화(장르가 겹치는 작품) */
export async function getMovieDetail(id) {
  await delay(200);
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

/** "오늘 뭐 보지?" — 랜덤 1편 */
export async function getRandomMovie(excludeId) {
  const pool = MOCK_MOVIES.filter((m) => m.id !== excludeId);
  return pool[Math.floor(Math.random() * pool.length)];
}
