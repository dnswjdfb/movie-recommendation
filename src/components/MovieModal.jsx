import { useEffect, useRef, useState } from 'react';
import Poster from './Poster';
import { useAsync } from '../hooks/useAsync';
import { getMovieDetail, getTrailer } from '../api/movies';
import WatchProviders from './WatchProviders';
import { genreNames, imageUrl, rating, runtimeText } from '../utils/format';

export default function MovieModal({ movieId, isToday, onClose, onSelect }) {
  const { data: movie, loading } = useAsync(() => getMovieDetail(movieId), [movieId]);
  const { data: trailer } = useAsync(() => getTrailer(movieId).catch(() => null), [movieId]);
  const [playing, setPlaying] = useState(false);
  const panelRef = useRef(null);

  // ESC로 닫기 + 배경 스크롤 잠금
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [onClose]);

  // 비슷한 영화로 이동하면 맨 위로
  useEffect(() => {
    panelRef.current?.scrollTo({ top: 0 });
    setPlaying(false);
  }, [movieId]);

  return (
    <div className="modal" onClick={onClose} role="presentation">
      <div
        className="modal__panel"
        role="dialog"
        aria-modal="true"
        aria-label={movie?.title ?? '영화 상세'}
        onClick={(e) => e.stopPropagation()}
        ref={panelRef}
      >
        <button type="button" className="modal__close" onClick={onClose} aria-label="닫기">
          ×
        </button>

        {!loading && !movie ? (
          <div className="empty">
            <p className="empty__title">영화 정보를 찾을 수 없습니다</p>
          </div>
        ) : loading ? (
          <div>
            <div className="skeleton modal__skeleton" />
            <div className="modal__body">
              <div className="skeleton skeleton--line" />
              <div className="skeleton skeleton--line skeleton--short" />
            </div>
          </div>
        ) : (
          <>
            {playing && trailer ? (
              <div className="modal__trailer">
                <iframe
                  src={`https://www.youtube-nocookie.com/embed/${trailer.key}?autoplay=1&rel=0`}
                  title={trailer.name}
                  allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
                  allowFullScreen
                />
              </div>
            ) : (
              <div className="modal__backdrop">
                <Poster movie={movie} variant="backdrop" eager />
              </div>
            )}

            <div className="modal__body">
              <div className="modal__head">
                <div className="modal__poster">
                  <Poster movie={movie} eager />
                </div>
                <div className="modal__info">
                  {isToday && <p className="modal__today">오늘의 영화 · {new Date().toLocaleDateString('ko-KR', { month: 'long', day: 'numeric' })}</p>}
                  <h2 className="modal__title">{movie.title}</h2>
                  {movie.original_title !== movie.title && <p className="modal__original">{movie.original_title}</p>}
                  <dl className="facts">
                    <div>
                      <dt>평점</dt>
                      <dd>
                        <span className="score">★ {rating(movie.vote_average)}</span>
                        <small> ({movie.vote_count.toLocaleString()})</small>
                      </dd>
                    </div>
                    <div>
                      <dt>개봉</dt>
                      <dd>{movie.release_date.replaceAll('-', '.')}</dd>
                    </div>
                    {movie.runtime > 0 && (
                      <div>
                        <dt>러닝타임</dt>
                        <dd>{runtimeText(movie.runtime)}</dd>
                      </div>
                    )}
                    <div>
                      <dt>장르</dt>
                      <dd>{genreNames(movie.genre_ids, 4).join(', ')}</dd>
                    </div>
                  </dl>
                  {trailer && (
                    <button type="button" className="trailer-btn" onClick={() => setPlaying((p) => !p)}>
                      {playing ? '■ 예고편 닫기' : '▶ 예고편 보기'}
                    </button>
                  )}
                </div>
              </div>

              {movie.tagline && <p className="modal__tagline">{movie.tagline}</p>}
              <p className="modal__overview">{movie.overview}</p>

              <WatchProviders movieId={movie.id} />

              {movie.cast.length > 0 && (
                <section className="modal__section">
                  <h3 className="section-label">출연</h3>
                  <ul className="cast">
                    {movie.cast.map((c) => (
                      <li key={c.id} className="cast__item">
                        <span className="cast__photo">
                          {c.profile_path ? (
                            <img src={imageUrl(c.profile_path, 'w185')} alt="" loading="lazy" />
                          ) : (
                            c.name.slice(0, 1)
                          )}
                        </span>
                        <span className="cast__name">{c.name}</span>
                        {c.character && <span className="cast__role">{c.character}</span>}
                      </li>
                    ))}
                  </ul>
                </section>
              )}

              {movie.similar.length > 0 && (
                <section className="modal__section">
                  <h3 className="section-label">비슷한 영화</h3>
                  <ul className="similar">
                    {movie.similar.map((m) => (
                      <li key={m.id}>
                        <button type="button" className="similar__item" onClick={() => onSelect(m.id)}>
                          <Poster movie={m} size="w185" />
                          <span className="similar__title">{m.title}</span>
                        </button>
                      </li>
                    ))}
                  </ul>
                </section>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
