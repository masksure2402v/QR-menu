import React, { useState, useEffect } from 'react';
import { Plus, Trash2, Info, FolderPlus, Utensils } from 'lucide-react';
import { 
  getMenuItems, addMenuItem, deleteMenuItem, 
  getCategories, addCategory, deleteCategory 
} from '../../data/orderStore';

export default function MenuManagement({ restaurantId }) {
  const [items, setItems] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  // Delicacy Form Fields State
  const [name, setName] = useState('');
  const [category, setCategory] = useState('');
  const [price, setPrice] = useState('');
  const [image, setImage] = useState('');
  const [description, setDescription] = useState('');
  const [essentialContentsInput, setEssentialContentsInput] = useState('');
  const [removableContentsInput, setRemovableContentsInput] = useState('');
  const [extrasInput, setExtrasInput] = useState('');

  // Category Form State
  const [newCategoryName, setNewCategoryName] = useState('');

  // Notifications State
  const [formError, setFormError] = useState('');
  const [formSuccess, setFormSuccess] = useState('');
  const [categorySuccess, setCategorySuccess] = useState('');
  const [categoryError, setCategoryError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchData();
  }, [restaurantId]);

  const fetchData = async () => {
    setLoading(true);
    const itemData = await getMenuItems(restaurantId);
    const catData = await getCategories(restaurantId);
    setItems(itemData);
    setCategories(catData);
    if (catData.length > 0) {
      const firstSlug = catData[0].name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
      setCategory(firstSlug);
    }
    setLoading(false);
  };

  const handleRegisterCategory = async (e) => {
    e.preventDefault();
    setCategoryError('');
    setCategorySuccess('');

    if (!newCategoryName.trim()) {
      setCategoryError('Category name cannot be empty.');
      return;
    }

    try {
      const res = await addCategory({
        restaurantId,
        name: newCategoryName.trim()
      });

      if (res && !res.error) {
        setCategorySuccess(`Created category: ${res.name}`);
        setNewCategoryName('');
        // Refresh categories
        const catData = await getCategories(restaurantId);
        setCategories(catData);
        if (catData.length > 0 && !category) {
          const firstSlug = catData[0].name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
          setCategory(firstSlug);
        }
      } else {
        throw new Error(res?.error || 'Failed to create category.');
      }
    } catch (err) {
      setCategoryError(err.message);
    }
  };

  const handleDeleteCategory = async (catId) => {
    if (window.confirm('Delete this category? Dynamic items under this category will stay, but their category tab will disappear from the menu.')) {
      const res = await deleteCategory(catId);
      if (res && res.success) {
        const catData = await getCategories(restaurantId);
        setCategories(catData);
      }
    }
  };

  const handleRegisterItem = async (e) => {
    e.preventDefault();
    setFormError('');
    setFormSuccess('');

    if (!name.trim()) {
      setFormError('Delicacy name is required.');
      return;
    }

    if (!category) {
      setFormError('Please select or register a category first.');
      return;
    }

    const priceNum = parseFloat(price);
    if (isNaN(priceNum) || priceNum <= 0) {
      setFormError('Please enter a valid price greater than 0.');
      return;
    }

    setSubmitting(true);

    try {
      // 1. Parse locked essential ingredients (removable: false)
      const essentialList = essentialContentsInput
        .split(',')
        .map(raw => raw.trim())
        .filter(Boolean)
        .map(ingName => ({
          id: ingName.toLowerCase().replace(/[^a-z0-9]+/g, '_'),
          name: ingName,
          removable: false,
          default: true
        }));

      // 2. Parse removable ingredients (removable: true)
      const removableList = removableContentsInput
        .split(',')
        .map(raw => raw.trim())
        .filter(Boolean)
        .map(ingName => ({
          id: ingName.toLowerCase().replace(/[^a-z0-9]+/g, '_'),
          name: ingName,
          removable: true,
          default: true
        }));

      // Combine both arrays
      const contents = [...essentialList, ...removableList];

      // 3. Parse optional add-on extras (Enhance Your Dish)
      const extras = extrasInput
        .split(',')
        .map(raw => raw.trim())
        .filter(Boolean)
        .map(extraStr => {
          const parts = extraStr.split(':');
          const extraName = parts[0]?.trim() || '';
          const extraPrice = parseFloat(parts[1]?.trim() || '0');
          return {
            id: extraName.toLowerCase().replace(/[^a-z0-9]+/g, '_'),
            name: extraName,
            price: isNaN(extraPrice) ? 0 : extraPrice
          };
        })
        .filter(ext => ext.name !== '');

      // 4. Register delicacy payload
      const payload = {
        restaurantId,
        name: name.trim(),
        price: priceNum,
        category,
        description: description.trim(),
        image: image.trim() || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&q=80&w=600',
        contents,
        extras
      };

      const result = await addMenuItem(payload);

      if (result && !result.error) {
        setFormSuccess(`Successfully registered ${result.name}!`);
        setName('');
        setPrice('');
        setImage('');
        setDescription('');
        setEssentialContentsInput('');
        setRemovableContentsInput('');
        setExtrasInput('');
        
        // Refresh items list
        const itemData = await getMenuItems(restaurantId);
        setItems(itemData);
      } else {
        throw new Error(result?.error || 'Failed to register delicacy.');
      }
    } catch (err) {
      setFormError(err.message || 'Failed to create item.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteItem = async (itemId) => {
    if (window.confirm('Delete this delicacy from your menu?')) {
      const res = await deleteMenuItem(itemId);
      if (res && res.success) {
        const itemData = await getMenuItems(restaurantId);
        setItems(itemData);
      } else {
        alert('Failed to delete item from database.');
      }
    }
  };

  return (
    <div className="admin-workspace-split menu-manager-split">
      
      {/* LEFT COLUMN: Categories & Add Delicacy Forms */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
        
        {/* SECTION A: Category Creator Console */}
        <section className="form-workspace-card" style={{ paddingBottom: '1.25rem' }}>
          <h2 className="workspace-heading">
            <FolderPlus style={{ width: 18, height: 18 }} />
            Create Menu Category
          </h2>
          <p className="form-helper-text">Add custom category tabs (e.g. Chef Specials, Artisan Drinks) before adding items.</p>

          <form onSubmit={handleRegisterCategory} className="creator-form" style={{ marginTop: '1rem' }}>
            {categoryError && (
              <div className="form-notification error-notification" style={{ padding: '8px 12px' }}>
                <Info style={{ width: 14, height: 14 }} />
                <span style={{ fontSize: '0.74rem' }}>{categoryError}</span>
              </div>
            )}
            {categorySuccess && (
              <div className="form-notification success-notification" style={{ padding: '8px 12px' }}>
                <Info style={{ width: 14, height: 14 }} />
                <span style={{ fontSize: '0.74rem' }}>{categorySuccess}</span>
              </div>
            )}

            <div className="form-group" style={{ marginBottom: '0.75rem' }}>
              <label htmlFor="category-name">New Category Name</label>
              <div style={{ display: 'flex', gap: '8px' }}>
                <input 
                  type="text" 
                  id="category-name"
                  placeholder="e.g. Sourdough Pizzas"
                  value={newCategoryName}
                  onChange={(e) => setNewCategoryName(e.target.value)}
                  style={{ flexGrow: 1 }}
                />
                <button type="submit" className="submit-register-btn" style={{ padding: '0 1rem', width: 'auto', marginTop: 0, whiteSpace: 'nowrap' }}>
                  Create
                </button>
              </div>
            </div>

            {/* List of current dynamic categories */}
            {categories.length > 0 && (
              <div style={{ marginTop: '1rem' }}>
                <span style={{ fontSize: '0.72rem', fontWeight: 600, color: 'var(--text-muted)', display: 'block', marginBottom: '6px' }}>
                  Dynamic Categories:
                </span>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                  {categories.map(cat => (
                    <span 
                      key={cat.id} 
                      className="meta-tag" 
                      style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', background: 'rgba(255,255,255,0.03)', padding: '4px 8px', borderRadius: '4px', fontSize: '0.7rem' }}
                    >
                      {cat.name}
                      <button 
                        type="button" 
                        onClick={() => handleDeleteCategory(cat.id)}
                        style={{ background: 'transparent', border: 'none', color: 'var(--accent-red)', cursor: 'pointer', padding: 0, display: 'flex', alignItems: 'center' }}
                        title={`Delete ${cat.name}`}
                      >
                        <Trash2 style={{ width: 10, height: 10 }} />
                      </button>
                    </span>
                  ))}
                </div>
              </div>
            )}
          </form>
        </section>

        {/* SECTION B: Delicacy Creator Form */}
        <section className="form-workspace-card">
          <h2 className="workspace-heading">
            <Plus style={{ width: 18, height: 18 }} />
            Register New Delicacy
          </h2>
          <p className="form-helper-text">Register a dynamic delicacy item and bind it to your created categories.</p>

          <form onSubmit={handleRegisterItem} className="creator-form" style={{ marginTop: '1rem' }}>
            
            {formError && (
              <div className="form-notification error-notification">
                <Info style={{ width: 16, height: 16 }} />
                <span>{formError}</span>
              </div>
            )}

            {formSuccess && (
              <div className="form-notification success-notification">
                <Plus style={{ width: 16, height: 16 }} />
                <span>{formSuccess}</span>
              </div>
            )}

            <div className="form-group-row">
              <div className="form-group">
                <label htmlFor="dish-name">Delicacy Name *</label>
                <input 
                  type="text" 
                  id="dish-name"
                  placeholder="e.g. Exotic Truffle Pasta"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="dish-price">Price (₹) *</label>
                <input 
                  type="number" 
                  id="dish-price"
                  step="0.01"
                  placeholder="e.g. 350.00"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="form-group-row">
              <div className="form-group">
                <label htmlFor="dish-category">Select Category *</label>
                <select 
                  id="dish-category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  required
                >
                  <option value="">-- Choose Category --</option>
                  {categories.map(cat => {
                    const catSlug = cat.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
                    return (
                      <option key={cat.id} value={catSlug}>{cat.name}</option>
                    );
                  })}
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="dish-image">Image URL</label>
                <input 
                  type="url" 
                  id="dish-image"
                  placeholder="https://images.unsplash.com/photo-..."
                  value={image}
                  onChange={(e) => setImage(e.target.value)}
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="dish-description">Description</label>
              <textarea 
                id="dish-description"
                rows="2"
                placeholder="Describe flavors, organic ingredients, or dietary callouts..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>

            {/* DUAL SELECT CONTENTS FIELDS */}
            <div className="form-group-row">
              <div className="form-group">
                <label htmlFor="dish-essential-contents" style={{ color: 'var(--gold-primary)', fontWeight: 600 }}>
                  Essential Contents (Locked)
                </label>
                <input 
                  type="text" 
                  id="dish-essential-contents"
                  placeholder="e.g. Handmade Sourdough, Asparagus"
                  value={essentialContentsInput}
                  onChange={(e) => setEssentialContentsInput(e.target.value)}
                />
                <span className="form-input-help">
                  Base ingredients (Diners CANNOT toggle these off).
                </span>
              </div>

              <div className="form-group">
                <label htmlFor="dish-removable-contents" style={{ color: 'var(--gold-primary)', fontWeight: 600 }}>
                  Toggleable Contents (Optional)
                </label>
                <input 
                  type="text" 
                  id="dish-removable-contents"
                  placeholder="e.g. Cheese, Truffle Mayo, Onions"
                  value={removableContentsInput}
                  onChange={(e) => setRemovableContentsInput(e.target.value)}
                />
                <span className="form-input-help">
                  Optional ingredients (Diners CAN toggle these off).
                </span>
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="dish-extras" style={{ color: 'var(--gold-primary)', fontWeight: 600 }}>
                Enhance Your Dish (Optional Extras)
              </label>
              <input 
                type="text" 
                id="dish-extras"
                placeholder="e.g. Extra Cheese:50, Shaved Black Truffle:150, Chicken:99"
                value={extrasInput}
                onChange={(e) => setExtrasInput(e.target.value)}
              />
              <span className="form-input-help">
                List premium paid optional extras as <strong>Name:Price</strong> separated by commas.
              </span>
            </div>

            <button type="submit" className="submit-register-btn" disabled={submitting || categories.length === 0}>
              {submitting ? (
                <div className="loading-spinner mini-spinner"></div>
              ) : categories.length === 0 ? (
                <span>Create a Category First</span>
              ) : (
                <>
                  <Plus style={{ width: 18, height: 18 }} />
                  <span>Publish Delicacy Live</span>
                </>
              )}
            </button>

          </form>
        </section>

      </div>

      {/* RIGHT COLUMN: Published Delicacy Directory */}
      <section className="directory-workspace">
        <h2 className="workspace-heading">
          <Utensils style={{ width: 18, height: 18 }} />
          Active Menu Delicacies ({items.length})
        </h2>
        <p className="form-helper-text">Current live items published on your customer dine-in menu page.</p>

        {loading ? (
          <div className="loading-spinner" style={{ margin: '3rem auto' }}></div>
        ) : items.length === 0 ? (
          <div className="empty-directory" style={{ padding: '4rem 1.5rem' }}>
            <Utensils style={{ width: 32, height: 32, opacity: 0.3 }} />
            <p>Your menu is currently empty.</p>
            <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: 4 }}>
              Register delicacies in the forms to publish them live.
            </span>
          </div>
        ) : (
          <div className="restaurant-directory-list menu-management-list">
            {items.map(item => {
              const matchedCat = categories.find(c => c.name.toLowerCase().replace(/[^a-z0-9]+/g, '-') === item.category);
              const categoryLabel = matchedCat ? matchedCat.name : item.category;

              return (
                <div key={item.id} className="directory-tenant-card manager-item-card">
                  
                  <div className="tenant-card-header" style={{ alignItems: 'flex-start' }}>
                    <img className="tenant-card-logo manager-item-img" src={item.image} alt={item.name} />
                    <div className="tenant-card-identity">
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', width: '100%' }}>
                        <h3 style={{ fontSize: '1.05rem' }}>{item.name}</h3>
                        <span className="manager-item-price" style={{ color: 'var(--gold-primary)', fontWeight: 700, fontSize: '1rem', marginLeft: 8 }}>
                          ₹{item.price.toFixed(2)}
                        </span>
                      </div>
                      <span className="meta-tag" style={{ textTransform: 'uppercase', fontSize: '0.68rem', marginTop: 4, letterSpacing: 0.5 }}>
                        {categoryLabel}
                      </span>
                      {item.description && (
                        <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: 6, lineHeight: 1.3 }}>
                          {item.description}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Ingredients & Extras previews */}
                  <div className="manager-item-details-preview" style={{ padding: '0.5rem 1rem', background: 'rgba(255,255,255,0.01)', borderTop: '1px solid var(--border-subtle)', borderBottom: '1px solid var(--border-subtle)' }}>
                    {item.contents && item.contents.length > 0 && (
                      <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)', marginBottom: 4 }}>
                        <strong style={{ color: 'var(--text-primary)' }}>Contents: </strong> 
                        {item.contents.map(c => `${c.name}${c.removable ? ' (Optional)' : ' (Locked)'}`).join(', ')}
                      </div>
                    )}
                    {item.extras && item.extras.length > 0 && (
                      <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
                        <strong style={{ color: 'var(--text-primary)' }}>Enhancements: </strong> 
                        {item.extras.map(e => `${e.name} (+₹${e.price.toFixed(2)})`).join(', ')}
                      </div>
                    )}
                  </div>

                  <div style={{ padding: '0.75rem 1rem', display: 'flex', justifyContent: 'flex-end' }}>
                    <button 
                      onClick={() => handleDeleteItem(item.id)} 
                      className="launch-btn owner-launch danger-delete-btn"
                      style={{ background: 'rgba(239, 68, 68, 0.1)', color: '#ef4444', border: '1px solid rgba(239, 68, 68, 0.2)', padding: '6px 12px', borderRadius: '4px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6 }}
                      title="Delete item from menu"
                    >
                      <Trash2 style={{ width: 13, height: 13 }} />
                      <span style={{ fontSize: '0.78rem', fontWeight: 500 }}>Delete Delicacy</span>
                    </button>
                  </div>

                </div>
              );
            })}
          </div>
        )}

      </section>

    </div>
  );
}
