import React from 'react';
import { 
  Search, X, Grid, Utensils, Beef, Pizza, Cake, GlassWater, SearchCode 
} from 'lucide-react';
import MenuCard from './MenuCard';

const CATEGORIES = [
  { id: 'all', name: 'All Menu', icon: Grid },
  { id: 'appetizers', name: 'Appetizers', icon: Utensils },
  { id: 'mains', name: 'Mains', icon: Beef },
  { id: 'pizzas', name: 'Pizzas', icon: Pizza },
  { id: 'desserts', name: 'Desserts', icon: Cake },
  { id: 'drinks', name: 'Beverages', icon: GlassWater },
];

export default function MenuGrid({ 
  items, 
  activeCategory, 
  setActiveCategory, 
  searchQuery, 
  setSearchQuery, 
  onCustomize 
}) {
  
  // Filter items dynamically
  const filteredItems = items.filter(item => {
    const matchesCategory = activeCategory === 'all' || item.category === activeCategory;
    const matchesSearch = 
      item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.category.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <>
      {/* Search Input Bar */}
      <div className="search-filter-wrapper">
        <div className="search-bar-container">
          <Search className="search-icon" />
          <input 
            type="text" 
            placeholder="Search truffle, pizza, cocktails..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            aria-label="Search Menu"
          />
          {searchQuery && (
            <button 
              className="clear-search-btn" 
              onClick={() => setSearchQuery('')}
              aria-label="Clear Search"
            >
              <X />
            </button>
          )}
        </div>
      </div>

      {/* Sticky Categories Bar */}
      <nav className="categories-nav-container">
        <div className="categories-nav">
          {CATEGORIES.map(cat => {
            const Icon = cat.icon;
            const isActive = activeCategory === cat.id;
            return (
              <button
                key={cat.id}
                className={`category-btn ${isActive ? 'active' : ''}`}
                onClick={() => setActiveCategory(cat.id)}
              >
                <Icon />
                <span>{cat.name}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Grid of Cards */}
      <section className="menu-grid-section">
        {filteredItems.length > 0 ? (
          <div className="menu-grid">
            {filteredItems.map(item => (
              <MenuCard 
                key={item.id} 
                item={item} 
                onCustomize={onCustomize} 
              />
            ))}
          </div>
        ) : (
          <div className="no-results-card">
            <SearchCode />
            <h3>No delicacies found</h3>
            <p>Try refining your search or choosing a different category.</p>
          </div>
        )}
      </section>
    </>
  );
}
