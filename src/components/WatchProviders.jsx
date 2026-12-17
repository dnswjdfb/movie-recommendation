import { useAsync } from '../hooks/useAsync';
import { getWatchProviders } from '../api/movies';

const GROUPS = [
  ['stream', '구독'],
  ['rent', '대여'],
  ['buy', '구매'],
];

/** 어디서 볼 수 있나요 — 한국 OTT 제공처 (TMDB · JustWatch 제공) */
export default function WatchProviders({ movieId }) {
  const { data, loading, error } = useAsync(() => getWatchProviders(movieId), [movieId]);

  return (
    <section className="modal__section">
      <h3 className="section-label">어디서 볼 수 있나요</h3>
      {loading ? (
        <div className="providers">
          {[0, 1, 2].map((i) => (
            <span key={i} className="skeleton provider__skeleton" />
          ))}
        </div>
      ) : error ? (
        <p className="providers__empty">OTT 정보를 불러오지 못했어요.</p>
      ) : !data ? (
        <p className="providers__empty">지금은 국내 OTT에서 볼 수 있는 곳이 없어요.</p>
      ) : (
        <>
          <div className="providers">
            {GROUPS.filter(([k]) => data[k].length).map(([k, label]) => (
              <div key={k} className="providers__group">
                <span className="providers__label">{label}</span>
                <ul className="providers__list">
                  {data[k].map((p) => (
                    <li key={p.id} className="provider" title={p.name}>
                      {p.logo ? <img src={p.logo} alt="" loading="lazy" /> : <span>{p.name.slice(0, 1)}</span>}
                      <span className="provider__name">{p.name}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <p className="providers__note">
            제공 정보: JustWatch ·{' '}
            <a href={data.link} target="_blank" rel="noreferrer">
              전체 보기 ↗
            </a>
          </p>
        </>
      )}
    </section>
  );
}
