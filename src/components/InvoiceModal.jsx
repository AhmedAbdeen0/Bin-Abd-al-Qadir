import React from 'react';
import { createPortal } from 'react-dom';
import { formatMoney, formatOrderCode, getOrderTotals } from '../services/api';
import { LOGO } from '../assets/logo';
import { X, MessageCircle, Download, Copy, Printer } from 'lucide-react';

export const buildInvoiceText = (order) => {
  const code = order.displayId || formatOrderCode(order.id);
  const dateStr = new Date(order.t).toLocaleString('ar-EG');
  const address = [order.gov, order.addr].filter(Boolean).join(' - ') || 'غير محدد';
  const { subtotal, shippingFee, hasShippingInfo, total } = getOrderTotals(order);
  const itemsLines = (order.items || [])
    .map((item) => {
      if (typeof item === 'string') return `• ${item}`;
      const specs = [
        item.variant,
        item.roast ? `تحميص ${item.roast}` : '',
        item.grind ? `طحن ${item.grind}` : '',
        item.weight,
      ]
        .filter(Boolean)
        .join(' • ');
      const lineTotal = item.lineTotal ?? ((Number(item.price) || 0) * (Number(item.qty) || 1));
      return `• ${item.name}${specs ? ` (${specs})` : ''} × ${item.qty}${lineTotal > 0 ? ` = ${formatMoney(lineTotal)} ج.م` : ''}`;
    })
    .join('\n');

  return [
    '☕ *فاتورة إلكترونية — بن عبدالقادر Coffee*',
    `رقم الطلب: *${code}*`,
    `التاريخ: ${dateStr}`,
    `العميل: ${order.name}`,
    order.phone ? `الموبايل: ${order.phone}` : '',
    `العنوان: ${address}`,
    order.note ? `ملاحظات: ${order.note}` : '',
    '──────────────────',
    '*الأصناف:*',
    itemsLines,
    '──────────────────',
    hasShippingInfo ? `مجموع الأصناف: ${formatMoney(subtotal)} ج.م` : '',
    hasShippingInfo ? `التوصيل: ${shippingFee > 0 ? `${formatMoney(shippingFee)} ج.م` : 'مجاني'}` : '',
    `*الإجمالي المستحق (الدفع عند الاستلام): ${formatMoney(total)} ج.م*`,
    '',
    'شكراً لاختياركم بن عبدالقادر — سوهاج (01043494556)',
  ]
    .filter(Boolean)
    .join('\n');
};

