import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

// TMDB 키는 .env 의 TMDB_API_KEY (VITE_ 접두사가 없어서 화면 코드·빌드 결과에 들어가지 않음).
// 화면은 /tmdb/... 로 요청하고, 개발·미리보기 서버가 키를 붙여 api.themoviedb.org 로 넘깁니다.
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const key = env.TMDB_API_KEY;
  if (!key) console.warn('[tmdb] .env 에 TMDB_API_KEY 가 없어 OTT·예고편 정보가 나오지 않아요.');

  const tmdb = {
    '/tmdb': {
      target: 'https://api.themoviedb.org',
      changeOrigin: true,
      rewrite: (path) => {
        const url = new URL(path.replace(/^\/tmdb/, '/3'), 'http://x');
        if (key) url.searchParams.set('api_key', key);
        return url.pathname + url.search;
      },
    },
  };
  return { plugins: [react()], server: { proxy: tmdb }, preview: { proxy: tmdb } };
});
