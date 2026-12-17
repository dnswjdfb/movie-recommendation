import MovieCard, { CardSkeleton } from './MovieCard';

export default function MovieGrid({ movies, loading, onSelect, empty }) {
  if (!loading && movies?.length === 0) {
    return (
      <div className="empty">
        <p className="empty__title">{empty?.title ?? '결과가 없습니다'}</p>
        {empty?.desc && <p className="empty__desc">{empty.desc}</p>}
      </div>
    );
  }

  return (
    <div className="grid">
      {loading
        ? Array.from({ length: 12 }, (_, i) => <CardSkeleton key={i} />)
        : movies.map((m) => <MovieCard key={m.id} movie={m} onSelect={onSelect} />)}
    </div>
  );
}
