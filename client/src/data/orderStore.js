// ============================================================================
// GUSTO D'ORO — ORDER PERSISTENCE STORE (Express + SQLite API Client)
// Shared data layer used by the customer checkout and owner dashboard.
// All operations query the backend server via HTTP.
// Support for multi-tenancy (isolated by restaurantId).
// Supports VITE_API_BASE_URL for production backend hosting.
// ============================================================================

const API_BASE = import.meta.env.VITE_API_BASE_URL || '';

/**
 * Retrieve all orders for a specific restaurant, newest-first.
 */
export async function getAllOrders(restaurantId = '') {
  try {
    const path = restaurantId ? `/api/orders?restaurantId=${encodeURIComponent(restaurantId)}` : '/api/orders';
    const res = await fetch(API_BASE + path);
    if (!res.ok) throw new Error('Failed to fetch orders');
    return await res.json();
  } catch (error) {
    console.error('Error in getAllOrders:', error);
    return [];
  }
}

/**
 * Persist a new order object on the server.
 */
export async function saveOrder(order, restaurantId = 'gusto-doro') {
  try {
    const enrichedPayload = {
      ...order,
      restaurantId,
    };
    const res = await fetch(API_BASE + '/api/orders', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(enrichedPayload),
    });
    if (!res.ok) throw new Error('Failed to save order');
    return await res.json();
  } catch (error) {
    console.error('Error in saveOrder:', error);
    return null;
  }
}

/**
 * Advance or set an order's status on the server.
 */
export async function updateOrderStatus(orderId, newStatus) {
  try {
    const res = await fetch(API_BASE + `/api/orders/${orderId}/status`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ status: newStatus }),
    });
    if (!res.ok) throw new Error('Failed to update order status');
    return await res.json();
  } catch (error) {
    console.error('Error in updateOrderStatus:', error);
    return null;
  }
}

/**
 * Remove all stored orders for a specific restaurant or all.
 */
export async function clearAllOrders(restaurantId = '') {
  try {
    const path = restaurantId ? `/api/orders?restaurantId=${encodeURIComponent(restaurantId)}` : '/api/orders';
    const res = await fetch(API_BASE + path, {
      method: 'DELETE',
    });
    if (!res.ok) throw new Error('Failed to clear order history');
    return await res.json();
  } catch (error) {
    console.error('Error in clearAllOrders:', error);
    return null;
  }
}

/* ============================================================================
   RESTAURANT PROFILES API HELPERS
   ============================================================================ */

/**
 * Fetch all registered restaurants with lifetime stats
 */
export async function getAllRestaurants() {
  try {
    const res = await fetch(API_BASE + '/api/restaurants');
    if (!res.ok) throw new Error('Failed to fetch restaurant profiles');
    return await res.json();
  } catch (error) {
    console.error('Error in getAllRestaurants:', error);
    return [];
  }
}

/**
 * Fetch details of a single restaurant
 */
export async function getRestaurantDetails(id) {
  try {
    const res = await fetch(API_BASE + `/api/restaurants/${encodeURIComponent(id)}`);
    if (!res.ok) throw new Error('Failed to fetch restaurant details');
    return await res.json();
  } catch (error) {
    console.error('Error in getRestaurantDetails:', error);
    return null;
  }
}

/**
 * Create a new restaurant profile
 */
export async function registerRestaurant(restaurantData) {
  try {
    const res = await fetch(API_BASE + '/api/restaurants', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(restaurantData),
    });
    if (!res.ok) throw new Error('Failed to create restaurant profile');
    return await res.json();
  } catch (error) {
    console.error('Error in registerRestaurant:', error);
    return null;
  }
}

/**
 * Ordered status pipeline used by the dashboard UI.
 */
export const STATUS_PIPELINE = ['received', 'preparing', 'cooking', 'plating', 'served'];

/**
 * Human-readable labels & color semantics for each status.
 */
export const STATUS_META = {
  received:  { label: 'Order Received',  color: 'status-received'  },
  preparing: { label: 'Chef Preparing',  color: 'status-preparing' },
  cooking:   { label: 'Cooking',         color: 'status-cooking'   },
  plating:   { label: 'Plating',         color: 'status-plating'   },
  served:    { label: 'Served',          color: 'status-served'    },
};
