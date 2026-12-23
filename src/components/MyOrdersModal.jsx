import React, { useEffect, useRef, useState } from 'react';
import { useStore } from '../context/StoreContext';
import { formatMoney, formatOrderCode, getOrderTotals } from '../services/api';
import { LOGO } from '../assets/logo';
import { InvoiceModal } from './InvoiceModal';
import { X, PackageCheck, Clock, RotateCcw, RefreshCw, FileText } from 'lucide-react';

export const MyOrdersModal = () => {
  const {
    isMyOrdersOpen,
    setIsMyOrdersOpen,
    myOrders,
    customer,
    isGuest,
    reorderFromOrder,
    loadCustomerOrders,
    showToast,
  } = useStore();

  const [isRefreshing, setIsRefreshing] = useState(false);
  const [invoiceOrder, setInvoiceOrder] = useState(null);
  const loadOrdersRef = useRef(loadCustomerOrders);
  loadOrdersRef.current = loadCustomerOrders;

  useEffect(() => {
    if (!isMyOrdersOpen || (!customer?.token && !isGuest)) return;
    loadOrdersRef.current?.();
    const timer = setInterval(() => {
      loadOrdersRef.current?.();
    }, 30000);
    return () => clearInterval(timer);
  }, [isMyOrdersOpen, customer?.token, isGuest]);

  if (!isMyOrdersOpen) return null;

  const handleRefresh = async () => {
    setIsRefreshing(true);
    try {
      await loadCustomerOrders();
      showToast('تم تحديث حالة طلباتك');
    } finally {
      setIsRefreshing(false);
    }
  };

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
          <div>
            <h3>
              <PackageCheck size={22} color="#db8b3a" style={{ marginLeft: '8px', verticalAlign: 'middle' }} />
              طلباتي ({myOrders.length})
            </h3>
            <div style={{ fontSize: '11.5px', color: 'var(--ink-muted)', marginTop: '2px' }}>
              تحديث تلقائي كل 30 ثانية لمتابعة حالة طلبك
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={handleRefresh}
              disabled={isRefreshing}
              style={{ padding: '6px 10px', fontSize: '12px' }}
            >
              <RefreshCw size={13} />
              <span>{isRefreshing ? 'جاري التحديث...' : 'تحديث'}</span>
            </button>
            <button className="drawer-close" onClick={() => setIsMyOrdersOpen(false)} aria-label="إغلاق">
              <X size={20} />
            </button>
          </div>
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
                <div className="order-items-box" style={{ margin: '8px 0' }}>
                  <div className="order-items-list" style={{ marginTop: 0 }}>
                    {order.items?.map((item, idx) => {
                      if (typeof item === 'string') {
                        return <div key={idx} style={{ color: 'var(--ink-secondary)' }}>• {item}</div>;
                      }
                      const specs = [
                        item.variant,
                        item.roast ? `تحميص ${item.roast}` : '',
                        item.grind ? `طحن ${item.grind}` : '',
                        item.weight,
                        `الكمية: ${item.qty}`,
                      ]
                        .filter(Boolean)
                        .join(' • ');
                      const itemTotal = item.lineTotal ?? ((Number(item.price) || 0) * (Number(item.qty) || 1));
                      return (
                        <div key={idx} className="order-item-detail-row">
                          <img
                            src={item.img || LOGO}
                            alt={item.name}
                            className="order-item-thumb"
                            onError={(e) => {
                              if (e.currentTarget.src !== LOGO) e.currentTarget.src = LOGO;
                            }}
                          />
                          <div className="order-item-detail-body">
                            <div className="order-item-detail-head">
                              <span className="order-item-detail-title">{item.name}</span>
                              {item.category && (
                                <span className="order-item-detail-cat">{item.category}</span>
                              )}
                            </div>
                            <div className="order-item-detail-meta">{specs}</div>
                            {Array.isArray(item.beans) && item.beans.length > 0 && (
                              <div className="order-item-detail-beans">
                                المكونات: {item.beans.join('، ')}
                              </div>
                            )}
                            {itemTotal > 0 && (
                              <div className="order-item-detail-price">
                                <span dir="ltr">{formatMoney(itemTotal)}</span> ج.م
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Total, Invoice & Reorder */}
                <div className="order-card-footer" style={{ marginTop: '10px', flexWrap: 'wrap', gap: '8px' }}>
                  {(() => {
                    const { shippingFee, hasShippingInfo, total } = getOrderTotals(order);
                    return (
                      <div style={{ fontSize: '15px', fontWeight: 800 }}>
                        الإجمالي:{' '}
                        <span style={{ color: 'var(--gold-primary)' }}>
                          <span dir="ltr">{formatMoney(total)}</span> ج.م
                        </span>
                        {hasShippingInfo && (
                          <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--ink-muted)', marginRight: '6px' }}>
                            ({shippingFee > 0 ? `شامل ${formatMoney(shippingFee)} ج.م توصيل` : 'توصيل مجاني'})
                          </span>
                        )}
                      </div>
                    );
                  })()}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <button
                      type="button"
                      className="btn btn-outline btn-sm"
                      onClick={() => setInvoiceOrder(order)}
                    >
                      <FileText size={14} />
                      <span>الفاتورة</span>
                    </button>
                    <button
                      type="button"
                      className="btn btn-outline btn-sm"
                      onClick={() => reorderFromOrder(order)}
                    >
                      <RotateCcw size={14} />
                      <span>إعادة الطلب</span>
                    </button>
                  </div>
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

      <InvoiceModal
        order={invoiceOrder}
        onClose={() => setInvoiceOrder(null)}
        showToast={showToast}
        showSendToCustomer={false}
      />
    </>
  );
};
