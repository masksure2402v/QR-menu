import express from 'express';
import cors from 'cors';
import ordersRouter from './routes/orders.js';
import restaurantsRouter from './routes/restaurants.js';

const app = express();
const PORT = process.env.PORT || 3001;

// Middlewares
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/orders', ordersRouter);
app.use('/api/restaurants', restaurantsRouter);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', time: new Date().toISOString() });
});

// Start Server
app.listen(PORT, () => {
  console.log(`===============================================`);
  console.log(` GUSTO D'ORO BACKEND SERVER RUNNING`);
  console.log(` Port: ${PORT}`);
  console.log(` Environment: development`);
  console.log(`===============================================`);
});
