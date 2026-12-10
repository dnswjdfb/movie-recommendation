import { GENRES } from '../data/genres';

export const year = (date) => (date ? date.slice(0, 4) : '미정');

export const genreNames = (ids = [], limit = 3) =>
  ids.slice(0, limit).map((id) => GENRES[id]).filter(Boolean);

export const runtimeText = (min) => {
  if (!min) return null;
  const h = Math.floor(min / 60);
  const m = min % 60;
  return h ? `${h}시간 ${m}분` : `${m}분`;
};

export const rating = (v) => (v ? v.toFixed(1) : '-');

export const imageUrl = (path, size = 'w342') =>
  path ? `https://image.tmdb.org/t/p/${size}${path}` : null;
