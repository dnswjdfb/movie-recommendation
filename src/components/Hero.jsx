import { useEffect, useState } from 'react';
import Poster from './Poster';
import { genreNames, rating, runtimeText, year } from '../utils/format';

const INTERVAL = 8000;
const pad = (n) => String(n).padStart(2, '0');

export default function Hero({ movies, loading, onSelect }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (!movies?.length || paused) return;
    const t = setTimeout(() => setIndex((i) => (i + 1) % movies.length), INTERVAL);
    return () => clearTimeout(t);
  }, [index, movies, paused]);

  if (loading || !movies?.length) {
    return <section className="hero hero--loading" aria-hidden="true" />;
  }

  const movie = movies[index];
  const go = (d) => setIndex((i) => (i + d + movies.length) % movies.length);

  return (
    <section className="hero" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
      {movies.map((m, i) => (
        <div key={m.id} className={`hero__bg ${i === index ? 'is-active' : ''}`} aria-hidden={i !== index}>
          <Poster movie={m} variant="backdrop" size="w1280" eager={i === 0} />
        </div>
      ))}
      <div className="hero__shade" />

      <div className="hero__inner container">
        <div className="hero__content" key={movie.id}>
          <p className="eyebrow">이번 주 많이 보는 영화</p>
          <h1 className="hero__title">{movie.title}</h1>
          <p className="hero__meta">
            <span className="score">★ {rating(movie.vote_average)}</span>
            <span>{year(movie.release_date)}</span>
            {movie.runtime > 0 && <span>{runtimeText(movie.runtime)}</span>}
            <span>{genreNames(movie.genre_ids, 2).join(' · ')}</span>
          </p>
          <p className="hero__overview">{movie.overview}</p>
          <button type="button" className="btn" onClick={() => onSelect(movie.id)}>
            자세히 보기
          </button>
        </div>

        <div className="hero__pager">
          <button type="button" className="arrow" onClick={() => go(-1)} aria-label="이전 영화">
            ←
          </button>
          <span className="hero__count">
            <b>{pad(index + 1)}</b> / {pad(movies.length)}
          </span>
          <button type="button" className="arrow" onClick={() => go(1)} aria-label="다음 영화">
            →
          </button>
        </div>
      </div>
    </section>
  );
}
