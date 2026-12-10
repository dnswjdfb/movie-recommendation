import { useEffect, useState } from 'react';
import { CATEGORIES } from '../api/movies';

const NAV = [{ key: 'home', label: '홈' }, ...CATEGORIES];

export default function Header({ query, onQueryChange, category, onCategory, onRandom, searching }) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header className={`header ${scrolled ? 'header--solid' : ''}`}>
      <div className="header__inner container">
        <button type="button" className="logo" onClick={() => onCategory('home')}>
          TRACK
        </button>

        <nav className="nav" aria-label="카테고리">
          {NAV.map((c) => (
            <button
              key={c.key}
              type="button"
              className={`nav__link ${!searching && category === c.key ? 'is-active' : ''}`}
              aria-current={!searching && category === c.key ? 'page' : undefined}
              onClick={() => onCategory(c.key)}
            >
              {c.label}
            </button>
          ))}
        </nav>

        <div className="header__tools">
          <form className="search" role="search" onSubmit={(e) => e.preventDefault()}>
            <svg className="search__icon" viewBox="0 0 24 24" aria-hidden="true">
              <circle cx="11" cy="11" r="6.5" />
              <path d="m20 20-4.2-4.2" />
            </svg>
            <input
              type="search"
              className="search__input"
              placeholder="제목 검색"
              value={query}
              onChange={(e) => onQueryChange(e.target.value)}
              aria-label="영화 검색"
            />
            {query && (
              <button type="button" className="search__clear" onClick={() => onQueryChange('')} aria-label="검색어 지우기">
                ×
              </button>
            )}
          </form>
          <button type="button" className="text-btn" onClick={onRandom}>
            아무거나 추천
          </button>
        </div>
      </div>
    </header>
  );
}
