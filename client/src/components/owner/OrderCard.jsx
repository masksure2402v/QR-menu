import React, { useState } from 'react';
import {
  ChevronDown, ChevronUp, ArrowRight, Check, 
  MessageSquare, Clock
} from 'lucide-react';
import { STATUS_PIPELINE, STATUS_META, updateOrderStatus } from '../../data/orderStore';

export default function OrderCard({ order, onStatusChange }) {
  const [expanded, setExpanded] = useState(false);

  const hasTable = order.id && order.id.includes('Table');
  const tablePart = hasTable ? order.id.split('|')[0].trim() : null;
  const displayOrderId = hasTable ? order.id.split('|')[1].trim() : order.id;

  const statusInfo = STATUS_META[order.status] || STATUS_META.received;
  const currentIdx = STATUS_PIPELINE.indexOf(order.status);
  const canAdvance = currentIdx < STATUS_PIPELINE.length - 1;
  const nextStatus = canAdvance ? STATUS_PIPELINE[currentIdx + 1] : null;
  const nextLabel  = nextStatus ? STATUS_META[nextStatus].label : null;
  const isServed   = order.status === 'served';

  // Format timestamp
  const placedDate = new Date(order.placedAt);
  const timeStr = placedDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  const handleAdvance = async (e) => {
    e.stopPropagation();
    if (!canAdvance) return;
    await updateOrderStatus(order.id, nextStatus);
    onStatusChange();
  };

  const handleMarkServed = async (e) => {
    e.stopPropagation();
    await updateOrderStatus(order.id, 'served');
    onStatusChange();
  };

  return (
    <div className={`order-card ${isServed ? 'order-served' : ''}`}>
      {/* Collapsed summary row */}
      <div className="order-card-summary" onClick={() => setExpanded(prev => !prev)}>
        <div className="order-card-left">
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            <span className="order-number">#{displayOrderId}</span>
            {tablePart && (
              <span className="table-badge" style={{ marginTop: 0 }}>
                {tablePart}
              </span>
            )}
          </div>
          <span className="order-time">
            <Clock style={{ width: 12, height: 12 }} /> {timeStr}
          </span>
        </div>

        <div className="order-card-center">
          <span className={`order-status-badge ${statusInfo.color}`}>
            {statusInfo.label}
          </span>
        </div>

        <div className="order-card-right">
          <span className="order-total">₹{(order.grandTotal || 0).toFixed(2)}</span>
          {expanded ? <ChevronUp /> : <ChevronDown />}
        </div>
      </div>

      {/* Expanded detail body */}
      {expanded && (
        <div className="order-card-body">
          {/* Pipeline progress track */}
          <div className="order-pipeline">
            {STATUS_PIPELINE.map((step, idx) => {
              const done = idx <= currentIdx;
              return (
                <div key={step} className={`pipeline-step ${done ? 'done' : ''}`}>
                  <div className="pipeline-dot">
                    {done && <Check style={{ width: 10, height: 10 }} />}
                  </div>
                  <span className="pipeline-label">{STATUS_META[step].label}</span>
                </div>
              );
            })}
          </div>

          {/* Item listing */}
          <div className="order-items-list">
            {order.items.map((item, idx) => {
              let configs = [];
              if (item.preference) configs.push(item.preference);
              if (item.excludedContents && item.excludedContents.length > 0)
                configs.push(`Excl. ${item.excludedContents.length} items`);
              if (item.selectedExtras && item.selectedExtras.length > 0)
                configs.push(`+ ${item.selectedExtras.map(e => e.name.split(' ')[0]).join(', ')}`);

              return (
                <div key={idx} className="order-item-row">
                  <img className="order-item-thumb" src={item.image} alt={item.name} />
                  <div className="order-item-details">
                    <span className="order-item-name">
                      {item.quantity}× {item.name}
                    </span>
                    {configs.length > 0 && (
                      <span className="order-item-opts">{configs.join(' · ')}</span>
                    )}
                    {item.specialNotes && (
                      <span className="order-item-note">
                        <MessageSquare style={{ width: 11, height: 11, display: 'inline', verticalAlign: 'middle', marginRight: 3 }} />
                        "{item.specialNotes}"
                      </span>
                    )}
                  </div>
                  <span className="order-item-price">
                    ₹{(item.unitPrice * item.quantity).toFixed(2)}
                  </span>
                </div>
              );
            })}
          </div>

          {/* Action buttons */}
          {!isServed && (
            <div className="order-card-actions">
              {canAdvance && (
                <button className="advance-btn" onClick={handleAdvance}>
                  <span>Move to: {nextLabel}</span>
                  <ArrowRight style={{ width: 16, height: 16 }} />
                </button>
              )}
              {order.status !== 'served' && (
                <button className="serve-btn" onClick={handleMarkServed}>
                  <Check style={{ width: 16, height: 16 }} />
                  <span>Mark Served</span>
                </button>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
