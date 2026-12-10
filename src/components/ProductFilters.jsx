import { useDispatch, useSelector } from 'react-redux';
import { Search, RotateCcw, SlidersHorizontal } from 'lucide-react';
import {
  selectCategories,
  selectProductsFilters,
  setCategory,
  setSearchQuery,
  setSortBy,
  setMinRating,
  setMaxPrice,
  resetFilters,
} from '../features/products/productsSlice';

export default function ProductFilters({ totalShown, totalAvailable }) {
  const dispatch = useDispatch();
  const categories = useSelector(selectCategories);
  const filters = useSelector(selectProductsFilters);

  return (
    <section className="filters-panel">
      <div className="filters-top">
        <div className="search-box">
          <Search size={17} className="search-icon" />
          <input
            type="text"
            placeholder="Search products by title, category, or keyword..."
            value={filters.searchQuery}
            onChange={(e) => dispatch(setSearchQuery(e.target.value))}
          />
        </div>

        <div className="filter-controls">
          <div className="control-group">
            <label htmlFor="sort-select">Sort</label>
            <select
              id="sort-select"
              value={filters.sortBy}
              onChange={(e) => dispatch(setSortBy(e.target.value))}
            >
              <option value="featured">Featured</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="rating-desc">Highest Rated</option>
              <option value="title-asc">Name: A to Z</option>
            </select>
          </div>

          <div className="control-group">
            <label htmlFor="rating-select">Min Rating</label>
            <select
              id="rating-select"
              value={filters.minRating}
              onChange={(e) => dispatch(setMinRating(e.target.value))}
            >
              <option value={0}>All Ratings</option>
              <option value={3}>3.0+ Stars</option>
              <option value={4}>4.0+ Stars</option>
              <option value={4.5}>4.5+ Stars</option>
            </select>
          </div>

          <div className="control-group price-range">
            <label htmlFor="price-slider">Max Price: ${filters.maxPrice}</label>
            <input
              id="price-slider"
              type="range"
              min="25"
              max="1200"
              step="25"
              value={filters.maxPrice}
              onChange={(e) => dispatch(setMaxPrice(e.target.value))}
            />
          </div>

          <button type="button" className="reset-btn" onClick={() => dispatch(resetFilters())}>
            <RotateCcw size={14} />
            <span>Reset</span>
          </button>
        </div>
      </div>

      <div className="filters-bottom">
        <div className="category-pills">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              className={`cat-pill ${filters.category === cat ? 'active' : ''}`}
              onClick={() => dispatch(setCategory(cat))}
            >
              {cat === 'all' ? 'All Categories' : cat}
            </button>
          ))}
        </div>
        <div className="result-count">
          <SlidersHorizontal size={14} />
          <span>
            Showing <strong>{totalShown}</strong> of <strong>{totalAvailable}</strong> products
          </span>
        </div>
      </div>
    </section>
  );
}
