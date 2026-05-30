import React from 'react';
import { ShoppingBag, DollarSign, TrendingUp, Clock } from 'lucide-react';

export default function StatsCards({ orders }) {
  const today = new Date().toDateString();

  const todayOrders   = orders.filter(o => new Date(o.placedAt).toDateString() === today);
  const totalRevenue  = todayOrders.reduce((s, o) => s + (o.grandTotal || 0), 0);
  const avgValue      = todayOrders.length ? totalRevenue / todayOrders.length : 0;
  const activeOrders  = todayOrders.filter(o => o.status !== 'served').length;

  const stats = [
    {
      id: 'orders-today',
      icon: ShoppingBag,
      label: 'Orders Today',
      value: todayOrders.length,
      accent: 'stat-blue',
    },
    {
      id: 'revenue',
      icon: DollarSign,
      label: 'Revenue',
      value: `$${totalRevenue.toFixed(2)}`,
      accent: 'stat-gold',
    },
    {
      id: 'avg-value',
      icon: TrendingUp,
      label: 'Avg. Order',
      value: `$${avgValue.toFixed(2)}`,
      accent: 'stat-emerald',
    },
    {
      id: 'active',
      icon: Clock,
      label: 'Active / Pending',
      value: activeOrders,
      accent: 'stat-amber',
    },
  ];

  return (
    <section className="stats-grid">
      {stats.map(stat => {
        const Icon = stat.icon;
        return (
          <div key={stat.id} className={`stat-card ${stat.accent}`}>
            <div className="stat-icon-ring">
              <Icon />
            </div>
            <div className="stat-info">
              <span className="stat-value">{stat.value}</span>
              <span className="stat-label">{stat.label}</span>
            </div>
          </div>
        );
      })}
    </section>
  );
}
