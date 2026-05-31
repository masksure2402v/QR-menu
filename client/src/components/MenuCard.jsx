import React from 'react';

export default function MenuCard({ item, onCustomize }) {
  return (
    <div className="menu-card" onClick={() => onCustomize(item)}>
      <div className="menu-card-image-wrapper">
        <img src={item.image} alt={item.name} loading="lazy" />
        <div className="menu-card-overlay"></div>
      </div>
      <div className="menu-card-details">
        <div className="menu-card-header">
          <h3>{item.name}</h3>
        </div>
        <p className="menu-card-description">{item.description}</p>
        <div className="menu-card-footer" style={{ justifyContent: 'flex-end' }}>
          <span className="menu-card-price">₹{item.price.toFixed(2)}</span>
        </div>
      </div>
    </div>
  );
}
