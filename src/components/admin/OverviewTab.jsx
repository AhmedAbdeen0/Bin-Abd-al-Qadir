import React from 'react';
import { useStore } from '../../context/StoreContext';
import { formatOrderCode } from '../../services/api';
import { LOGO } from '../../assets/logo';
import { ShoppingCart, CheckCircle, Clock, XCircle, DollarSign, Package } from 'lucide-react';

export const OverviewTab = ({ onNavigateTab }) => {
  const { orders, products } = useStore();

  const countByStatus = (status) => orders.filter((o) => (o.status || 'جديد') === status).length;

  const acceptedRevenue = Math.round(
    orders
      .filter((o) => ['مقبول', 'تم التسليم'].includes(o.status || 'جديد'))
      .reduce((sum, o) => sum + (Number(o.total) || 0), 0) * 100
  ) / 100;

  const recentOrders = orders.slice(0, 5);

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
      <h2 style={{ fontSize: '22px', fontWeight: 900, marginBottom: '18px' }}>
        نظرة عامة على المتجر
      </h2>

      {/* KPI Stats Grid */}
      <div className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-value" style={{ color: '#d97706' }}>{countByStatus('جديد')}</div>
          <div className="kpi-label">طلبات جديدة قيد المراجعة</div>
        </div>

        <div className="kpi-card">
          <div className="kpi-value" style={{ color: '#166534' }}>{countByStatus('مقبول')}</div>
          <div className="kpi-label">طلبات مقبولة وقيد التحضير</div>
        </div>

        <div className="kpi-card">
          <div className="kpi-value" style={{ color: '#1e40af' }}>{countByStatus('تم التسليم')}</div>
          <div className="kpi-label">طلبات تم تسليمها بنجاح</div>
        </div>

        <div className="kpi-card">
          <div className="kpi-value" style={{ color: '#991b1b' }}>{countByStatus('مرفوض')}</div>
          <div className="kpi-label">طلبات مرفوضة</div>
        </div>

        <div className="kpi-card">
          <div className="kpi-value" style={{ color: 'var(--gold-primary)' }}>
            <span dir="ltr">{acceptedRevenue.toLocaleString('en-US', { maximumFractionDigits: 2 })}</span>
            <small style={{ fontSize: '14px', fontWeight: 800 }}>ج.م</small>
          </div>
          <div className="kpi-label">إجمالي مبيعات الطلبات المقبولة</div>
        </div>

        <div className="kpi-card">
          <div className="kpi-value" style={{ color: 'var(--ink-primary)' }}>{products.length}</div>
          <div className="kpi-label">إجمالي المنتجات المسجلة</div>
        </div>
      </div>

      {/* Recent Orders Section */}
      <div className="admin-section-row">
        <h3 style={{ fontSize: '18px', fontWeight: 800 }}>آخر الطلبات الواردة</h3>
        <button
          className="btn btn-outline btn-sm"
          onClick={() => onNavigateTab('orders')}
        >
          عرض جميع الطلبات ({orders.length})
        </button>
      </div>

      {recentOrders.length === 0 ? (
        <div className="kpi-card" style={{ textAlign: 'center', color: 'var(--ink-muted)', padding: '30px' }}>
          لا توجد طلبات واردة حتى الآن.
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {recentOrders.map((order) => (
            <div key={order.id} className="order-card" style={{ margin: '0' }}>
              <div className="order-card-header">
                <div className="order-meta-line">
                  <strong style={{ fontSize: '15px', color: 'var(--gold-primary)' }}>{order.displayId || formatOrderCode(order.id)}</strong>
                  <span className="meta-sep">•</span>
                  <span style={{ fontWeight: 700 }}>{order.name}</span>
                  <span className="meta-sep">•</span>
                  <span dir="ltr" style={{ fontSize: '13px', color: 'var(--ink-muted)' }}>{order.phone}</span>
                </div>
                <div>{getStatusBadge(order.status)}</div>
              </div>

              <div className="order-items-inline">
                {order.items?.map((item, idx) => (
                  <span key={idx} className="order-item-inline">
                    {typeof item === 'string' ? (
                      item
                    ) : (
                      <>
                        <img
                          src={item.img || LOGO}
                          alt={item.name}
                          className="order-item-inline-thumb"
                          onError={(e) => {
                            if (e.currentTarget.src !== LOGO) e.currentTarget.src = LOGO;
                          }}
                        />
                        <span>
                          {item.name}
                          {item.variant ? ` (${item.variant})` : ''}
                          {item.weight ? ` [${item.weight}]` : ''} × {item.qty}
                        </span>
                      </>
                    )}
                  </span>
                ))}
              </div>

              <div className="order-card-footer">
                <span style={{ fontSize: '12px', color: 'var(--ink-muted)' }}>
                  {new Date(order.t).toLocaleString('ar-EG')}
                </span>
                <strong style={{ fontSize: '16px', color: 'var(--gold-primary)' }}>{order.total} ج.م</strong>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
