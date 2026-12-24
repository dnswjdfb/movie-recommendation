// Vercel 서버리스 함수: 화면의 /tmdb/... 요청에 TMDB API 키를 붙여 넘깁니다.
// 키는 Vercel 환경변수 TMDB_API_KEY 에만 두므로 브라우저·GitHub 에 드러나지 않습니다.
// 개발 중에는 vite.config.js 의 프록시가 같은 일을 합니다.

// 화면에서 쓰는 요청만 허용 (아무 TMDB 주소나 대신 불러 주는 공개 프록시가 되지 않게)
const ALLOWED = new RegExp(
  '^(' +
    [
      'movie/\\d+', // 상세 (+ 출연진·추천작)
      'movie/\\d+/(watch/providers|videos)', // OTT 제공처, 예고편
      'movie/(popular|now_playing|top_rated|upcoming)', // 목록
      'discover/movie', // 장르·언어별 목록
      'search/movie', // 검색
    ].join('|') +
    ')$'
);
const ALLOWED_PARAMS = new Set([
  'language',
  'region',
  'page',
  'query',
  'include_adult',
  'append_to_response',
  'sort_by',
  'with_genres',
  'with_original_language',
  'vote_count.gte',
]);

export default async function handler(req, res) {
  const key = process.env.TMDB_API_KEY;
  if (!key) return res.status(500).json({ error: 'TMDB_API_KEY 환경변수가 없습니다.' });

  const { path = '', ...query } = req.query;
  const p = (Array.isArray(path) ? path.join('/') : path).replace(/^\/+|\/+$/g, '');
  if (!ALLOWED.test(p)) return res.status(404).json({ error: 'not found' });

  const url = new URL(`https://api.themoviedb.org/3/${p}`);
  for (const [k, v] of Object.entries(query)) {
    if (ALLOWED_PARAMS.has(k)) url.searchParams.set(k, Array.isArray(v) ? v[0] : v);
  }
  url.searchParams.set('api_key', key);

  try {
    const r = await fetch(url);
    const body = await r.text();
    res.setHeader('Content-Type', r.headers.get('content-type') || 'application/json');
    if (r.ok) res.setHeader('Cache-Control', 's-maxage=3600, stale-while-revalidate=86400');
    return res.status(r.status).send(body);
  } catch {
    return res.status(502).json({ error: 'TMDB 요청 실패' });
  }
}
