# Track — 영화 추천 웹

TMDB 영화 데이터를 기반으로 한 영화 검색·추천 웹 서비스입니다. React + Vite 로 리디자인했습니다.

## 실행

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # dist/ 에 배포용 빌드 생성
```

## 주요 기능

- 메인 배경 이미지 캐러셀 (자동 전환, 호버 시 일시정지)
- 인기 순위 / 최근 개봉작 / 한국 영화 / 액션 / 공포 가로 스크롤 섹션
- 카테고리 탭 (인기 · 한국 · 외국 · 액션 · 공포)
- 실시간 검색 (한글 제목 · 영문 원제, 공백 무시)
- 상세 모달: 줄거리, 출연진 사진, 비슷한 영화 / 모바일에서는 바텀시트
- "아무거나 추천" 랜덤 추천
- `?movie=ID` URL로 상세 화면 공유
- 반응형 (모바일 · 태블릿 · 데스크톱), 스켈레톤 로딩, reduced-motion 대응

## 구조

```
src/
  api/movies.js        # 데이터 접근 계층 (현재 목업 반환)
  data/movies.json     # TMDB에서 미리 받아둔 실제 영화 59편 (목업 데이터)
  data/genres.js       # 장르 ID → 한국어
  components/          # Header, Hero, CategoryTabs, MovieRow, MovieGrid, MovieCard, MovieModal, Poster
  hooks/useAsync.js
  utils/format.js
  App.jsx
  styles.css
```

## 실제 TMDB API로 전환하기

현재는 `src/api/movies.js` 가 `movies.json`(TMDB에서 미리 받아둔 실제 데이터)을 반환하고,
포스터·배경·배우 사진은 TMDB 이미지 서버(image.tmdb.org)에서 불러옵니다. 함수 이름·반환 형식이 TMDB 응답과 같으므로
이 파일의 함수 내부만 `fetch` 호출로 바꾸면 됩니다. API 키는 `.env` 에 `VITE_TMDB_API_KEY` 로 넣어주세요 (`.env.example` 참고).
이미지가 없거나 불러오지 못하면 제목만 적힌 빈 칸으로 대체됩니다.
