import React, { useState, useMemo } from 'react';
import { useStore } from '../../context/StoreContext';
import { Calendar, TrendingUp, Award, DollarSign, ShoppingBag } from 'lucide-react';

const toYMD = (d) => d.toISOString().split('T')[0];

export const ReportsTab = () => {
  const { orders } = useStore();

  // Date range defaults to last 30 days
  const [fromDate, setFromDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() - 29);
    return toYMD(d);
  });

  const [toDate, setToDate] = useState(() => toYMD(new Date()));
  const [statusFilter, setStatusFilter] = useState('accepted'); // 'accepted' | 'delivered' | 'all'

  // Presets handler
  const setPreset = (preset) => {
    const today = new Date();
    setToDate(toYMD(today));

    if (preset === 'today') {
      setFromDate(toYMD(today));
    } else if (preset === '7days') {
      const d = new Date();
      d.setDate(d.getDate() - 6);
      setFromDate(toYMD(d));
    } else if (preset === '30days') {
      const d = new Date();
      d.setDate(d.getDate() - 29);
      setFromDate(toYMD(d));
    } else if (preset === 'thisMonth') {
      const d = new Date(today.getFullYear(), today.getMonth(), 1);
      setFromDate(toYMD(d));
    }
  };

  // Filter orders according to date and status
  const reportData = useMemo(() => {
    const startTs = new Date(fromDate + 'T00:00:00').getTime();
    const endTs = new Date(toDate + 'T23:59:59.999').getTime();

    const isStatusMatch = (status) => {
      if (statusFilter === 'all') return true;
      if (statusFilter === 'delivered') return status === 'تم التسليم';
      return ['مقبول', 'تم التسليم'].includes(status || 'جديد');
    };

    const filtered = orders.filter((o) => {
      return o.t >= startTs && o.t <= endTs && isStatusMatch(o.status || 'جديد');
    });

    const totalRevenue = filtered.reduce((sum, o) => sum + (Number(o.total) || 0), 0);
    const orderCount = filtered.length;
    const avgOrder = orderCount > 0 ? Math.round(totalRevenue / orderCount) : 0;

    // Daily breakdown
    const dailyMap = {};
    // Products breakdown
    const productMap = {};

    filtered.forEach((o) => {
      const dayKey = toYMD(new Date(o.t));
      if (!dailyMap[dayKey]) {
        dailyMap[dayKey] = { count: 0, revenue: 0 };
      }
      dailyMap[dayKey].count += 1;
      dailyMap[dayKey].revenue += Number(o.total) || 0;

      // Extract products
      (o.items || []).forEach((item) => {
        let name = '';
        let qty = 1;
        let price = 0;

        if (typeof item === 'string') {
          name = item.replace(/\s*×.*$/, '');
          const match = item.match(/×\s*(\d+)/);
          qty = match ? Number(match[1]) : 1;
        } else {
          name = `${item.name}${item.variant ? ` (${item.variant})` : ''}`;
          qty = Number(item.qty) || 1;
          price = Number(item.price) || 0;
        }

        if (!productMap[name]) {
          productMap[name] = { qty: 0, revenue: 0 };
        }
        productMap[name].qty += qty;
        productMap[name].revenue += qty * price;
      });
    });

    const dailyDays = Object.keys(dailyMap).sort();
    const maxDailyRevenue = Math.max(1, ...dailyDays.map((d) => dailyMap[d].revenue));

    // Peak day
    const peakDay = dailyDays.slice().sort((a, b) => dailyMap[b].revenue - dailyMap[a].revenue)[0];

    // Sorted products
    const productList = Object.keys(productMap)
      .map((name) => ({ name, ...productMap[name] }))
      .sort((a, b) => b.qty - a.qty);

    return {
      orders: filtered,
      totalRevenue,
      orderCount,
      avgOrder,
      dailyMap,
      dailyDays,
      maxDailyRevenue,
      peakDay,
      productList,
    };
  }, [orders, fromDate, toDate, statusFilter]);

  return (
    <div>
      <h2 style={{ fontSize: '22px', fontWeight: 900, marginBottom: '16px' }}>
        التقارير والمؤشرات المالية
      </h2>

      {/* Filter Control Card */}
      <div className="order-card" style={{ marginBottom: '20px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '12px' }}>
          <div>
            <label style={{ display: 'block', fontSize: '13px', fontWeight: 700, marginBottom: '4px' }}>
              من تاريخ:
            </label>
            <input
              type="date"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '13px', fontWeight: 700, marginBottom: '4px' }}>
              إلى تاريخ:
            </label>
            <input
              type="date"
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '13px', fontWeight: 700, marginBottom: '4px' }}>
              الطلبات المشمولة:
            </label>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="accepted">المقبولة والمسلّمة (الناجحة)</option>
              <option value="delivered">المسلّمة فقط</option>
              <option value="all">جميع الحالات</option>
            </select>
          </div>
        </div>

        {/* Quick Date Presets */}
        <div className="chips-container" style={{ marginTop: '14px' }}>
          <button className="cat-nav-btn btn-sm" onClick={() => setPreset('today')}>اليوم</button>
          <button className="cat-nav-btn btn-sm" onClick={() => setPreset('7days')}>آخر 7 أيام</button>
          <button className="cat-nav-btn btn-sm" onClick={() => setPreset('30days')}>آخر 30 يوم</button>
          <button className="cat-nav-btn btn-sm" onClick={() => setPreset('thisMonth')}>هذا الشهر</button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-value">{reportData.totalRevenue} <small style={{ fontSize: '15px' }}>ج</small></div>
          <div className="kpi-label">إجمالي الإيرادات في الفترة</div>
        </div>

        <div className="kpi-card">
          <div className="kpi-value">{reportData.orderCount}</div>
          <div className="kpi-label">عدد الطلبات المكتملة</div>
        </div>

        <div className="kpi-card">
          <div className="kpi-value">{reportData.avgOrder} <small style={{ fontSize: '15px' }}>ج</small></div>
          <div className="kpi-label">متوسط قيمة الطلب</div>
        </div>

        <div className="kpi-card">
          <div className="kpi-value" style={{ fontSize: '17px', color: 'var(--ink-primary)' }}>
            {reportData.productList[0]?.name || '-'}
          </div>
          <div className="kpi-label">التوليفة الأكثر طلباً</div>
        </div>

        <div className="kpi-card">
          <div className="kpi-value" style={{ fontSize: '17px', color: 'var(--ink-primary)' }}>
            {reportData.peakDay ? new Date(reportData.peakDay + 'T12:00:00').toLocaleDateString('ar-EG', { weekday: 'short', day: 'numeric', month: 'numeric' }) : '-'}
          </div>
          <div className="kpi-label">اليوم الأعلى مبيعاً</div>
        </div>
      </div>

      {/* Daily Breakdown Table with percentage bars */}
      <div className="order-card" style={{ marginBottom: '24px' }}>
        <h3 style={{ fontSize: '17px', fontWeight: 800, marginBottom: '14px' }}>
          المبيعات اليومية
        </h3>

        {reportData.dailyDays.length === 0 ? (
          <p style={{ color: 'var(--ink-muted)', textAlign: 'center', padding: '16px' }}>
            لا توجد مبيعات مسجلة في هذا النطاق الزمني.
          </p>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'right', fontSize: '14px' }}>
              <thead>
                <tr style={{ borderBottom: '2px solid var(--border-subtle)', color: 'var(--ink-muted)' }}>
                  <th style={{ padding: '8px' }}>التاريخ</th>
                  <th style={{ padding: '8px' }}>الطلبات</th>
                  <th style={{ padding: '8px' }}>المبيعات</th>
                  <th style={{ padding: '8px', minWidth: '120px' }}>النسبة</th>
                </tr>
              </thead>
              <tbody>
                {reportData.dailyDays.map((day) => {
                  const item = reportData.dailyMap[day];
                  const percent = Math.round((item.revenue / reportData.maxDailyRevenue) * 100);
                  const formattedDate = new Date(day + 'T12:00:00').toLocaleDateString('ar-EG', {
                    weekday: 'short',
                    day: 'numeric',
                    month: 'short',
                  });

                  return (
                    <tr key={day} style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                      <td style={{ padding: '10px 8px', fontWeight: 700 }}>{formattedDate}</td>
                      <td style={{ padding: '10px 8px' }}>{item.count} طلب</td>
                      <td style={{ padding: '10px 8px', fontWeight: 800, color: 'var(--gold-primary)' }}>
                        {item.revenue} ج.م
                      </td>
                      <td style={{ padding: '10px 8px' }}>
                        <div
                          style={{
                            height: '8px',
                            background: 'var(--bg-accent)',
                            borderRadius: '99px',
                            overflow: 'hidden',
                          }}
                        >
                          <div
                            style={{
                              width: `${percent}%`,
                              height: '100%',
                              background: 'var(--gold-primary)',
                              borderRadius: '99px',
                            }}
                          />
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Top Products Breakdown */}
      <div className="order-card">
        <h3 style={{ fontSize: '17px', fontWeight: 800, marginBottom: '14px' }}>
          أداء مبيعات المنتجات
        </h3>

        {reportData.productList.length === 0 ? (
          <p style={{ color: 'var(--ink-muted)', textAlign: 'center', padding: '16px' }}>
            لا توجد بيانات للأصناف المباعة.
          </p>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'right', fontSize: '14px' }}>
              <thead>
                <tr style={{ borderBottom: '2px solid var(--border-subtle)', color: 'var(--ink-muted)' }}>
                  <th style={{ padding: '8px' }}>المنتج والتوليفة</th>
                  <th style={{ padding: '8px' }}>الكمية المطلوبة</th>
                  <th style={{ padding: '8px' }}>إجمالي المبيعات</th>
                </tr>
              </thead>
              <tbody>
                {reportData.productList.map((prod, idx) => (
                  <tr key={idx} style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                    <td style={{ padding: '10px 8px', fontWeight: 700 }}>{prod.name}</td>
                    <td style={{ padding: '10px 8px' }}>{prod.qty} قطعة</td>
                    <td style={{ padding: '10px 8px', fontWeight: 800, color: 'var(--gold-primary)' }}>
                      {prod.revenue > 0 ? `${prod.revenue} ج.م` : '-'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
