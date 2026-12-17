import { useCallback, useEffect, useState } from 'react';
import Header from './components/Header';
import Hero from './components/Hero';
import MovieRow from './components/MovieRow';
import MovieGrid from './components/MovieGrid';
import MovieModal from './components/MovieModal';
import { useAsync } from './hooks/useAsync';
import {
  getCategory,
  getCategoryMeta,
  getFeatured,
  getNewReleases,
  getTodayMovie,
  searchMovies,
} from './api/movies';

function useDebounced(value, ms = 300) {
  const [v, setV] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setV(value), ms);
    return () => clearTimeout(t);
  }, [value, ms]);
  return v;
}

function HomeView({ onSelect, onCategory }) {
  const featured = useAsync(getFeatured, []);
  const fresh = useAsync(getNewReleases, []);
  const popular = useAsync(() => getCategory('popular'), []);
  const korean = useAsync(() => getCategory('korean'), []);
  const action = useAsync(() => getCategory('action'), []);
  const horror = useAsync(() => getCategory('horror'), []);

  return (
    <>
      <Hero movies={featured.data} loading={featured.loading} onSelect={onSelect} />
      <div className="container rows">
        <MovieRow
          title="인기 순위"
          movies={popular.data?.slice(0, 10)}
          loading={popular.loading}
          onSelect={onSelect}
          onMore={() => onCategory('popular')}
          ranked
        />
        <MovieRow title="최근 개봉작" movies={fresh.data} loading={fresh.loading} onSelect={onSelect} />
        <MovieRow
          title="한국 영화"
          movies={korean.data}
          loading={korean.loading}
          onSelect={onSelect}
          onMore={() => onCategory('korean')}
        />
        <MovieRow
          title="액션"
          movies={action.data}
          loading={action.loading}
          onSelect={onSelect}
          onMore={() => onCategory('action')}
        />
        <MovieRow
          title="공포"
          movies={horror.data}
          loading={horror.loading}
          onSelect={onSelect}
          onMore={() => onCategory('horror')}
        />
      </div>
    </>
  );
}

function CategoryView({ category, onSelect }) {
  const meta = getCategoryMeta(category);
  const { data, loading } = useAsync(() => getCategory(category), [category]);
  return (
    <div className="container page">
      <header className="page__head">
        <h1 className="page__title">{meta.label}</h1>
        {!loading && <p className="page__count">{data.length}편</p>}
      </header>
      <MovieGrid movies={data} loading={loading} onSelect={onSelect} />
    </div>
  );
}

function SearchView({ query, onSelect }) {
  const { data, loading } = useAsync(() => searchMovies(query), [query]);
  return (
    <div className="container page">
      <header className="page__head">
        <h1 className="page__title">“{query}” 검색 결과</h1>
        {!loading && <p className="page__count">{data.length}편</p>}
      </header>
      <MovieGrid
        movies={data}
        loading={loading}
        onSelect={onSelect}
        empty={{ title: '일치하는 영화가 없습니다', desc: '다른 제목이나 영어 원제로 검색해 보세요.' }}
      />
    </div>
  );
}

export default function App() {
  const [category, setCategory] = useState('home');
  const [query, setQuery] = useState('');
  // ?movie=ID 로 상세 모달을 바로 열 수 있게 URL과 동기화 (공유 링크용)
  const [selectedId, setSelectedId] = useState(() => {
    const id = Number(new URLSearchParams(window.location.search).get('movie'));
    return Number.isInteger(id) && id > 0 ? id : null;
  });
  const debouncedQuery = useDebounced(query.trim());

  useEffect(() => {
    const url = new URL(window.location.href);
    if (selectedId) url.searchParams.set('movie', selectedId);
    else url.searchParams.delete('movie');
    window.history.replaceState(null, '', url);
  }, [selectedId]);


  // 오늘의 영화 id — 상세 창에 '오늘의 영화' 표시용
  const { data: todayMovie } = useAsync(getTodayMovie, []);
  const openMovie = useCallback((id) => setSelectedId(id), []);
  const goCategory = useCallback(
    (key) => {
      // '오늘의 영화'는 화면을 바꾸지 않고 오늘 고른 영화의 상세 창을 엽니다
      if (key === 'today') {
        if (todayMovie) openMovie(todayMovie.id);
        return;
      }
      setQuery('');
      setCategory(key);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [todayMovie, openMovie]
  );

  const closeModal = useCallback(() => setSelectedId(null), []);

  const isSearching = debouncedQuery.length > 0;
  const isHome = !isSearching && category === 'home';

  return (
    <div className={`app ${isHome ? 'app--home' : ''}`}>
      <Header
        query={query}
        onQueryChange={setQuery}
        category={category}
        onCategory={goCategory}
        searching={isSearching}
      />

      <main className="main">
        {isSearching ? (
          <SearchView query={debouncedQuery} onSelect={setSelectedId} />
        ) : isHome ? (
          <HomeView onSelect={openMovie} onCategory={goCategory} />
        ) : (
          <CategoryView category={category} onSelect={setSelectedId} />
        )}
      </main>

      <footer className="footer">
        <div className="container footer__inner">
          <span className="logo logo--footer">TRACK</span>
          <p>영화 정보와 이미지 제공: TMDB. This product uses the TMDB API but is not endorsed or certified by TMDB.</p>
        </div>
      </footer>

      {selectedId && <MovieModal
          movieId={selectedId}
          isToday={selectedId === todayMovie?.id}
          onClose={closeModal} onSelect={setSelectedId} />}
    </div>
  );
}
