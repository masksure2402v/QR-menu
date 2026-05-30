import express from 'express';
import { dbQuery, dbRun, dbGet } from '../db.js';

const router = express.Router();

// Fetch all restaurant profiles with lifetime stats
router.get('/', async (req, res) => {
  try {
    const restaurants = await dbQuery('SELECT * FROM restaurants ORDER BY createdAt DESC');
    
    // Enrich each restaurant with quick lifetime statistics
    const enriched = await Promise.all(
      restaurants.map(async (rest) => {
        // Count active & total orders
        const stats = await dbGet(
          `SELECT 
             COUNT(id) as totalOrders,
             COALESCE(SUM(grandTotal), 0) as totalRevenue,
             COUNT(CASE WHEN status != 'served' THEN 1 END) as activeOrders
           FROM orders 
           WHERE restaurantId = ?`,
          [rest.id]
        );
        
        return {
          ...rest,
          stats: {
            totalOrders: stats.totalOrders || 0,
            totalRevenue: stats.totalRevenue || 0,
            activeOrders: stats.activeOrders || 0,
          },
        };
      })
    );

    res.json(enriched);
  } catch (error) {
    console.error('Error fetching restaurants:', error);
    res.status(500).json({ error: 'Failed to retrieve restaurant profiles' });
  }
});

// Fetch detailed metadata for a single restaurant
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const rest = await dbGet('SELECT * FROM restaurants WHERE id = ?', [id]);
    
    if (!rest) {
      return res.status(404).json({ error: 'Restaurant profile not found' });
    }

    res.json(rest);
  } catch (error) {
    console.error('Error fetching restaurant details:', error);
    res.status(500).json({ error: 'Failed to retrieve restaurant details' });
  }
});

// Register a new restaurant profile
router.post('/', async (req, res) => {
  try {
    const { name, tagline, logo, themeColor, address, phone, email, currency } = req.body;
    
    if (!name) {
      return res.status(400).json({ error: 'Restaurant name is required' });
    }

    // Auto-generate clean URL slug id if not explicitly defined
    let slug = req.body.id || name.toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');

    // Make sure slug is not empty or reserved
    if (!slug || slug === 'admin' || slug === 'owner') {
      slug = `restaurant-${Date.now()}`;
    }

    // Check if slug is already taken
    const existing = await dbGet('SELECT id FROM restaurants WHERE id = ?', [slug]);
    if (existing) {
      slug = `${slug}-${Math.floor(1000 + Math.random() * 9000)}`;
    }

    const color = themeColor || '#d4af37';
    const curr = currency || 'USD';
    const createdAt = new Date().toISOString();

    await dbRun(
      `INSERT INTO restaurants (id, name, tagline, logo, themeColor, address, phone, email, currency, createdAt) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [slug, name, tagline || '', logo || '', color, address || '', phone || '', email || '', curr, createdAt]
    );

    const created = {
      id: slug,
      name,
      tagline: tagline || '',
      logo: logo || '',
      themeColor: color,
      address: address || '',
      phone: phone || '',
      email: email || '',
      currency: curr,
      createdAt,
    };

    res.status(201).json(created);
  } catch (error) {
    console.error('Error creating restaurant profile:', error);
    res.status(500).json({ error: 'Failed to register restaurant profile' });
  }
});

export default router;
