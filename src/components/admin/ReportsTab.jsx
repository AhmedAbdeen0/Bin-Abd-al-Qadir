import React, { useState, useMemo } from 'react';
import { useStore } from '../../context/StoreContext';
import { formatOrderCode } from '../../services/api';
import { Download, FileText } from 'lucide-react';
import { exportReportPdf } from '../../utils/reportPdf';

const toYMD = (d) => {
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const roundMoney = (val) => Math.round((Number(val) || 0) * 100) / 100;
const formatMoney = (val) => roundMoney(val).toLocaleString('en-US', { maximumFractionDigits: 2 });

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
  const [isExportingPdf, setIsExportingPdf] = useState(false);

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

    const totalRevenue = roundMoney(filtered.reduce((sum, o) => sum + (Number(o.total) || 0), 0));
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
      dailyMap[dayKey].revenue = roundMoney(dailyMap[dayKey].revenue + (Number(o.total) || 0));

      // Extract products
      (o.items || []).forEach((item) => {
        let name = '';
        let qty = 1;
        let lineRevenue = 0;

        if (typeof item === 'string') {
          name = item.replace(/\s*×.*$/, '');
          const match = item.match(/×\s*(\d+)/);
          qty = match ? Number(match[1]) : 1;
        } else {
          name = `${item.name}${item.variant ? ` (${item.variant})` : ''}`;
          qty = Number(item.qty) || 1;
          const unitPrice = Number(item.unitPrice ?? item.price) || 0;
          lineRevenue = Number(item.lineTotal) > 0 ? Number(item.lineTotal) : qty * unitPrice;
        }

        if (!productMap[name]) {
          productMap[name] = { qty: 0, revenue: 0 };
        }
        productMap[name].qty += qty;
        productMap[name].revenue = roundMoney(productMap[name].revenue + lineRevenue);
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

  const handleExportCsv = () => {
    const escapeCell = (val) => `"${String(val ?? '').replace(/"/g, '""')}"`;
    const headers = ['رقم الطلب', 'التاريخ', 'العميل', 'الموبايل', 'العنوان', 'الحالة', 'الإجمالي (ج.م)', 'الأصناف', 'ملاحظات'];
    const rows = reportData.orders.map((o) => {
      const itemsSummary = (o.items || [])
        .map((it) =>
          typeof it === 'string'
            ? it
            : `${it.name}${it.variant ? ` (${it.variant})` : ''} [${it.weight || ''}] × ${it.qty || 1}`
        )
        .join(' | ');
      return [
        o.displayId || formatOrderCode(o.id),
        new Date(o.t).toLocaleString('ar-EG'),
        o.name,
        o.phone,
        [o.gov, o.addr].filter(Boolean).join(' - '),
        o.status || 'جديد',
        o.total,
        itemsSummary,
        o.note || '',
      ]
        .map(escapeCell)
        .join(',');
    });

    const csvContent = '\uFEFF' + [headers.map(escapeCell).join(','), ...rows].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `ben-abdelqader-orders-${fromDate}-to-${toDate}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleExportPdf = async () => {
    if (reportData.orders.length === 0 || isExportingPdf) return;
    setIsExportingPdf(true);
    try {
      await exportReportPdf({
        reportData,
        fromDate,
        toDate,
        statusFilter,
        formatMoney,
        formatOrderCode,
      });
    } finally {
      setIsExportingPdf(false);
    }
  };

  return (
    <div>
      <div className="admin-section-row" style={{ marginTop: 0, marginBottom: '16px', flexWrap: 'wrap', gap: '8px' }}>
        <h2 style={{ fontSize: '22px', fontWeight: 900 }}>
          التقارير والمؤشرات المالية
        </h2>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={handleExportPdf}
            disabled={reportData.orders.length === 0 || isExportingPdf}
          >
            <FileText size={15} />
            <span>{isExportingPdf ? 'جاري تجهيز PDF...' : 'تصدير PDF'}</span>
          </button>
          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={handleExportCsv}
            disabled={reportData.orders.length === 0}
          >
            <Download size={15} />
            <span>تصدير Excel (CSV)</span>
          </button>
        </div>
      </div>

      {/* Filter Control Card */}
      <div className="order-card" style={{ marginBottom: '20px' }}>
        <div className="admin-reports-filters">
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
        <div className="chips-container chips-scroll-mobile" style={{ marginTop: '14px' }}>
          <button type="button" className="cat-nav-btn btn-sm" onClick={() => setPreset('today')}>اليوم</button>
          <button type="button" className="cat-nav-btn btn-sm" onClick={() => setPreset('7days')}>آخر 7 أيام</button>
          <button type="button" className="cat-nav-btn btn-sm" onClick={() => setPreset('30days')}>آخر 30 يوم</button>
          <button type="button" className="cat-nav-btn btn-sm" onClick={() => setPreset('thisMonth')}>هذا الشهر</button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-value">
            <span dir="ltr">{formatMoney(reportData.totalRevenue)}</span>
            <small style={{ fontSize: '14px', fontWeight: 800 }}>ج.م</small>
          </div>
          <div className="kpi-label">إجمالي الإيرادات في الفترة</div>
        </div>

        <div className="kpi-card">
          <div className="kpi-value">
            <span dir="ltr">{reportData.orderCount.toLocaleString('en-US')}</span>
          </div>
          <div className="kpi-label">عدد الطلبات المكتملة</div>
        </div>

        <div className="kpi-card">
          <div className="kpi-value">
            <span dir="ltr">{formatMoney(reportData.avgOrder)}</span>
            <small style={{ fontSize: '14px', fontWeight: 800 }}>ج.م</small>
          </div>
          <div className="kpi-label">متوسط قيمة الطلب</div>
        </div>

        <div className="kpi-card">
          <div className="kpi-value" style={{ fontSize: '16px', color: 'var(--ink-primary)', wordBreak: 'break-word' }}>
            {reportData.productList[0]?.name || '-'}
          </div>
          <div className="kpi-label">التوليفة الأكثر طلباً</div>
        </div>

        <div className="kpi-card">
          <div className="kpi-value" style={{ fontSize: '16px', color: 'var(--ink-primary)' }}>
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
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>التاريخ</th>
                  <th>الطلبات</th>
                  <th>المبيعات</th>
                  <th style={{ minWidth: '100px' }}>النسبة</th>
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
                    <tr key={day}>
                      <td style={{ fontWeight: 700, whiteSpace: 'nowrap' }}>{formattedDate}</td>
                      <td style={{ whiteSpace: 'nowrap' }}>{item.count} طلب</td>
                      <td style={{ fontWeight: 800, color: 'var(--gold-primary)', whiteSpace: 'nowrap' }}>
                        <span dir="ltr">{formatMoney(item.revenue)}</span> ج.م
                      </td>
                      <td>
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
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>المنتج والتوليفة</th>
                  <th>الكمية</th>
                  <th>إجمالي المبيعات</th>
                </tr>
              </thead>
              <tbody>
                {reportData.productList.map((prod, idx) => (
                  <tr key={idx}>
                    <td style={{ fontWeight: 700 }}>{prod.name}</td>
                    <td style={{ whiteSpace: 'nowrap' }}>{prod.qty} قطعة</td>
                    <td style={{ fontWeight: 800, color: 'var(--gold-primary)', whiteSpace: 'nowrap' }}>
                      {prod.revenue > 0 ? <><span dir="ltr">{formatMoney(prod.revenue)}</span> ج.م</> : '-'}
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
