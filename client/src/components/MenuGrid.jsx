import React from 'react';
import { 
  Search, X, Grid, Utensils, Beef, Pizza, Cake, GlassWater, SearchCode 
} from 'lucide-react';
import MenuCard from './MenuCard';

const getCategoryIcon = (name) => {
  const lower = (name || '').toLowerCase();
  if (lower.includes('pizza')) return Pizza;
  if (lower.includes('drink') || lower.includes('beverage') || lower.includes('juice') || lower.includes('cocktail') || lower.includes('alcohol') || lower.includes('wine') || lower.includes('beer')) return GlassWater;
  if (lower.includes('dessert') || lower.includes('cake') || lower.includes('sweet') || lower.includes('ice cream') || lower.includes('pastry')) return Cake;
  if (lower.includes('meat') || lower.includes('beef') || lower.includes('steak') || lower.includes('chicken') || lower.includes('burger') || lower.includes('mains')) return Beef;
  return Utensils; // fallback
};

export default function MenuGrid({ 
  items, 
  categories = [],
  activeCategory, 
  setActiveCategory, 
  searchQuery, 
  setSearchQuery, 
  onCustomize 
}) {
  
  // Get active categories list (either passed from DB, or fallback to static list if empty)
  const navCategories = React.useMemo(() => {
    const allCategory = { id: 'all', name: 'All Menu', icon: Grid };
    
    if (categories && categories.length > 0) {
      const dynamicCats = categories.map(cat => {
        const catSlug = cat.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
        return {
          id: catSlug,
          name: cat.name,
          icon: getCategoryIcon(cat.name)
        };
      });
      return [allCategory, ...dynamicCats];
    }
    
    return [
      allCategory,
      { id: 'appetizers', name: 'Appetizers', icon: Utensils },
      { id: 'mains', name: 'Mains', icon: Beef },
      { id: 'pizzas', name: 'Pizzas', icon: Pizza },
      { id: 'desserts', name: 'Desserts', icon: Cake },
      { id: 'drinks', name: 'Beverages', icon: GlassWater },
    ];
  }, [categories]);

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
          {navCategories.map(cat => {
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
