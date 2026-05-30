import express from 'express';
import { dbQuery, dbRun, dbGet } from '../db.js';

const router = express.Router();

// Retrieve all orders (optionally filtered by restaurantId, newest-first)
router.get('/', async (req, res) => {
  try {
    const { restaurantId } = req.query;
    
    let orders;
    if (restaurantId) {
      orders = await dbQuery('SELECT * FROM orders WHERE restaurantId = ? ORDER BY placedAt DESC', [restaurantId]);
    } else {
      orders = await dbQuery('SELECT * FROM orders ORDER BY placedAt DESC');
    }
    
    // For each order, fetch its items
    const ordersWithItems = await Promise.all(
      orders.map(async (order) => {
        const items = await dbQuery('SELECT * FROM order_items WHERE orderId = ?', [order.id]);
        
        // Parse JSON fields
        const parsedItems = items.map((item) => ({
          ...item,
          excludedContents: item.excludedContents ? JSON.parse(item.excludedContents) : [],
          selectedExtras: item.selectedExtras ? JSON.parse(item.selectedExtras) : [],
        }));

        return {
          ...order,
          items: parsedItems,
        };
      })
    );

    res.json(ordersWithItems);
  } catch (error) {
    console.error('Error fetching orders:', error);
    res.status(500).json({ error: 'Failed to retrieve orders' });
  }
});

// Place a new order linked to a restaurant
router.post('/', async (req, res) => {
  try {
    const { orderNumber, items, grandTotal, timestamp, restaurantId } = req.body;
    
    if (!items || items.length === 0) {
      return res.status(400).json({ error: 'Cannot place an empty order' });
    }

    const orderId = orderNumber || `GDO-${Date.now()}`;
    const status = 'received';
    const placedAt = new Date().toISOString();
    const restId = restaurantId || 'gusto-doro';

    // Insert order
    await dbRun(
      'INSERT INTO orders (id, orderNumber, grandTotal, timestamp, status, placedAt, restaurantId) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [orderId, orderId, grandTotal, timestamp, status, placedAt, restId]
    );

    // Insert order items
    for (const item of items) {
      await dbRun(
        `INSERT INTO order_items (orderId, name, image, unitPrice, quantity, preference, excludedContents, selectedExtras, specialNotes) 
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          orderId,
          item.name,
          item.image || '',
          item.unitPrice,
          item.quantity,
          item.preference || null,
          item.excludedContents ? JSON.stringify(item.excludedContents) : '[]',
          item.selectedExtras ? JSON.stringify(item.selectedExtras) : '[]',
          item.specialNotes || null,
        ]
      );
    }

    // Return the enriched order
    const savedOrder = {
      id: orderId,
      orderNumber: orderId,
      grandTotal,
      timestamp,
      status,
      placedAt,
      restaurantId: restId,
      items,
    };

    res.status(201).json(savedOrder);
  } catch (error) {
    console.error('Error placing order:', error);
    res.status(500).json({ error: 'Failed to place order' });
  }
});

// Update order status
router.patch('/:id/status', async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const validStatuses = ['received', 'preparing', 'cooking', 'plating', 'served'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ error: 'Invalid order status' });
    }

    // Check if order exists
    const order = await dbGet('SELECT * FROM orders WHERE id = ?', [id]);
    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    let servedAt = order.servedAt;
    if (status === 'served') {
      servedAt = new Date().toISOString();
      await dbRun('UPDATE orders SET status = ?, servedAt = ? WHERE id = ?', [status, servedAt, id]);
    } else {
      await dbRun('UPDATE orders SET status = ?, servedAt = NULL WHERE id = ?', [status, id]);
    }

    // Return updated order
    const updatedOrder = await dbGet('SELECT * FROM orders WHERE id = ?', [id]);
    res.json(updatedOrder);
  } catch (error) {
    console.error('Error updating order status:', error);
    res.status(500).json({ error: 'Failed to update order status' });
  }
});

// Clear order history (optionally filtered by restaurantId)
router.delete('/', async (req, res) => {
  try {
    const { restaurantId } = req.query;
    
    if (restaurantId) {
      // Clear history ONLY for the specified restaurant
      await dbRun('DELETE FROM order_items WHERE orderId IN (SELECT id FROM orders WHERE restaurantId = ?)', [restaurantId]);
      await dbRun('DELETE FROM orders WHERE restaurantId = ?', [restaurantId]);
      res.json({ message: `Order history cleared successfully for restaurant: ${restaurantId}` });
    } else {
      // Clear both tables completely across all tenants
      await dbRun('DELETE FROM order_items');
      await dbRun('DELETE FROM orders');
      res.json({ message: 'All order history cleared successfully across all restaurants' });
    }
  } catch (error) {
    console.error('Error clearing orders:', error);
    res.status(500).json({ error: 'Failed to clear order history' });
  }
});

export default router;
