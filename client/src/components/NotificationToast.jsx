import React from 'react';
import { BellRing } from 'lucide-react';

export default function NotificationToast({ show }) {
  return (
    <div className={`notification-toast ${show ? '' : 'hidden'}`}>
      <div className="toast-content">
        <BellRing className="bell-shake" />
        <div className="toast-text">
          <h4>Waiter Summoned!</h4>
          <p>A server has been notified and is heading to Table 04.</p>
        </div>
      </div>
    </div>
  );
}