export const renderInvoicePngBlob = (order) =>
  new Promise((resolve) => {
    const items = order.items || [];
    const { subtotal, shippingFee, hasShippingInfo, total } = getOrderTotals(order);
    const width = 720;
    const baseHeight = 460 + Math.max(1, items.length) * 62 + (order.note ? 44 : 0) + (hasShippingInfo ? 64 : 0);
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = baseHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) return resolve(null);

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, width, baseHeight);

    ctx.fillStyle = '#2a1410';
    ctx.fillRect(0, 0, width, 128);
    ctx.fillStyle = '#db8b3a';
    ctx.fillRect(0, 124, width, 4);

    ctx.direction = 'rtl';
    ctx.textAlign = 'right';

    ctx.fillStyle = '#f5b168';
    ctx.font = 'bold 30px Cairo, sans-serif';
    ctx.fillText('بن عبدالقادر - Coffee', width - 36, 54);

    ctx.fillStyle = '#f7ede2';
    ctx.font = '600 17px Cairo, sans-serif';
    ctx.fillText('فاتورة طلب إلكترونية • سوهاج • 01043494556', width - 36, 94);

    let y = 172;
    const code = order.displayId || formatOrderCode(order.id);
    const address = [order.gov, order.addr].filter(Boolean).join(' - ') || 'غير محدد';

    ctx.fillStyle = '#1b0e0a';
    ctx.font = 'bold 21px Cairo, sans-serif';
    ctx.fillText(`رقم الطلب: ${code}`, width - 36, y);

    ctx.textAlign = 'left';
    ctx.fillStyle = '#6b5344';
    ctx.font = '600 16px Cairo, sans-serif';
    ctx.fillText(new Date(order.t).toLocaleDateString('ar-EG'), 36, y);

    ctx.textAlign = 'right';
    y += 38;
    ctx.fillStyle = '#2a1410';
    ctx.font = '600 18px Cairo, sans-serif';
    ctx.fillText(`العميل: ${order.name}   •   الموبايل: ${order.phone || '-'}`, width - 36, y);

    y += 32;
    ctx.fillStyle = '#5c4033';
    ctx.font = '500 17px Cairo, sans-serif';
    ctx.fillText(`العنوان: ${address}`.slice(0, 62), width - 36, y);

    if (order.note) {
      y += 32;
      ctx.fillStyle = '#8b4f15';
      ctx.font = '600 15px Cairo, sans-serif';
      ctx.fillText(`ملاحظات: ${order.note}`.slice(0, 68), width - 36, y);
    }

    y += 28;
    ctx.fillStyle = '#fbf7f3';
    ctx.fillRect(32, y, width - 64, 40);
    ctx.fillStyle = '#2a1410';
    ctx.font = 'bold 17px Cairo, sans-serif';
    ctx.fillText('الصنف والمواصفات', width - 44, y + 26);
    ctx.textAlign = 'left';
    ctx.fillText('السعر', 44, y + 26);
    ctx.textAlign = 'right';

    y += 58;
    items.forEach((item) => {
      if (typeof item === 'string') {
        ctx.fillStyle = '#1b0e0a';
        ctx.font = '600 17px Cairo, sans-serif';
        ctx.fillText(`• ${item}`, width - 44, y);
        y += 46;
        return;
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
      const lineTotal = item.lineTotal ?? ((Number(item.price) || 0) * (Number(item.qty) || 1));

      ctx.fillStyle = '#1b0e0a';
      ctx.font = 'bold 18px Cairo, sans-serif';
      ctx.fillText(item.name, width - 44, y);

      if (lineTotal > 0) {
        ctx.textAlign = 'left';
        ctx.fillStyle = '#a05a14';
        ctx.font = 'bold 18px Cairo, sans-serif';
        ctx.fillText(`${formatMoney(lineTotal)} ج.م`, 44, y + 8);
        ctx.textAlign = 'right';
      }

      y += 24;
      ctx.fillStyle = '#6b5344';
      ctx.font = '500 15px Cairo, sans-serif';
      ctx.fillText(specs, width - 44, y);

      y += 14;
      ctx.strokeStyle = '#efe4d8';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(36, y);
      ctx.lineTo(width - 36, y);
      ctx.stroke();

      y += 24;
    });

    if (hasShippingInfo) {
      y += 6;
      ctx.fillStyle = '#5c4033';
      ctx.font = '600 17px Cairo, sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText('مجموع الأصناف:', width - 44, y + 18);
      ctx.textAlign = 'left';
      ctx.fillText(`${formatMoney(subtotal)} ج.م`, 44, y + 18);

      y += 28;
      ctx.textAlign = 'right';
      ctx.fillStyle = shippingFee === 0 ? '#166534' : '#5c4033';
      ctx.fillText('التوصيل:', width - 44, y + 18);
      ctx.textAlign = 'left';
      ctx.fillText(shippingFee > 0 ? `${formatMoney(shippingFee)} ج.م` : 'مجاني', 44, y + 18);

      ctx.textAlign = 'right';
      y += 30;
    }

    y += 10;
    ctx.fillStyle = '#fbf7f3';
    ctx.strokeStyle = '#db8b3a';
    ctx.lineWidth = 2;
    ctx.fillRect(32, y, width - 64, 58);
    ctx.strokeRect(32, y, width - 64, 58);

    ctx.fillStyle = '#2a1410';
    ctx.font = 'bold 20px Cairo, sans-serif';
    ctx.fillText('الإجمالي المستحق (الدفع عند الاستلام):', width - 48, y + 36);

    ctx.textAlign = 'left';
    ctx.fillStyle = '#b46212';
    ctx.font = 'bold 22px Cairo, sans-serif';
    ctx.fillText(`${formatMoney(total)} ج.م`, 48, y + 36);

    ctx.textAlign = 'center';
    ctx.fillStyle = '#7a6354';
    ctx.font = '600 15px Cairo, sans-serif';
    ctx.fillText('شكراً لاختياركم بن عبدالقادر — تحميص يومي طازج على أصوله', width / 2, y + 92);

    canvas.toBlob((blob) => resolve(blob), 'image/png');
  });

