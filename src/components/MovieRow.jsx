import { useRef } from 'react';
import MovieCard, { CardSkeleton } from './MovieCard';

/** 가로 스크롤 줄. 데스크톱에서는 좌우 화살표, 모바일에서는 스와이프. */
export default function MovieRow({ title, movies, loading, onSelect, onMore, ranked = false }) {
  const trackRef = useRef(null);

  const scroll = (dir) => {
    const el = trackRef.current;
    if (el) el.scrollBy({ left: dir * el.clientWidth * 0.8, behavior: 'smooth' });
  };

  return (
    <section className="row">
      <header className="row__head">
        <h2 className="row__title">{title}</h2>
        <div className="row__actions">
          {onMore && (
            <button type="button" className="text-btn text-btn--small" onClick={onMore}>
              더보기
            </button>
          )}
          <button type="button" className="arrow arrow--small" onClick={() => scroll(-1)} aria-label="이전">
            ←
          </button>
          <button type="button" className="arrow arrow--small" onClick={() => scroll(1)} aria-label="다음">
            →
          </button>
        </div>
      </header>
      <div className={`row__track ${ranked ? 'row__track--ranked' : ''}`} ref={trackRef}>
        {loading
          ? Array.from({ length: 8 }, (_, i) => <CardSkeleton key={i} />)
          : movies?.map((m, i) => (
              <MovieCard key={m.id} movie={m} onSelect={onSelect} rank={ranked ? i + 1 : undefined} />
            ))}
      </div>
    </section>
  );
}
