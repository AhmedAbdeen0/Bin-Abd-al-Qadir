import React from 'react';
import { useStore } from '../../context/StoreContext';
import { formatOrderCode } from '../../services/api';
import { ShoppingCart, CheckCircle, Clock, XCircle, DollarSign, Package } from 'lucide-react';

export const OverviewTab = ({ onNavigateTab }) => {
  const { orders, products } = useStore();

  const countByStatus = (status) => orders.filter((o) => (o.status || 'جديد') === status).length;

  const acceptedRevenue = orders
    .filter((o) => ['مقبول', 'تم التسليم'].includes(o.status || 'جديد'))
    .reduce((sum, o) => sum + (Number(o.total) || 0), 0);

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
          <div className="kpi-value" style={{ color: 'var(--gold-primary)' }}>{acceptedRevenue} <small style={{ fontSize: '14px' }}>ج</small></div>
          <div className="kpi-label">إجمالي مبيعات الطلبات المقبولة</div>
        </div>

        <div className="kpi-card">
          <div className="kpi-value" style={{ color: 'var(--ink-primary)' }}>{products.length}</div>
          <div className="kpi-label">إجمالي المنتجات المسجلة</div>
        </div>
      </div>

      {/* Recent Orders Section */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', margin: '24px 0 14px' }}>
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
                <div>
                  <strong style={{ fontSize: '16px', color: 'var(--gold-primary)' }}>{order.displayId || formatOrderCode(order.id)}</strong>
                  <span style={{ margin: '0 8px', color: 'var(--ink-muted)' }}>•</span>
                  <span>{order.name}</span>
                  <span style={{ margin: '0 8px', color: 'var(--ink-muted)' }}>•</span>
                  <span style={{ fontSize: '13px', color: 'var(--ink-muted)' }}>{order.phone}</span>
                </div>
                <div>{getStatusBadge(order.status)}</div>
              </div>

              <div style={{ fontSize: '13px', color: 'var(--ink-secondary)', margin: '4px 0' }}>
                {order.items?.map((item, idx) => (
                  <span key={idx} style={{ marginLeft: '10px' }}>
                    {typeof item === 'string'
                      ? item
                      : `${item.name} ${item.variant ? `(${item.variant})` : ''} × ${item.qty}`}
                  </span>
                ))}
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '6px' }}>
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
