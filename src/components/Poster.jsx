import { useState } from 'react';
import { imageUrl } from '../utils/format';

/**
 * TMDB 이미지. variant="backdrop" 이면 가로형 배경.
 * 이미지가 없거나 로딩에 실패하면 제목만 적힌 단색 칸을 보여줍니다.
 */
export default function Poster({ movie, variant = 'poster', size, eager = false }) {
  const [failed, setFailed] = useState(false);
  const isBackdrop = variant === 'backdrop';
  const src = imageUrl(isBackdrop ? movie.backdrop_path : movie.poster_path, size ?? (isBackdrop ? 'w1280' : 'w342'));

  if (!src || failed) {
    return (
      <div className={`poster poster--${variant} poster--empty`} role="img" aria-label={movie.title}>
        {!isBackdrop && <span>{movie.title}</span>}
      </div>
    );
  }

  return (
    <img
      className={`poster poster--${variant}`}
      src={src}
      alt={isBackdrop ? '' : `${movie.title} 포스터`}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      onError={() => setFailed(true)}
    />
  );
}
