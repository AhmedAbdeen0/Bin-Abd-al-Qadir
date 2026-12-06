import React, { useState } from 'react';
import { useStore } from '../../context/StoreContext';
import { formatOrderCode } from '../../services/api';
import { Phone, MessageCircle, Check, X, Truck, Clock } from 'lucide-react';

const ETA_OPTIONS = ['خلال ساعتين', 'النهارده', 'خلال 24 ساعة', 'من 2 لـ 3 أيام', 'خلال أسبوع'];
const STATUS_FILTERS = ['الكل', 'جديد', 'مقبول', 'مرفوض', 'تم التسليم'];

export const OrdersTab = () => {
  const { orders, updateOrderStatus } = useStore();
  const [filter, setFilter] = useState('الكل');

  // Local state for ETA and rejection inputs per order ID
  const [etaState, setEtaState] = useState({});
  const [reasonState, setReasonState] = useState({});

  const filteredOrders = orders.filter((o) => {
    if (filter === 'الكل') return true;
    return (o.status || 'جديد') === filter;
  });

  const handleAccept = async (orderId) => {
    const eta = etaState[orderId] || ETA_OPTIONS[1]; // default 'النهارده'
    await updateOrderStatus(orderId, {
      status: 'مقبول',
      eta,
    });
  };

  const handleReject = async (orderId) => {
    const reason = reasonState[orderId] || '';
    await updateOrderStatus(orderId, {
      status: 'مرفوض',
      reason,
    });
  };

  const handleDelivered = async (orderId) => {
    await updateOrderStatus(orderId, {
      status: 'تم التسليم',
    });
  };

  const getStatusBadge = (status = 'جديد') => {
    switch (status) {
      case 'جديد':
        return <span className="badge badge-new">جديد</span>;
      case 'مقبول':
        return <span className="badge badge-accepted">مقبول</span>;
      case 'تم التسليم':
        return <span className="badge badge-delivered">تم التسليم</span>;
      case 'مرفوض':
        return <span className="badge badge-rejected">مرفوض</span>;
      default:
        return <span className="badge">{status}</span>;
    }
  };

  return (
    <div>
      <h2 style={{ fontSize: '22px', fontWeight: 900, marginBottom: '16px' }}>
        إدارة الطلبات الواردة
      </h2>

      {/* Status Filter Chips */}
      <div className="chips-container" style={{ marginBottom: '20px' }}>
        {STATUS_FILTERS.map((s) => {
          const count = s === 'الكل' ? orders.length : orders.filter((o) => (o.status || 'جديد') === s).length;
          return (
            <button
              key={s}
              className={`cat-nav-btn ${filter === s ? 'active' : ''}`}
              onClick={() => setFilter(s)}
            >
              {s} ({count})
            </button>
          );
        })}
      </div>

      {filteredOrders.length === 0 ? (
        <div className="kpi-card" style={{ textAlign: 'center', color: 'var(--ink-muted)', padding: '40px' }}>
          لا توجد طلبات في هذا القسم حالياً.
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {filteredOrders.map((order) => {
            const currentStatus = order.status || 'جديد';
            return (
              <div key={order.id} className="order-card">
                {/* Header */}
                <div className="order-card-header">
                  <div>
                    <strong style={{ fontSize: '18px', color: 'var(--gold-primary)' }}>{order.displayId || formatOrderCode(order.id)}</strong>
                    <div style={{ fontSize: '12px', color: 'var(--ink-muted)', marginTop: '2px' }}>
                      {new Date(order.t).toLocaleString('ar-EG')}
                    </div>
                  </div>
                  <div>{getStatusBadge(currentStatus)}</div>
                </div>

                {/* Customer Details */}
                <div style={{ fontSize: '14px', lineHeight: '1.7', margin: '8px 0' }}>
                  <div>
                    <strong>العميل:</strong> {order.name}
                  </div>
                  <div>
                    <strong>رقم الموبايل:</strong> {order.phone}
                  </div>
                  <div>
                    <strong>العنوان:</strong> {[order.gov, order.addr].filter(Boolean).join(' - ') || 'غير محدد'}
                  </div>
                  {order.note && (
                    <div style={{ color: 'var(--gold-hover)' }}>
                      <strong>ملاحظات:</strong> {order.note}
                    </div>
                  )}
                </div>

                {/* Items */}
                <div
                  style={{
                    background: 'var(--bg-accent)',
                    padding: '10px 14px',
                    borderRadius: 'var(--radius-sm)',
                    margin: '10px 0',
                    fontSize: '13px',
                    lineHeight: '1.6',
                  }}
                >
                  <div style={{ fontWeight: 800, marginBottom: '4px' }}>الأصناف المطلوبة:</div>
                  {order.items?.map((item, idx) => (
                    <div key={idx}>
                      • {typeof item === 'string'
                        ? item
                        : `${item.name} ${item.variant ? `(${item.variant})` : ''} [${item.weight}] × ${item.qty}`}
                    </div>
                  ))}
                  <div style={{ marginTop: '6px', fontWeight: 900, fontSize: '15px', color: 'var(--gold-primary)' }}>
                    الإجمالي: {order.total} ج.م
                  </div>
                </div>

                {/* Communication links */}
                <div style={{ display: 'flex', gap: '8px', margin: '10px 0' }}>
                  <a
                    href={`tel:${order.phone}`}
                    className="btn btn-outline btn-sm"
                    style={{ textDecoration: 'none' }}
                  >
                    <Phone size={14} />
                    اتصال بالعميل
                  </a>
                  <a
                    href={`https://wa.me/2${order.phone}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-outline btn-sm"
                    style={{ textDecoration: 'none' }}
                  >
                    <MessageCircle size={14} color="#166534" />
                    محادثة واتساب
                  </a>
                </div>

                {/* Order Status Action Controls */}
                <div className="order-actions">
                  {currentStatus === 'جديد' && (
                    <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                      <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                        <label style={{ fontSize: '13px', fontWeight: 700, whiteSpace: 'nowrap' }}>
                          فترة التسليم:
                        </label>
                        <select
                          value={etaState[order.id] || ETA_OPTIONS[1]}
                          onChange={(e) =>
                            setEtaState((prev) => ({ ...prev, [order.id]: e.target.value }))
                          }
                          style={{ padding: '6px 10px', fontSize: '13px' }}
                        >
                          {ETA_OPTIONS.map((eta) => (
                            <option key={eta} value={eta}>
                              {eta}
                            </option>
                          ))}
                        </select>
                      </div>

                      <input
                        type="text"
                        placeholder="سبب الرفض إذا أردت الرفض (اختياري)..."
                        value={reasonState[order.id] || ''}
                        onChange={(e) =>
                          setReasonState((prev) => ({ ...prev, [order.id]: e.target.value }))
                        }
                        style={{ fontSize: '13px', padding: '8px' }}
                      />

                      <div style={{ display: 'flex', gap: '10px' }}>
                        <button
                          className="btn btn-primary btn-sm"
                          style={{ flex: 1 }}
                          onClick={() => handleAccept(order.id)}
                        >
                          <Check size={16} />
                          قبول الطلب
                        </button>
                        <button
                          className="btn btn-danger btn-sm"
                          style={{ flex: 1 }}
                          onClick={() => handleReject(order.id)}
                        >
                          <X size={16} />
                          رفض الطلب
                        </button>
                      </div>
                    </div>
                  )}

                  {currentStatus === 'مقبول' && (
                    <div style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px' }}>
                      <div style={{ fontSize: '13px', color: '#166534', fontWeight: 700 }}>
                        <Clock size={15} style={{ verticalAlign: 'middle', marginLeft: '4px' }} />
                        موعد التسليم: {order.eta || 'قيد التحضير'}
                      </div>
                      <button
                        className="btn btn-primary btn-sm"
                        onClick={() => handleDelivered(order.id)}
                      >
                        <Truck size={16} />
                        تم التسليم للعميل
                      </button>
                    </div>
                  )}

                  {currentStatus === 'مرفوض' && order.reason && (
                    <div style={{ fontSize: '13px', color: '#991b1b' }}>
                      <strong>سبب الرفض:</strong> {order.reason}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