export const InvoiceModal = ({ order, onClose, showToast, showSendToCustomer = true }) => {
  if (!order || typeof document === 'undefined') return null;

  const orderCode = order.displayId || formatOrderCode(order.id);
  const cleanPhone = String(order.phone || '').replace(/\D/g, '');
  const { subtotal, shippingFee, hasShippingInfo, total } = getOrderTotals(order);

  const handleSavePng = async () => {
    const blob = await renderInvoicePngBlob(order);
    if (!blob) {
      showToast?.('تعذر تجهيز صورة الفاتورة', 'error');
      return;
    }
    const fileName = `invoice-${orderCode.replace(/[^\w\u0621-\u064A-]+/g, '')}.png`;
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast?.('تم تنزيل الفاتورة كصورة');
  };

  const handleCopyText = async () => {
    try {
      await navigator.clipboard.writeText(buildInvoiceText(order));
      showToast?.('تم نسخ الفاتورة نصياً');
    } catch {
      showToast?.('تعذر نسخ النص', 'error');
    }
  };

  return createPortal(
    <div className="invoice-portal-root">
      <div className="modal-overlay invoice-modal-overlay no-print" onClick={onClose} />
      <div className="modal-sheet invoice-preview-modal" role="dialog" aria-modal="true" aria-label="معاينة فاتورة الطلب">
        <div className="modal-header no-print">
          <h3>فاتورة {orderCode}</h3>
          <button className="drawer-close" onClick={onClose} aria-label="إغلاق">
            <X size={20} />
          </button>
        </div>

        <div className="print-invoice-sheet">
          <div className="invoice-brand-head">
            <img src={LOGO} alt="بن عبدالقادر" className="invoice-brand-logo" />
            <div>
              <div className="invoice-brand-name">بن عبدالقادر - Coffee</div>
              <div className="invoice-brand-sub">سوهاج • ميدان الشهيد عبدالمنعم رياض وأول القيسارية</div>
              <div className="invoice-brand-sub">هاتف / واتساب: 01043494556</div>
            </div>
          </div>

          <div className="invoice-meta-grid">
            <div><strong>رقم الطلب:</strong> {orderCode}</div>
            <div><strong>التاريخ:</strong> {new Date(order.t).toLocaleString('ar-EG')}</div>
            <div><strong>العميل:</strong> {order.name}</div>
            <div><strong>الموبايل:</strong> <span dir="ltr">{order.phone || '-'}</span></div>
            <div style={{ gridColumn: '1 / -1' }}>
              <strong>العنوان:</strong> {[order.gov, order.addr].filter(Boolean).join(' - ') || 'غير محدد'}
            </div>
            {order.note && (
              <div style={{ gridColumn: '1 / -1' }}>
                <strong>ملاحظات:</strong> {order.note}
              </div>
            )}
          </div>

          <table className="invoice-table">
            <thead>
              <tr>
                <th>الصنف والمواصفات</th>
                <th>الكمية</th>
                <th>الإجمالي</th>
              </tr>
            </thead>
            <tbody>
              {(order.items || []).map((item, idx) => {
                if (typeof item === 'string') {
                  return (
                    <tr key={idx}>
                      <td colSpan={3}>{item}</td>
                    </tr>
                  );
                }
                const specs = [
                  item.variant,
                  item.roast ? `تحميص ${item.roast}` : '',
                  item.grind ? `طحن ${item.grind}` : '',
                  item.weight,
                ]
                  .filter(Boolean)
                  .join(' • ');
                const lineTotal = item.lineTotal ?? ((Number(item.price) || 0) * (Number(item.qty) || 1));
                return (
                  <tr key={idx}>
                    <td>
                      <strong>{item.name}</strong>
                      {specs && <div className="invoice-item-specs">{specs}</div>}
                    </td>
                    <td>{item.qty}</td>
                    <td style={{ whiteSpace: 'nowrap' }}>
                      {lineTotal > 0 ? <><span dir="ltr">{formatMoney(lineTotal)}</span> ج.م</> : '-'}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          {hasShippingInfo && (
            <div className="invoice-summary-rows">
              <div className="invoice-summary-row">
                <span>مجموع الأصناف:</span>
                <span dir="ltr">{formatMoney(subtotal)} ج.م</span>
              </div>
              <div
                className="invoice-summary-row"
                style={{ color: shippingFee === 0 ? '#166534' : undefined, fontWeight: shippingFee === 0 ? 700 : undefined }}
              >
                <span>التوصيل:</span>
                <span>
                  {shippingFee > 0 ? <><span dir="ltr">{formatMoney(shippingFee)}</span> ج.م</> : 'مجاني'}
                </span>
              </div>
            </div>
          )}

          <div className="invoice-total-bar">
            <span>الإجمالي المستحق (الدفع عند الاستلام):</span>
            <strong><span dir="ltr">{formatMoney(total)}</span> ج.م</strong>
          </div>

          <div className="invoice-footer-note">
            شكراً لاختياركم بن عبدالقادر — تحميص يومي طازج على أصوله
          </div>
        </div>

        <div className="invoice-actions-grid no-print">
          {showSendToCustomer && cleanPhone && (
            <a
              href={`https://wa.me/2${cleanPhone}?text=${encodeURIComponent(buildInvoiceText(order))}`}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-primary"
              style={{ textDecoration: 'none', gridColumn: '1 / -1' }}
            >
              <MessageCircle size={16} />
              <span>إرسال الفاتورة للعميل على واتساب</span>
            </a>
          )}

          <button type="button" className="btn btn-outline btn-sm" onClick={handleSavePng}>
            <Download size={15} />
            <span>حفظ كصورة</span>
          </button>

          <button type="button" className="btn btn-outline btn-sm" onClick={handleCopyText}>
            <Copy size={15} />
            <span>نسخ النص</span>
          </button>

          <button type="button" className="btn btn-outline btn-sm" onClick={() => window.print()}>
            <Printer size={15} />
            <span>طباعة / PDF</span>
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
};
