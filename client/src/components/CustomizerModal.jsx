import React, { useState, useEffect } from 'react';
import { X, Lock, Plus, Minus, Check } from 'lucide-react';

export default function CustomizerModal({ item, onClose, onAdd, tableNo, setTableNo }) {
  if (!item) return null;

  // 1. LOCAL STATE INITIALIZATION
  const [quantity, setQuantity] = useState(1);
  const [excludedContents, setExcludedContents] = useState([]);
  const [selectedExtras, setSelectedExtras] = useState([]);
  const [preference, setPreference] = useState(
    item.preferences && item.preferences.options.length > 0
      ? item.preferences.options[0]
      : ''
  );
  const [specialNotes, setSpecialNotes] = useState('');

  // 2. PRICING CALCULATIONS
  const basePrice = item.price;
  const extrasSum = selectedExtras.reduce((sum, extra) => sum + extra.price, 0);
  const unitPrice = basePrice + extrasSum;
  const totalPrice = unitPrice * quantity;

  // Prevent background scrolling when modal is open
  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = '';
    };
  }, []);

  // 3. EVENT HANDLERS
  const handleQuantityChange = (amount) => {
    setQuantity(prev => Math.max(1, prev + amount));
  };

  const handleToggleIngredient = (ingredientId, isChecked) => {
    if (isChecked) {
      // Re-include ingredient
      setExcludedContents(prev => prev.filter(id => id !== ingredientId));
    } else {
      // Exclude ingredient
      setExcludedContents(prev => [...prev, ingredientId]);
    }
  };

  const handleToggleExtra = (extra) => {
    setSelectedExtras(prev => {
      const exists = prev.some(e => e.id === extra.id);
      if (exists) {
        return prev.filter(e => e.id !== extra.id);
      } else {
        return [...prev, extra];
      }
    });
  };

  const handleAddToCart = () => {
    const customizedItem = {
      menuItemId: item.id,
      name: item.name,
      image: item.image,
      quantity,
      unitPrice,
      excludedContents,
      selectedExtras,
      preference,
      specialNotes: specialNotes.trim()
    };
    onAdd(customizedItem);
  };

  // Clean tags (excluding spicy flags)
  const cleanTags = item.tags ? item.tags.filter(tag => !tag.startsWith('Spicy')) : [];

  return (
    <div className="modal-backdrop" onClick={(e) => e.target.className === 'modal-backdrop' && onClose()}>
      <div className="modal-card">
        
        {/* Mobile Swipe Bar Handle */}
        <div className="modal-drag-handle"></div>

        {/* Scrollable Modal Container */}
        <div className="modal-body-scroll">
          
          {/* Image & Tags Banner */}
          <div className="modal-image-wrapper">
            <img src={item.image} alt={item.name} />
            <button className="modal-close-btn" onClick={onClose} aria-label="Close customizer">
              <X />
            </button>
            <div className="modal-image-overlay"></div>
            {cleanTags.length > 0 && (
              <div className="modal-tags-container">
                {cleanTags.map((tag, idx) => (
                  <span key={idx}>{tag}</span>
                ))}
              </div>
            )}
          </div>

          {/* Dish Header Info */}
          <div className="modal-header-info">
            <h2>{item.name}</h2>
            <div className="modal-item-pricing">
              <span className="base-price">₹{basePrice.toFixed(2)}</span>
            </div>
            <p>{item.description}</p>
          </div>

          {/* SECTION: Select Contents (Default ingredients switches) */}
          {item.contents && item.contents.length > 0 && (
            <div className="customizer-section">
              <div className="section-title-wrapper">
                <h3>Select Contents</h3>
                <span className="section-subtitle">Toggle default ingredients to include or remove</span>
              </div>
              <div className="ingredients-list">
                {item.contents.map(ing => {
                  const isExcluded = excludedContents.includes(ing.id);
                  if (ing.removable) {
                    return (
                      <div key={ing.id} className={`toggle-item ${isExcluded ? 'excluded' : ''}`}>
                        <div className="toggle-label-group">
                          <label className="toggle-label" htmlFor={`toggle-${ing.id}`}>
                            {ing.name}
                          </label>
                          <span className={`toggle-status-badge ${isExcluded ? 'excluded-badge' : 'included-badge'}`}>
                            {isExcluded ? 'Excluded' : 'Included'}
                          </span>
                        </div>
                        <label className="switch-container">
                          <input 
                            type="checkbox" 
                            id={`toggle-${ing.id}`}
                            checked={!isExcluded}
                            onChange={(e) => handleToggleIngredient(ing.id, e.target.checked)}
                          />
                          <span className="slider-switch"></span>
                        </label>
                      </div>
                    );
                  } else {
                    return (
                      <div key={ing.id} className="toggle-item">
                        <div className="toggle-label-group">
                          <span className="toggle-label">{ing.name}</span>
                        </div>
                        <span className="locked-indicator">
                          <Lock /> Essential
                        </span>
                      </div>
                    );
                  }
                })}
              </div>
            </div>
          )}

          {/* SECTION: Premium Extras (Checkboxes add-ons) */}
          {item.extras && item.extras.length > 0 && (
            <div className="customizer-section">
              <div className="section-title-wrapper">
                <h3>Enhance Your Dish</h3>
                <span className="section-subtitle">Add luxurious optional extras</span>
              </div>
              <div className="extras-list">
                {item.extras.map(extra => {
                  const isChecked = selectedExtras.some(e => e.id === extra.id);
                  return (
                    <div 
                      key={extra.id} 
                      className={`checkbox-item ${isChecked ? 'checked' : ''}`}
                      onClick={() => handleToggleExtra(extra)}
                    >
                      <div className="checkbox-label-group">
                        <span className="custom-checkbox">
                          <Check />
                        </span>
                        <span className="checkbox-name">{extra.name}</span>
                      </div>
                      <span className="checkbox-price">+₹{extra.price.toFixed(2)}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* SECTION: Cooking / Preparation Preferences (Radios) */}
          {item.preferences && item.preferences.options.length > 0 && (
            <div className="customizer-section">
              <div className="section-title-wrapper">
                <h3>{item.preferences.title}</h3>
                <span className="section-subtitle">Choose your preferred preparation option</span>
              </div>
              <div className="preferences-list">
                {item.preferences.options.map(opt => {
                  const isSelected = preference === opt;
                  return (
                    <div 
                      key={opt}
                      className={`radio-item ${isSelected ? 'selected' : ''}`}
                      onClick={() => setPreference(opt)}
                    >
                      <span className="custom-radio"></span>
                      <span className="radio-label">{opt}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* SECTION: Table Number Dropdown */}
          <div className="customizer-section">
            <div className="section-title-wrapper">
              <h3>Select Your Table</h3>
              <span className="section-subtitle">Choose the table number for your order service</span>
            </div>
            <div className="dropdown-wrapper">
              <select 
                className="custom-dropdown" 
                value={tableNo} 
                onChange={(e) => setTableNo(e.target.value)}
              >
                {Array.from({ length: 20 }, (_, i) => {
                  const num = String(i + 1).padStart(2, '0');
                  const optionVal = `Table ${num}`;
                  return (
                    <option key={num} value={optionVal}>
                      Table {num}
                    </option>
                  );
                })}
              </select>
            </div>
          </div>

          {/* SECTION: Special Instructions Note */}
          <div className="customizer-section">
            <div className="section-title-wrapper">
              <h3>Special Instructions</h3>
              <span className="section-subtitle">Allergies? Dietary preferences? Let the chef know.</span>
            </div>
            <textarea 
              rows="3" 
              placeholder="e.g. Allergy to garlic, extra napkins..."
              value={specialNotes}
              onChange={(e) => setSpecialNotes(e.target.value)}
            />
          </div>

        </div>

        {/* Modal Sticky Footer Controls */}
        <footer className="modal-footer">
          <div className="quantity-controller">
            <button 
              className="qty-btn" 
              onClick={() => handleQuantityChange(-1)}
              aria-label="Decrease quantity"
            >
              <Minus />
            </button>
            <span className="qty-val">{quantity}</span>
            <button 
              className="qty-btn" 
              onClick={() => handleQuantityChange(1)}
              aria-label="Increase quantity"
            >
              <Plus />
            </button>
          </div>
          <button className="modal-add-btn" onClick={handleAddToCart}>
            <span className="btn-text">Add to Order</span>
            <span className="btn-price">₹{totalPrice.toFixed(2)}</span>
          </button>
        </footer>

      </div>
    </div>
  );
}
