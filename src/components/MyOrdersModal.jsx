import React from 'react';
import { useStore } from '../context/StoreContext';
import { formatOrderCode } from '../services/api';
import { X, PackageCheck, Clock, MessageSquare, Truck } from 'lucide-react';

export const MyOrdersModal = () => {
  const {
    isMyOrdersOpen,
    setIsMyOrdersOpen,
    myOrders,
    customer,
  } = useStore();

  if (!isMyOrdersOpen) return null;

  const getStatusBadge = (status = 'جديد') => {
    switch (status) {
      case 'جديد':
        return <span className="badge badge-new">قيد المراجعة</span>;
      case 'مقبول':
        return <span className="badge badge-accepted">تم القبول وجاري التحضير</span>;
      case 'تم التسليم':
        return <span className="badge badge-delivered">تم التسليم ✓</span>;
      case 'مرفوض':
        return <span className="badge badge-rejected">مرفوض</span>;
      default:
        return <span className="badge">{status}</span>;
    }
  };

  return (
    <>
      <div className="modal-overlay" onClick={() => setIsMyOrdersOpen(false)} />
      <div className="modal-sheet" role="dialog" aria-modal="true" style={{ maxWidth: '580px' }}>
        <div className="modal-header">
          <h3>
            <PackageCheck size={22} color="#db8b3a" style={{ marginLeft: '8px', verticalAlign: 'middle' }} />
            طلباتي ({myOrders.length})
          </h3>
          <button className="drawer-close" onClick={() => setIsMyOrdersOpen(false)} aria-label="إغلاق">
            <X size={20} />
          </button>
        </div>

        {myOrders.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '40px 10px', color: 'var(--ink-muted)' }}>
            <div
              style={{
                width: '60px',
                height: '60px',
                borderRadius: '50%',
                background: 'var(--bg-accent)',
                display: 'grid',
                placeItems: 'center',
                margin: '0 auto 14px',
                fontSize: '28px',
              }}
            >
              <PackageCheck size={28} color="var(--gold-primary)" />
            </div>
            <h4 style={{ fontSize: '17px', fontWeight: 700, color: 'var(--ink-primary)', marginBottom: '4px' }}>
              لا توجد طلبات سابقة
            </h4>
            <p style={{ fontSize: '14px' }}>
              لم تقم بطلب أي منتجات حتى الآن ({customer?.phone || customer?.email || ''})
            </p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {myOrders.map((order) => (
              <div key={order.id} className="order-card" style={{ margin: '0' }}>
                <div className="order-card-header">
                  <div>
                    <strong style={{ fontSize: '16px', color: 'var(--gold-primary)' }}>{order.displayId || formatOrderCode(order.id)}</strong>
                    <div style={{ fontSize: '12px', color: 'var(--ink-muted)' }}>
                      {new Date(order.t).toLocaleString('ar-EG', {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </div>
                  </div>
                  <div>{getStatusBadge(order.status)}</div>
                </div>

                {/* Items */}
                <div style={{ fontSize: '13px', lineHeight: '1.7', margin: '8px 0' }}>
                  {order.items?.map((item, idx) => (
                    <div key={idx} style={{ color: 'var(--ink-secondary)' }}>
                      • {typeof item === 'string'
                        ? item
                        : `${item.name} ${item.variant ? `(${item.variant})` : ''} [${item.weight}] × ${item.qty}`}
                    </div>
                  ))}
                </div>

                {/* Total */}
                <div style={{ fontSize: '15px', fontWeight: 800, marginTop: '6px' }}>
                  الإجمالي: <span style={{ color: 'var(--gold-primary)' }}>{order.total} ج.م</span>
                </div>

                {/* ETA or Rejection reason if present */}
                {order.status === 'مقبول' && order.eta && (
                  <div
                    style={{
                      marginTop: '8px',
                      background: 'var(--status-ok-bg)',
                      color: 'var(--status-ok-text)',
                      padding: '6px 12px',
                      borderRadius: 'var(--radius-sm)',
                      fontSize: '13px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px',
                      fontWeight: 700,
                    }}
                  >
                    <Clock size={16} />
                    موعد التسليم المتوقع: {order.eta}
                  </div>
                )}

                {order.status === 'مرفوض' && order.reason && (
                  <div
                    style={{
                      marginTop: '8px',
                      background: 'var(--status-rej-bg)',
                      color: 'var(--status-rej-text)',
                      padding: '6px 12px',
                      borderRadius: 'var(--radius-sm)',
                      fontSize: '13px',
                    }}
                  >
                    سبب الرفض: {order.reason}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );
};
