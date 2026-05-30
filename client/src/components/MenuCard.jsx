import React from 'react';
import { Plus } from 'lucide-react';

export default function MenuCard({ item, onCustomize }) {
  // Grab the first tag for overlay display if available
  const activeTag = item.tags && item.tags.length > 0 ? item.tags[0] : null;

  return (
    <div className="menu-card" onClick={() => onCustomize(item)}>
      <div className="menu-card-image-wrapper">
        <img src={item.image} alt={item.name} loading="lazy" />
        <div className="menu-card-overlay"></div>
        {activeTag && <span className="menu-card-tag">{activeTag}</span>}
      </div>
      <div className="menu-card-details">
        <div className="menu-card-header">
          <h3>{item.name}</h3>
          <span className="menu-card-price">${item.price.toFixed(2)}</span>
        </div>
        <p class="menu-card-description">{item.description}</p>
        <div className="menu-card-footer">
          <div className="menu-card-dietary-badge">
            <span>{item.category.charAt(0).toUpperCase() + item.category.slice(1)}</span>
          </div>
          <button className="menu-card-action-btn" aria-label={`Customize ${item.name}`}>
            <span>Customize</span>
            <Plus />
          </button>
        </div>
      </div>
    </div>
  );
}
