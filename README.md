# Track — 영화 추천 웹

TMDB 영화 데이터를 기반으로 한 영화 검색·추천 웹 서비스입니다. React + Vite 로 리디자인했습니다.

## 실행

```bash
npm install
cp .env.example .env   # TMDB_API_KEY 입력 (OTT 정보·예고편에 필요)
npm run dev      # http://localhost:5173
npm run build    # dist/ 에 배포용 빌드 생성
```

## 주요 기능

- 메인 배경 이미지 캐러셀 (자동 전환, 호버 시 일시정지)
- 인기 순위 / 최근 개봉작 / 한국 영화 / 액션 / 공포 가로 스크롤 섹션
- 카테고리 탭 (인기 · 한국 · 외국 · 액션 · 공포)
- 실시간 검색 (한글 제목 · 영문 원제, 공백 무시)
- 상세 모달: 줄거리, 출연진 사진, 비슷한 영화 / 모바일에서는 바텀시트
- 오늘의 영화 (상단 메뉴): 누르면 그날의 영화 상세 창이 열림. 평점 7점 이상 작품 중 날짜마다 한 편 (같은 날에는 같은 영화)
- 어디서 볼 수 있나요: 국내 OTT 제공처를 구독·대여·구매로 나눠 로고와 함께 표시 (TMDB · JustWatch 실시간 정보)
- 예고편 보기: 상세 화면 위쪽에서 유튜브 예고편 재생 (한국어 예고편 우선, 없으면 영어)
- `?movie=ID` URL로 상세 화면 공유
- 반응형 (모바일 · 태블릿 · 데스크톱), 스켈레톤 로딩, reduced-motion 대응

## 구조

```
src/
  api/movies.js        # 데이터 접근 계층 (TMDB 실시간)
  data/movies.json     # TMDB 요청 실패 시 쓰는 예비 데이터 59편
  data/genres.js       # 장르 ID → 한국어
  components/          # Header, Hero, CategoryTabs, MovieRow, MovieGrid, MovieCard, MovieModal, Poster
  hooks/useAsync.js
  utils/format.js
  App.jsx
  styles.css
```

## TMDB API 키

OTT 제공처와 예고편은 TMDB API를 실시간으로 부릅니다. 키는 `.env`의 `TMDB_API_KEY`에 넣습니다.

- 화면은 `/tmdb/...`로 요청하고, 서버 쪽에서 키를 붙여 TMDB로 넘깁니다.
  - 개발·미리보기: `vite.config.js`의 프록시
  - Vercel 배포: `api/tmdb.js` 서버리스 함수 (`vercel.json`이 `/tmdb/*`를 이 함수로 연결)
- 그래서 키가 브라우저로 내려가는 코드(`dist/`)와 GitHub에 들어가지 않습니다.
- 키가 없거나 요청이 실패하면 OTT 칸에 안내 문구만 나오고 예고편 버튼은 숨겨집니다.

## Vercel 배포

1. Vercel에서 이 GitHub 저장소를 가져옵니다 (Framework: Vite, 빌드 `npm run build`, 출력 `dist`).
2. Settings → Environment Variables에 `TMDB_API_KEY`를 추가합니다.
3. 배포하면 OTT 제공처와 예고편도 동작합니다.

## 데이터

목록·검색·상세·오늘의 영화를 모두 TMDB API에서 실시간으로 불러옵니다 (한국어 · 한국 지역 기준).

- 인기/외국 영화: `/movie/popular`, 한국 영화: `/discover/movie?with_original_language=ko`
- 액션·공포: `/discover/movie?with_genres=…`, 최근 개봉작: `/movie/now_playing`
- 검색: `/search/movie`, 상세: `/movie/{id}?append_to_response=credits,recommendations,similar`
- TMDB 요청이 실패하면 미리 받아둔 `src/data/movies.json`(59편)으로 대신 보여 줍니다.
