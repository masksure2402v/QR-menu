import React from 'react';
import { Archive } from 'lucide-react';

export default function OrderHistoryTable({ orders }) {
  // Only show served orders, newest first
  const served = orders.filter(o => o.status === 'served');

  if (served.length === 0) {
    return (
      <section className="order-history-section">
        <h2 className="section-heading">
          <Archive style={{ width: 20, height: 20 }} />
          Order History
        </h2>
        <div className="history-empty">
          <p>No completed orders yet. Served orders will appear here.</p>
        </div>
      </section>
    );
  }

  return (
    <section className="order-history-section">
      <h2 className="section-heading">
        <Archive style={{ width: 20, height: 20 }} />
        Order History
        <span className="history-count">{served.length}</span>
      </h2>

      <div className="history-table-wrapper">
        <table className="history-table">
          <thead>
            <tr>
              <th>Order #</th>
              <th>Time</th>
              <th>Items</th>
              <th>Total</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {served.map(order => {
              const time = new Date(order.placedAt).toLocaleTimeString([], {
                hour: '2-digit',
                minute: '2-digit',
              });
              const itemCount = order.items.reduce((s, i) => s + i.quantity, 0);
              const hasTable = order.id && order.id.includes('Table');
              const tablePart = hasTable ? order.id.split('|')[0].trim() : null;
              const displayOrderId = hasTable ? order.id.split('|')[1].trim() : order.id;
              return (
                <tr key={order.id}>
                  <td className="history-order-id">
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                      <span>#{displayOrderId}</span>
                      {tablePart && (
                        <span style={{ fontSize: '0.7rem', color: 'var(--gold-primary)', fontWeight: '500' }}>
                          {tablePart}
                        </span>
                      )}
                    </div>
                  </td>
                  <td>{time}</td>
                  <td>{itemCount} item{itemCount !== 1 ? 's' : ''}</td>
                  <td className="history-total">₹{(order.grandTotal || 0).toFixed(2)}</td>
                  <td>
                    <span className="order-status-badge status-served">Served</span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
