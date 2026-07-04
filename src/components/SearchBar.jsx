import React, { useState, useEffect, useRef } from 'react';
import { Search, X, Clock } from 'lucide-react';
import './SearchBar.css';

function SearchBar({ onSearch, searchHistory = [], onRemoveHistoryItem }) {
  const [query, setQuery] = useState('');
  const [showDropdown, setShowDropdown] = useState(false);
  const containerRef = useRef(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (query.trim()) {
      onSearch(query.trim());
      setShowDropdown(false);
    }
  };

  const handleSuggestionClick = (val) => {
    setQuery(val);
    onSearch(val);
    setShowDropdown(false);
  };

  const handleClear = () => {
    setQuery('');
  };

  return (
    <div className="search-bar-container" ref={containerRef}>
      <form className="search-bar" onSubmit={handleSubmit}>
        <div className="search-icon">
          <Search size={18} />
        </div>
        <input
          type="text"
          placeholder="Search for videos..."
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setShowDropdown(true);
          }}
          onFocus={() => setShowDropdown(true)}
          className="search-input"
        />
        {query && (
          <button
            type="button"
            className="clear-search-btn"
            onClick={handleClear}
            aria-label="Clear search"
          >
            <X size={16} />
          </button>
        )}
        <button type="submit" className="search-button">
          Search
        </button>
      </form>

      {showDropdown && searchHistory.length > 0 && (
        <div className="search-suggestions">
          {searchHistory
            .filter((item) => !query || item.toLowerCase().includes(query.toLowerCase()))
            .map((item, idx) => (
              <div key={idx} className="suggestion-item">
                <button
                  type="button"
                  className="suggestion-text-container"
                  onClick={() => handleSuggestionClick(item)}
                >
                  <span className="suggestion-icon"><Clock size={14} /></span>
                  <span>{item}</span>
                </button>
                {onRemoveHistoryItem && (
                  <button
                    type="button"
                    className="suggestion-remove-btn"
                    onClick={(e) => {
                      e.stopPropagation();
                      onRemoveHistoryItem(item);
                    }}
                  >
                    Remove
                  </button>
                )}
              </div>
            ))}
        </div>
      )}
    </div>
  );
}

export default SearchBar;
