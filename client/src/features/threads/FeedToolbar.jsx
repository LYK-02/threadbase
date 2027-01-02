import { useId, useRef } from 'react';
import { Button } from '../../shared/ui/Button';

export function FeedToolbar({
  query,
  sort,
  activeTag,
  tags = [],
  onFieldChange,
  onTagToggle,
  onReset,
  hasActiveFilters = false,
  resultCount = null,
}) {
  const inputRef = useRef(null);
  const searchInputId = useId();

  const handleClearQuery = () => {
    onFieldChange?.({
      currentTarget: { name: 'query', value: '' },
      target: { name: 'query', value: '' },
    });
    inputRef.current?.focus();
  };

  return (
    <div className="toolbar" role="search" aria-label="Filter threads">
      <div className="toolbar__search-row">
        <div className="search-field">
          <label htmlFor={searchInputId} className="sr-only">
            Search threads
          </label>
          <svg
            className="search-field__icon"
            viewBox="0 0 24 24"
            width="16"
            height="16"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.5-3.5" />
          </svg>
          <input
            id={searchInputId}
            ref={inputRef}
            type="search"
            name="query"
            className="search-field__input"
            value={query}
            onChange={onFieldChange}
            placeholder="Search titles, topics, or authors..."
          />
          {query ? (
            <button
              type="button"
              className="search-field__clear"
              aria-label="Clear search"
              onClick={handleClearQuery}
            >
              <svg
                className="search-field__clear-icon"
                viewBox="0 0 24 24"
                width="14"
                height="14"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M18 6 6 18" />
                <path d="m6 6 12 12" />
              </svg>
            </button>
          ) : null}
        </div>
      </div>

      {tags.length > 0 ? (
        <div className="tag-strip" role="group" aria-label="Filter by topic tag">
          <button
            type="button"
            name="tag"
            value=""
            className={`tag-pill${activeTag === '' ? ' tag-pill--active' : ''}`}
            aria-pressed={activeTag === ''}
            onClick={onFieldChange}
          >
            All Topics
          </button>
          {tags.map((item) => {
            const isActive = activeTag === item.slug;
            return (
              <button
                key={item.slug}
                type="button"
                name="tag"
                value={item.slug}
                className={`tag-pill${isActive ? ' tag-pill--active' : ''}`}
                aria-pressed={isActive}
                onClick={onTagToggle ? () => onTagToggle(item.slug) : onFieldChange}
              >
                <span>#{item.name}</span>
                <span className="tag-pill__count">{item.count}</span>
              </button>
            );
          })}
        </div>
      ) : null}

      <div className="toolbar__controls">
        {typeof resultCount === 'number' ? (
          <span className="toolbar__count" aria-live="polite">
            {resultCount} {resultCount === 1 ? 'thread' : 'threads'}
          </span>
        ) : (
          <span />
        )}

        <div className="toolbar__controls-right">
          <div className="segmented" role="group" aria-label="Sort threads">
            <button
              type="button"
              name="sort"
              value="new"
              className={`segmented__btn${sort === 'new' ? ' segmented__btn--active' : ''}`}
              aria-pressed={sort === 'new'}
              onClick={onFieldChange}
            >
              New
            </button>
            <button
              type="button"
              name="sort"
              value="top"
              className={`segmented__btn${sort === 'top' ? ' segmented__btn--active' : ''}`}
              aria-pressed={sort === 'top'}
              onClick={onFieldChange}
            >
              Top
            </button>
          </div>

          <Button variant="ghost" size="sm" onClick={onReset} disabled={!hasActiveFilters}>
            Reset
          </Button>
        </div>
      </div>
    </div>
  );
}
