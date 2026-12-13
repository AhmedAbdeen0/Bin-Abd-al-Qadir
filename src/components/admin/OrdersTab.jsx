import React, { useState } from 'react';
import { useStore } from '../../context/StoreContext';
import { formatMoney, formatOrderCode, getOrderTotals, toEgyptWhatsAppUrl } from '../../services/api';
import { LOGO } from '../../assets/logo';
import { InvoiceModal } from '../InvoiceModal';
import { Phone, MessageCircle, Check, X, Truck, Clock, Search, RefreshCw, Printer } from 'lucide-react';

const ETA_OPTIONS = ['خلال ساعتين', 'النهارده', 'خلال 24 ساعة', 'من 2 لـ 3 أيام', 'خلال أسبوع'];
const STATUS_FILTERS = ['الكل', 'جديد', 'مقبول', 'مرفوض', 'تم التسليم'];

export const OrdersTab = () => {
  const { orders, lastOrdersSync, updateOrderStatus, loadAdminOrders, showToast } = useStore();
  const [filter, setFilter] = useState('الكل');
  const [searchQuery, setSearchQuery] = useState('');
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [printingOrder, setPrintingOrder] = useState(null);

  // Local state for ETA and rejection inputs per order ID
  const [etaState, setEtaState] = useState({});
  const [reasonState, setReasonState] = useState({});

  const handleRefresh = async () => {
    setIsRefreshing(true);
    try {
      await loadAdminOrders({ notifyOnNew: false });
      showToast('تم تحديث قائمة الطلبات');
    } finally {
      setIsRefreshing(false);
    }
  };

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const filteredOrders = orders.filter((o) => {
    const statusMatch = filter === 'الكل' || (o.status || 'جديد') === filter;
    if (!statusMatch) return false;
    if (!normalizedQuery) return true;
    const itemMatch = (o.items || []).some((it) =>
      String(typeof it === 'string' ? it : it?.name || '').toLowerCase().includes(normalizedQuery)
    );
    return (
      String(o.name || '').toLowerCase().includes(normalizedQuery) ||
      String(o.phone || '').toLowerCase().includes(normalizedQuery) ||
      String(o.displayId || '').toLowerCase().includes(normalizedQuery) ||
      String(o.shortCode || '').toLowerCase().includes(normalizedQuery) ||
      String(o.orderNumber || '').includes(normalizedQuery) ||
      String(o.gov || '').toLowerCase().includes(normalizedQuery) ||
      String(o.addr || '').toLowerCase().includes(normalizedQuery) ||
      itemMatch
    );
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
      <div className="admin-section-row" style={{ marginTop: 0, marginBottom: '14px' }}>
        <div>
          <h2 style={{ fontSize: '22px', fontWeight: 900 }}>
            إدارة الطلبات الواردة
          </h2>
          <div style={{ fontSize: '12px', color: 'var(--ink-muted)', marginTop: '3px' }}>
            تحديث تلقائي كل 45 ثانية
            {lastOrdersSync && ` • آخر تحديث: ${new Date(lastOrdersSync).toLocaleTimeString('ar-EG')}`}
          </div>
        </div>
        <button
          type="button"
          className="btn btn-outline btn-sm"
          onClick={handleRefresh}
          disabled={isRefreshing}
        >
          <RefreshCw size={15} />
          <span>{isRefreshing ? 'جاري التحديث...' : 'تحديث الطلبات'}</span>
        </button>
      </div>

      {/* Search Orders */}
      <div style={{ position: 'relative', marginBottom: '14px' }}>
        <input
          type="search"
          placeholder="ابحث باسم العميل، رقم الموبايل، رقم الطلب، أو اسم الصنف..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          style={{ paddingRight: '40px' }}
        />
        <Search size={18} style={{ position: 'absolute', right: '14px', top: '13px', color: 'var(--ink-muted)', pointerEvents: 'none' }} />
      </div>

      {/* Status Filter Chips */}
      <div className="chips-container chips-scroll-mobile" style={{ marginBottom: '20px' }}>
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
              <div key={order.id} className="order-card" style={{ marginBottom: 0 }}>
                {/* Header */}
                <div className="order-card-header">
                  <div>
                    <strong style={{ fontSize: '17px', color: 'var(--gold-primary)' }}>{order.displayId || formatOrderCode(order.id)}</strong>
                    {order.shortCode && order.shortCode !== order.displayId && (
                      <span style={{ fontSize: '11px', color: 'var(--ink-muted)', marginRight: '8px' }} dir="ltr">
                        {order.shortCode}
                      </span>
                    )}
                    <div style={{ fontSize: '12px', color: 'var(--ink-muted)', marginTop: '2px' }}>
                      {new Date(order.t).toLocaleString('ar-EG')}
                    </div>
                  </div>
                  <div>{getStatusBadge(currentStatus)}</div>
                </div>

                {/* Customer Details */}
                <div style={{ fontSize: '14px', lineHeight: '1.7', margin: '8px 0', wordBreak: 'break-word' }}>
                  <div>
                    <strong>العميل:</strong> {order.name}
                  </div>
                  <div>
                    <strong>رقم الموبايل:</strong> <span dir="ltr">{order.phone}</span>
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
                <div className="order-items-box">
                  <div style={{ fontWeight: 800, marginBottom: '4px' }}>الأصناف المطلوبة:</div>
                  <div className="order-items-list">
                    {order.items?.map((item, idx) => {
                      if (typeof item === 'string') {
                        return <div key={idx}>• {item}</div>;
                      }
                      const specs = [item.variant, item.weight, `الكمية: ${item.qty}`]
                        .filter(Boolean)
                        .join(' • ');
                      const itemTotal = item.lineTotal ?? ((Number(item.price) || 0) * (Number(item.qty) || 1));
                      const unitPrice = item.unitPrice ?? (Number(item.price) || 0);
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
                                {item.qty > 1 && unitPrice > 0 && (
                                  <span style={{ color: 'var(--ink-muted)', fontWeight: 600, marginRight: '6px' }}>
                                    (<span dir="ltr">{formatMoney(unitPrice)}</span> ج/قطعة)
                                  </span>
                                )}
                                {item.kiloPrice > 0 && (
                                  <span style={{ color: 'var(--ink-muted)', fontWeight: 600, marginRight: '6px' }}>
                                    • الكيلو: <span dir="ltr">{formatMoney(item.kiloPrice)}</span> ج
                                  </span>
                                )}
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                  {(() => {
                    const { subtotal, shippingFee, hasShippingInfo, total } = getOrderTotals(order);
                    return (
                      <div style={{ marginTop: '8px', borderTop: '1px solid var(--border-subtle)', paddingTop: '8px' }}>
                        {hasShippingInfo && (
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '2px', fontSize: '13px', color: 'var(--ink-secondary)', marginBottom: '4px' }}>
                            <div>
                              مجموع الأصناف: <strong dir="ltr">{formatMoney(subtotal)}</strong> ج.م
                            </div>
                            <div style={{ color: shippingFee === 0 ? '#166534' : undefined, fontWeight: shippingFee === 0 ? 700 : undefined }}>
                              التوصيل: {shippingFee > 0 ? <><strong dir="ltr">{formatMoney(shippingFee)}</strong> ج.م</> : 'مجاني'}
                            </div>
                          </div>
                        )}
                        <div style={{ fontWeight: 900, fontSize: '15px', color: 'var(--gold-primary)' }}>
                          الإجمالي: <span dir="ltr">{formatMoney(total)}</span> ج.م
                        </div>
                      </div>
                    );
                  })()}
                </div>

                {/* Communication & Print links */}
                <div className="order-contact-row">
                  <a
                    href={`tel:${order.phone}`}
                    className="btn btn-outline btn-sm"
                    style={{ textDecoration: 'none' }}
                  >
                    <Phone size={14} />
                    اتصال بالعميل
                  </a>
                  {toEgyptWhatsAppUrl(order.phone) && (
                    <a
                      href={toEgyptWhatsAppUrl(order.phone)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-outline btn-sm"
                      style={{ textDecoration: 'none' }}
                    >
                      <MessageCircle size={14} color="#166534" />
                      محادثة واتساب
                    </a>
                  )}
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    onClick={() => setPrintingOrder(order)}
                  >
                    <Printer size={14} />
                    طباعة الفاتورة
                  </button>
                </div>

                {/* Order Status Action Controls */}
                <div className="order-actions">
                  {currentStatus === 'جديد' && (
                    <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                      <div className="order-eta-row">
                        <label style={{ fontSize: '13px', fontWeight: 700, whiteSpace: 'nowrap' }}>
                          فترة التسليم:
                        </label>
                        <select
                          value={etaState[order.id] || ETA_OPTIONS[1]}
                          onChange={(e) =>
                            setEtaState((prev) => ({ ...prev, [order.id]: e.target.value }))
                          }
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
                      />

                      <div className="order-decision-row">
                        <button
                          className="btn btn-primary btn-sm"
                          onClick={() => handleAccept(order.id)}
                        >
                          <Check size={16} />
                          قبول الطلب
                        </button>
                        <button
                          className="btn btn-danger btn-sm"
                          onClick={() => handleReject(order.id)}
                        >
                          <X size={16} />
                          رفض الطلب
                        </button>
                      </div>
                    </div>
                  )}

                  {currentStatus === 'مقبول' && (
                    <div className="order-accepted-row">
                      <div style={{ fontSize: '13px', color: '#166534', fontWeight: 700 }}>
                        <Clock size={15} style={{ verticalAlign: 'middle', marginLeft: '4px' }} />
                        موعد التسليم: {order.eta || 'قيد التحضير'}
                      </div>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                        {toEgyptWhatsAppUrl(order.phone) && (
                          <a
                            href={toEgyptWhatsAppUrl(
                              order.phone,
                              `أهلاً بك يا ${order.name} في بن عبدالقادر ☕\nتم قبول طلبك (${order.displayId || formatOrderCode(order.id)}) وجاري تحضيره.\nموعد التسليم المتوقع: ${order.eta || 'قيد التحضير'}\nالإجمالي المطلوب: ${formatMoney(getOrderTotals(order).total)} ج.م`
                            )}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn btn-outline btn-sm"
                            style={{ textDecoration: 'none' }}
                          >
                            <MessageCircle size={15} color="#166534" />
                            إبلاغ العميل بالتسليم
                          </a>
                        )}
                        <button
                          className="btn btn-primary btn-sm"
                          onClick={() => handleDelivered(order.id)}
                        >
                          <Truck size={16} />
                          تم التسليم للعميل
                        </button>
                      </div>
                    </div>
                  )}

                  {currentStatus === 'مرفوض' && (
                    <div style={{ width: '100%', display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
                      {order.reason ? (
                        <div style={{ fontSize: '13px', color: '#991b1b' }}>
                          <strong>سبب الرفض:</strong> {order.reason}
                        </div>
                      ) : <span />}
                      {toEgyptWhatsAppUrl(order.phone) && (
                        <a
                          href={toEgyptWhatsAppUrl(
                            order.phone,
                            `أهلاً بك يا ${order.name}، نعتذر لك بخصوص طلبك (${order.displayId || formatOrderCode(order.id)}) من بن عبدالقادر.\n${order.reason ? `السبب: ${order.reason}\n` : ''}يمكنك التواصل معنا لأي بديل مناسب.`
                          )}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn btn-outline btn-sm"
                          style={{ textDecoration: 'none' }}
                        >
                          <MessageCircle size={15} color="#991b1b" />
                          إبلاغ العميل بالاعتذار
                        </a>
                      )}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <InvoiceModal
        order={printingOrder}
        onClose={() => setPrintingOrder(null)}
        showToast={showToast}
        showSendToCustomer
      />
    </div>
  );
};
