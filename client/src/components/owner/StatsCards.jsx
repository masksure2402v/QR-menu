import React from 'react';
import { ShoppingBag, Clock } from 'lucide-react';

export default function StatsCards({ orders }) {
  const today = new Date().toDateString();

  const todayOrders   = orders.filter(o => new Date(o.placedAt).toDateString() === today);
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
