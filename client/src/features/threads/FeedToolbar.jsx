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
}) {
  return (
    <div className="toolbar" role="search" aria-label="Filter threads">
      <div className="toolbar__row">
        <label className="search-field">
          <span className="sr-only">Search threads</span>
          <span className="search-field__icon" aria-hidden="true">
            /
          </span>
          <input
            type="search"
            name="query"
            className="search-field__input"
            value={query}
            onChange={onFieldChange}
            placeholder="Search titles, topics, or authors..."
          />
        </label>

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

        <Button
          variant="ghost"
          size="sm"
          onClick={onReset}
          disabled={!hasActiveFilters}
        >
          Reset
        </Button>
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
    </div>
  );
}
