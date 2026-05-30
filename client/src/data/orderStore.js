// ============================================================================
// GUSTO D'ORO — ORDER PERSISTENCE STORE (Direct Supabase Client)
// Shared data layer used by the customer checkout and owner dashboard.
// All queries run directly against the Supabase cloud instance.
// ============================================================================

import { supabase } from '../utils/supabase';

/**
 * Defensive result mapper to guarantee camelCase properties 
 * regardless of SQL lowercase folding.
 */
const mapDatabaseOrder = (dbOrder) => {
  if (!dbOrder) return null;
  return {
    id: dbOrder.id,
    orderNumber: dbOrder.orderNumber || dbOrder.ordernumber || dbOrder.id,
    grandTotal: parseFloat(dbOrder.grandTotal || dbOrder.grandtotal || 0),
    timestamp: dbOrder.timestamp,
    status: dbOrder.status,
    placedAt: dbOrder.placedAt || dbOrder.placedat,
    servedAt: dbOrder.servedAt || dbOrder.servedat,
    restaurantId: dbOrder.restaurantId || dbOrder.restaurantid,
    items: (dbOrder.order_items || []).map(item => ({
      id: item.id,
      name: item.name,
      image: item.image,
      unitPrice: parseFloat(item.unitPrice || item.unitprice || 0),
      quantity: item.quantity,
      preference: item.preference,
      excludedContents: item.excludedContents || item.excludedcontents || [],
      selectedExtras: item.selectedExtras || item.selectedextras || [],
      specialNotes: item.specialNotes || item.specialnotes
    }))
  };
};

/**
 * Retrieve all orders for a specific restaurant, newest-first.
 */
export async function getAllOrders(restaurantId = '') {
  try {
    let query = supabase
      .from('orders')
      .select('*, order_items(*)');

    if (restaurantId) {
      // Handle potential folded/non-folded column naming
      query = query.eq('restaurantid', restaurantId);
    }

    const { data, error } = await query.order('placedat', { ascending: false });

    if (error) throw error;
    return (data || []).map(mapDatabaseOrder);
  } catch (error) {
    console.error('Error in getAllOrders:', error);
    return [];
  }
}

/**
 * Persist a new order object directly into Supabase.
 * Maps nested items to their foreign-key relation safely.
 */
export async function saveOrder(order, restaurantId = 'gusto-doro') {
  try {
    const orderId = order.orderNumber || `GDO-${Date.now()}`;
    const placedAt = new Date().toISOString();

    // 1. Insert parent order
    const { data: savedOrder, error: orderErr } = await supabase
      .from('orders')
      .insert({
        id: orderId,
        ordernumber: orderId,
        grandtotal: order.grandTotal,
        timestamp: order.timestamp,
        status: 'received',
        placedat: placedAt,
        restaurantid: restaurantId
      })
      .select()
      .single();

    if (orderErr) throw orderErr;

    // 2. Map and insert child order items
    const itemsToInsert = order.items.map(item => ({
      orderid: orderId,
      name: item.name,
      image: item.image || '',
      unitprice: item.unitPrice,
      quantity: item.quantity,
      preference: item.preference || null,
      excludedcontents: item.excludedContents || [],
      selectedextras: item.selectedExtras || [],
      specialnotes: item.specialNotes || null
    }));

    const { error: itemsErr } = await supabase
      .from('order_items')
      .insert(itemsToInsert);

    if (itemsErr) throw itemsErr;

    // 3. Return enriched result
    return {
      ...order,
      id: orderId,
      status: 'received',
      placedAt,
      restaurantId
    };
  } catch (error) {
    console.error('Error in saveOrder:', error);
    return null;
  }
}

/**
 * Advance or set an order's status.
 */
export async function updateOrderStatus(orderId, newStatus) {
  try {
    const updates = { status: newStatus };
    if (newStatus === 'served') {
      updates.servedat = new Date().toISOString();
    }

    const { data, error } = await supabase
      .from('orders')
      .update(updates)
      .eq('id', orderId)
      .select()
      .single();

    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Error in updateOrderStatus:', error);
    return null;
  }
}

/**
 * Remove all stored orders for a specific restaurant.
 * Cascade Deletes on the database automatically wipe matching order_items.
 */
export async function clearAllOrders(restaurantId = '') {
  try {
    let query = supabase.from('orders').delete();
    
    if (restaurantId) {
      query = query.eq('restaurantid', restaurantId);
    }

    const { error } = await query;
    if (error) throw error;
    return { success: true };
  } catch (error) {
    console.error('Error in clearAllOrders:', error);
    return null;
  }
}

/* ============================================================================
   RESTAURANT PROFILES API HELPERS
   ============================================================================ */

/**
 * Fetch all registered restaurants with compiled metrics stats.
 */
export async function getAllRestaurants() {
  try {
    // Select all restaurants and join all grandTotal/status fields from orders table
    const { data, error } = await supabase
      .from('restaurants')
      .select('*, orders(id, grandtotal, status)')
      .order('createdat', { ascending: false });

    if (error) throw error;

    return (data || []).map(rest => {
      const orders = rest.orders || [];
      const totalOrders = orders.length;
      
      const totalRevenue = orders.reduce((sum, o) => {
        const val = parseFloat(o.grandTotal || o.grandtotal || 0);
        return sum + val;
      }, 0);
      
      const activeOrders = orders.filter(o => o.status !== 'served').length;

      return {
        id: rest.id,
        name: rest.name,
        tagline: rest.tagline,
        logo: rest.logo,
        themeColor: rest.themecolor || rest.themeColor,
        address: rest.address,
        phone: rest.phone,
        email: rest.email,
        currency: rest.currency,
        createdAt: rest.createdat || rest.createdAt,
        ownerEmail: rest.owneremail || rest.ownerEmail || '',
        stats: {
          totalOrders,
          totalRevenue,
          activeOrders
        }
      };
    });
  } catch (error) {
    console.error('Error in getAllRestaurants:', error);
    return [];
  }
}

/**
 * Fetch detailed metadata for a single restaurant profile.
 */
export async function getRestaurantDetails(id) {
  try {
    const { data, error } = await supabase
      .from('restaurants')
      .select('*')
      .eq('id', id)
      .single();

    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Error in getRestaurantDetails:', error);
    return null;
  }
}

/**
 * Create a new restaurant profile in the cloud database.
 */
export async function registerRestaurant(restaurantData) {
  try {
    let slug = restaurantData.id || restaurantData.name.toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');

    if (!slug || slug === 'admin' || slug === 'owner') {
      slug = `restaurant-${Date.now()}`;
    }

    const { data, error } = await supabase
      .from('restaurants')
      .insert({
        id: slug,
        name: restaurantData.name,
        tagline: restaurantData.tagline || '',
        logo: restaurantData.logo || '',
        themecolor: restaurantData.themeColor || '#d4af37',
        address: restaurantData.address || '',
        phone: restaurantData.phone || '',
        email: restaurantData.email || '',
        currency: restaurantData.currency || 'USD',
        createdat: new Date().toISOString(),
        owneremail: restaurantData.ownerEmail || ''
      })
      .select()
      .single();

    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Error in registerRestaurant:', error);
    return { error: 'Failed to create restaurant profile.' };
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
