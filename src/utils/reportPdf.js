import { jsPDF } from 'jspdf';

const A4_WIDTH = 1240;
const A4_HEIGHT = 1754;
const MARGIN_X = 56;
const CONTENT_WIDTH = A4_WIDTH - MARGIN_X * 2;
const PAGE_BOTTOM_Y = A4_HEIGHT - 84;

const STATUS_LABELS = {
  accepted: 'المقبولة والمسلّمة (الناجحة)',
  delivered: 'المسلّمة فقط',
  all: 'جميع الحالات',
};

const drawRoundedRect = (ctx, x, y, w, h, r) => {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
};

const fitText = (ctx, text, maxWidth) => {
  const str = String(text ?? '');
  if (ctx.measureText(str).width <= maxWidth) return str;
  let trimmed = str;
  while (trimmed.length > 1 && ctx.measureText(`${trimmed}...`).width > maxWidth) {
    trimmed = trimmed.slice(0, -1);
  }
  return `${trimmed}...`;
};

export const exportReportPdf = async ({
  reportData,
  fromDate,
  toDate,
  statusFilter,
  formatMoney,
  formatOrderCode,
}) => {
  if (typeof document === 'undefined') return;
  if (document.fonts?.ready) {
    await document.fonts.ready;
  }

  const pages = [];

  const createPage = (isFirstPage = false) => {
    const canvas = document.createElement('canvas');
    canvas.width = A4_WIDTH;
    canvas.height = A4_HEIGHT;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, A4_WIDTH, A4_HEIGHT);
    ctx.direction = 'rtl';

    if (isFirstPage) {
      // Brand Header
      ctx.fillStyle = '#2a1410';
      ctx.fillRect(0, 0, A4_WIDTH, 164);
      ctx.fillStyle = '#db8b3a';
      ctx.fillRect(0, 158, A4_WIDTH, 6);

      ctx.textAlign = 'right';
      ctx.fillStyle = '#f5b168';
      ctx.font = 'bold 38px Cairo, sans-serif';
      ctx.fillText('بن عبدالقادر - Coffee', A4_WIDTH - MARGIN_X, 68);

      ctx.fillStyle = '#f7ede2';
      ctx.font = '600 22px Cairo, sans-serif';
      const filterLabel = STATUS_LABELS[statusFilter] || 'التقرير المالي';
      ctx.fillText(
        `التقرير المالي والمبيعات  •  ${filterLabel}`,
        A4_WIDTH - MARGIN_X,
        112
      );

      ctx.fillStyle = '#d6c3b3';
      ctx.font = '600 18px Cairo, sans-serif';
      ctx.fillText(`الفترة: من ${fromDate} إلى ${toDate}`, A4_WIDTH - MARGIN_X, 142);

      ctx.textAlign = 'left';
      ctx.fillStyle = '#f7ede2';
      ctx.font = '600 18px Cairo, sans-serif';
      ctx.fillText(
        `تاريخ التصدير: ${new Date().toLocaleDateString('ar-EG')}`,
        MARGIN_X,
        68
      );
      ctx.fillStyle = '#d6c3b3';
      ctx.fillText('سوهاج • 01043494556', MARGIN_X, 102);

      pages.push({ canvas, ctx });
      return { canvas, ctx, y: 200 };
    }

    // Continuation header
    ctx.fillStyle = '#fbf7f3';
    ctx.fillRect(0, 0, A4_WIDTH, 76);
    ctx.fillStyle = '#db8b3a';
    ctx.fillRect(0, 74, A4_WIDTH, 2);
    ctx.textAlign = 'right';
    ctx.fillStyle = '#2a1410';
    ctx.font = 'bold 22px Cairo, sans-serif';
    ctx.fillText('بن عبدالقادر - Coffee (تابع التقرير المالي)', A4_WIDTH - MARGIN_X, 48);
    ctx.textAlign = 'left';
    ctx.fillStyle = '#6b5344';
    ctx.font = '600 17px Cairo, sans-serif';
    ctx.fillText(`${fromDate} — ${toDate}`, MARGIN_X, 48);

    pages.push({ canvas, ctx });
    return { canvas, ctx, y: 112 };
  };

  let page = createPage(true);

  const ensureSpace = (neededHeight) => {
    if (page.y + neededHeight > PAGE_BOTTOM_Y) {
      page = createPage(false);
    }
  };

  // KPI Summary Cards (4 columns)
  const kpis = [
    { label: 'إجمالي الإيرادات', value: `${formatMoney(reportData.totalRevenue)} ج.م` },
    { label: 'عدد الطلبات', value: `${reportData.orderCount.toLocaleString('en-US')} طلب` },
    { label: 'متوسط قيمة الطلب', value: `${formatMoney(reportData.avgOrder)} ج.م` },
    { label: 'الأكثر طلباً', value: reportData.productList[0]?.name || '-' },
  ];

  const cardGap = 16;
  const cardWidth = (CONTENT_WIDTH - cardGap * 3) / 4;
  const cardHeight = 104;

  kpis.forEach((kpi, idx) => {
    // Place right-to-left
    const x = A4_WIDTH - MARGIN_X - cardWidth - idx * (cardWidth + cardGap);
    const y = page.y;

    page.ctx.fillStyle = '#fbf7f3';
    page.ctx.strokeStyle = '#e7d7c6';
    page.ctx.lineWidth = 2;
    drawRoundedRect(page.ctx, x, y, cardWidth, cardHeight, 14);
    page.ctx.fill();
    page.ctx.stroke();

    page.ctx.textAlign = 'right';
    page.ctx.fillStyle = '#b46212';
    page.ctx.font = idx === 3 ? 'bold 20px Cairo, sans-serif' : 'bold 26px Cairo, sans-serif';
    page.ctx.fillText(
      fitText(page.ctx, kpi.value, cardWidth - 28),
      x + cardWidth - 16,
      y + 46
    );

    page.ctx.fillStyle = '#6b5344';
    page.ctx.font = '600 16px Cairo, sans-serif';
    page.ctx.fillText(kpi.label, x + cardWidth - 16, y + 82);
  });

  page.y += cardHeight + 36;

  const drawSectionTitle = (title) => {
    ensureSpace(96);
    page.ctx.textAlign = 'right';
    page.ctx.fillStyle = '#2a1410';
    page.ctx.font = 'bold 24px Cairo, sans-serif';
    page.ctx.fillText(title, A4_WIDTH - MARGIN_X, page.y + 24);
    page.ctx.fillStyle = '#db8b3a';
    page.ctx.fillRect(A4_WIDTH - MARGIN_X - 70, page.y + 34, 70, 4);
    page.y += 50;
  };

  const drawTable = ({ title, columns, rows, emptyText }) => {
    drawSectionTitle(title);

    if (!rows.length) {
      ensureSpace(54);
      page.ctx.textAlign = 'right';
      page.ctx.fillStyle = '#7a6354';
      page.ctx.font = '600 18px Cairo, sans-serif';
      page.ctx.fillText(emptyText, A4_WIDTH - MARGIN_X, page.y + 26);
      page.y += 56;
      return;
    }

    const drawTableHeader = () => {
      page.ctx.fillStyle = '#2a1410';
      drawRoundedRect(page.ctx, MARGIN_X, page.y, CONTENT_WIDTH, 46, 8);
      page.ctx.fill();

      let cursorX = A4_WIDTH - MARGIN_X;
      page.ctx.fillStyle = '#ffffff';
      page.ctx.font = 'bold 18px Cairo, sans-serif';
      columns.forEach((col) => {
        const colW = CONTENT_WIDTH * col.width;
        const pad = 14;
        if (col.align === 'left') {
          page.ctx.textAlign = 'left';
          page.ctx.fillText(col.label, cursorX - colW + pad, page.y + 30);
        } else {
          page.ctx.textAlign = 'right';
          page.ctx.fillText(col.label, cursorX - pad, page.y + 30);
        }
        cursorX -= colW;
      });
      page.y += 48;
    };

    ensureSpace(96);
    drawTableHeader();

    const rowHeight = 44;
    rows.forEach((row, rIdx) => {
      if (page.y + rowHeight > PAGE_BOTTOM_Y) {
        page = createPage(false);
        drawTableHeader();
      }

      page.ctx.fillStyle = rIdx % 2 === 0 ? '#ffffff' : '#fcf8f4';
      page.ctx.fillRect(MARGIN_X, page.y, CONTENT_WIDTH, rowHeight);

      page.ctx.strokeStyle = '#efe4d8';
      page.ctx.lineWidth = 1;
      page.ctx.beginPath();
      page.ctx.moveTo(MARGIN_X, page.y + rowHeight);
      page.ctx.lineTo(A4_WIDTH - MARGIN_X, page.y + rowHeight);
      page.ctx.stroke();

      let cursorX = A4_WIDTH - MARGIN_X;
      columns.forEach((col, cIdx) => {
        const colW = CONTENT_WIDTH * col.width;
        const pad = 14;
        const val = row[cIdx] ?? '-';
        page.ctx.fillStyle = col.highlight ? '#b46212' : '#1b0e0a';
        page.ctx.font = col.highlight || col.bold ? 'bold 17px Cairo, sans-serif' : '500 17px Cairo, sans-serif';
        const fitted = fitText(page.ctx, val, colW - pad * 2);

        if (col.align === 'left') {
          page.ctx.textAlign = 'left';
          page.ctx.fillText(fitted, cursorX - colW + pad, page.y + 28);
        } else {
          page.ctx.textAlign = 'right';
          page.ctx.fillText(fitted, cursorX - pad, page.y + 28);
        }
        cursorX -= colW;
      });

      page.y += rowHeight;
    });

    page.y += 30;
  };

  // 1. Daily Breakdown
  drawTable({
    title: 'المبيعات اليومية',
    emptyText: 'لا توجد مبيعات مسجلة في هذا النطاق الزمني.',
    columns: [
      { label: 'التاريخ', width: 0.45, bold: true },
      { label: 'عدد الطلبات', width: 0.25 },
      { label: 'المبيعات', width: 0.3, align: 'left', highlight: true },
    ],
    rows: reportData.dailyDays.map((day) => {
      const item = reportData.dailyMap[day];
      const formattedDate = new Date(`${day}T12:00:00`).toLocaleDateString('ar-EG', {
        weekday: 'short',
        day: 'numeric',
        month: 'short',
      });
      return [formattedDate, `${item.count} طلب`, `${formatMoney(item.revenue)} ج.م`];
    }),
  });

  // 2. Top Products
  drawTable({
    title: 'أداء مبيعات المنتجات',
    emptyText: 'لا توجد بيانات للأصناف المباعة.',
    columns: [
      { label: 'المنتج والتوليفة', width: 0.55, bold: true },
      { label: 'الكمية', width: 0.2 },
      { label: 'إجمالي المبيعات', width: 0.25, align: 'left', highlight: true },
    ],
    rows: reportData.productList.map((prod) => [
      prod.name,
      `${prod.qty} قطعة`,
      prod.revenue > 0 ? `${formatMoney(prod.revenue)} ج.م` : '-',
    ]),
  });

  // 3. Detailed Orders List
  drawTable({
    title: `سجل الطلبات (${reportData.orders.length})`,
    emptyText: 'لا توجد طلبات في هذه الفترة.',
    columns: [
      { label: 'رقم الطلب', width: 0.16, bold: true },
      { label: 'العميل', width: 0.28 },
      { label: 'الحالة', width: 0.16 },
      { label: 'التاريخ', width: 0.2 },
      { label: 'الإجمالي', width: 0.2, align: 'left', highlight: true },
    ],
    rows: reportData.orders.map((o) => [
      o.displayId || formatOrderCode(o.id),
      o.name || 'عميل',
      o.status || 'جديد',
      new Date(o.t).toLocaleDateString('ar-EG'),
      `${formatMoney(o.total)} ج.م`,
    ]),
  });

  // Footers + Assemble PDF
  const doc = new jsPDF({ orientation: 'portrait', unit: 'pt', format: 'a4' });
  const pdfW = doc.internal.pageSize.getWidth();
  const pdfH = doc.internal.pageSize.getHeight();

  pages.forEach(({ canvas, ctx }, index) => {
    ctx.strokeStyle = '#e7d7c6';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(MARGIN_X, A4_HEIGHT - 56);
    ctx.lineTo(A4_WIDTH - MARGIN_X, A4_HEIGHT - 56);
    ctx.stroke();

    ctx.fillStyle = '#7a6354';
    ctx.font = '600 15px Cairo, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText('بن عبدالقادر - Coffee • التقرير المالي المعتمد', A4_WIDTH - MARGIN_X, A4_HEIGHT - 28);
    ctx.textAlign = 'left';
    ctx.fillText(`صفحة ${index + 1} من ${pages.length}`, MARGIN_X, A4_HEIGHT - 28);

    const imgData = canvas.toDataURL('image/png');
    if (index > 0) doc.addPage();
    doc.addImage(imgData, 'PNG', 0, 0, pdfW, pdfH);
  });

  doc.save(`ben-abdelqader-report-${fromDate}-to-${toDate}.pdf`);
};
