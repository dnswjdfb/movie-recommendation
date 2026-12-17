import Poster from './Poster';
import { genreNames, rating, year } from '../utils/format';

export default function MovieCard({ movie, onSelect, rank }) {
  return (
    <button type="button" className="card" onClick={() => onSelect(movie.id)}>
      <div className="card__poster">
        <Poster movie={movie} />
        {rank && <span className="card__rank">{rank}</span>}
      </div>
      <div className="card__body">
        <h3 className="card__title">{movie.title}</h3>
        <p className="card__meta">
          <span className="card__score">{rating(movie.vote_average)}</span>
          <span>{year(movie.release_date)}</span>
          <span>{genreNames(movie.genre_ids, 1)[0]}</span>
        </p>
      </div>
    </button>
  );
}

export function CardSkeleton() {
  return (
    <div className="card card--skeleton" aria-hidden="true">
      <div className="card__poster skeleton" />
      <div className="card__body">
        <div className="skeleton skeleton--line" />
        <div className="skeleton skeleton--line skeleton--short" />
      </div>
    </div>
  );
}
