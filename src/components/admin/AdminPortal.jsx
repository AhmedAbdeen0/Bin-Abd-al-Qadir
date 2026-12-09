import React, { useState } from 'react';
import { useStore } from '../../context/StoreContext';
import { LOGO } from '../../assets/logo';
import {
  LayoutDashboard,
  ShoppingCart,
  PlusCircle,
  Package,
  Coffee,
  Tag,
  Store,
  BarChart3,
  Image,
  Truck,
  LogOut,
  ArrowRight,
  Menu,
  X,
} from 'lucide-react';

import { OverviewTab } from './OverviewTab';
import { OrdersTab } from './OrdersTab';
import { AddProductTab } from './AddProductTab';
import { ManageProductsTab } from './ManageProductsTab';
import { BeansTab } from './BeansTab';
import { CategoriesTab } from './CategoriesTab';
import { DrinksTab } from './DrinksTab';
import { ReportsTab } from './ReportsTab';
import { CoversTab } from './CoversTab';
import { ShippingTab } from './ShippingTab';

export const AdminPortal = () => {
  const { isAdminOpen, setIsAdminOpen, isAdmin, adminLogout, orders } = useStore();

  const [activeTab, setActiveTab] = useState('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // لو مش أدمن أو اللوحة مش مفتوحة — ما تعرضش حاجة
  if (!isAdminOpen || !isAdmin) return null;

  const newOrdersCount = orders.filter((o) => (o.status || 'جديد') === 'جديد').length;

  const navItems = [
    { id: 'overview', label: 'نظرة عامة', shortLabel: 'عامة', icon: LayoutDashboard },
    { id: 'orders', label: 'الطلبات', shortLabel: 'الطلبات', icon: ShoppingCart, badge: newOrdersCount },
    { id: 'add-product', label: 'إضافة منتج', shortLabel: 'إضافة', icon: PlusCircle },
    { id: 'manage-products', label: 'إدارة المنتجات', shortLabel: 'المنتجات', icon: Package },
    { id: 'categories', label: 'الأقسام والفئات', shortLabel: 'الأقسام', icon: Tag },
    { id: 'beans', label: 'أنواع البن', shortLabel: 'البن', icon: Coffee },
    { id: 'drinks', label: 'مشروبات المحل', shortLabel: 'المشروبات', icon: Store },
    { id: 'shipping', label: 'التوصيل والشحن', shortLabel: 'التوصيل', icon: Truck },
    { id: 'reports', label: 'التقارير والمبيعات', shortLabel: 'التقارير', icon: BarChart3 },
    { id: 'covers', label: 'صورة الغلاف', shortLabel: 'الغلاف', icon: Image },
  ];

  const handleSelectTab = (id) => {
    setActiveTab(id);
    setMobileMenuOpen(false);
  };

  return (
    <div className="admin-overlay" role="dialog" aria-modal="true" aria-label="لوحة إدارة بن عبدالقادر">
      {/* Unified Sticky Top Chrome (Header + Mobile Tab Strip) */}
      <div className="admin-top-chrome">
        <header className="admin-header">
          <div className="admin-brand-group">
            <button
              type="button"
              className="admin-mobile-menu-btn"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label={mobileMenuOpen ? 'إغلاق قائمة الإدارة' : 'فتح قائمة الإدارة'}
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
            <img src={LOGO} alt="" className="admin-header-logo" />
            <div className="admin-title-wrap">
              <strong className="admin-header-title">لوحة إدارة بن عبدالقادر</strong>
              <div className="admin-header-sub">نظام إدارة المتجر والمبيعات</div>
            </div>
          </div>

          <div className="admin-header-actions">
            <button
              type="button"
              className="btn btn-primary btn-sm admin-action-btn"
              onClick={() => setIsAdminOpen(false)}
            >
              <ArrowRight size={15} />
              <span className="admin-action-label-full">رجوع للمتجر</span>
              <span className="admin-action-label-short">المتجر</span>
            </button>

            <button
              type="button"
              className="btn btn-outline btn-sm admin-logout-btn"
              onClick={adminLogout}
            >
              <LogOut size={14} />
              <span>خروج</span>
            </button>
          </div>
        </header>

        {/* Mobile/Tablet Horizontal Scrollable Quick Tabs (never overlaps header) */}
        <nav className="admin-mobile-tabs" aria-label="تبويبات الإدارة السريعة">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                className={`admin-mobile-tab ${activeTab === item.id ? 'active' : ''}`}
                onClick={() => handleSelectTab(item.id)}
              >
                <Icon size={16} />
                <span>{item.label}</span>
                {item.badge > 0 && <span className="admin-tab-count">{item.badge}</span>}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Collapsible Mobile/Tablet Drawer Overlay */}
      {mobileMenuOpen && (
        <>
          <div className="admin-drawer-backdrop" onClick={() => setMobileMenuOpen(false)} />
          <nav className="admin-mobile-drawer" aria-label="قائمة أقسام الإدارة">
            <div className="admin-drawer-head">
              <span>أقسام لوحة الإدارة</span>
              <button
                type="button"
                className="drawer-close"
                style={{ color: '#f7ede2' }}
                onClick={() => setMobileMenuOpen(false)}
                aria-label="إغلاق"
              >
                <X size={20} />
              </button>
            </div>
            <div className="admin-drawer-links">
              {navItems.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    type="button"
                    className={`admin-nav-item ${activeTab === item.id ? 'active' : ''}`}
                    onClick={() => handleSelectTab(item.id)}
                  >
                    <Icon size={18} />
                    <span style={{ flex: 1 }}>{item.label}</span>
                    {item.badge > 0 && <span className="admin-tab-count">{item.badge}</span>}
                  </button>
                );
              })}
            </div>
          </nav>
        </>
      )}

      {/* Admin Dashboard Layout */}
      <div className="admin-layout">
        {/* Desktop Sidebar */}
        <nav className="admin-sidebar" aria-label="أقسام الإدارة">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                className={`admin-nav-item ${activeTab === item.id ? 'active' : ''}`}
                onClick={() => handleSelectTab(item.id)}
              >
                <Icon size={18} />
                <span style={{ flex: 1 }}>{item.label}</span>
                {item.badge > 0 && <span className="admin-tab-count">{item.badge}</span>}
              </button>
            );
          })}
        </nav>

        {/* Main Workspace Area */}
        <main className="admin-content">
          {activeTab === 'overview' && <OverviewTab onNavigateTab={(tab) => handleSelectTab(tab)} />}
          {activeTab === 'orders' && <OrdersTab />}
          {activeTab === 'add-product' && <AddProductTab onProductCreated={() => handleSelectTab('manage-products')} />}
          {activeTab === 'manage-products' && <ManageProductsTab />}
          {activeTab === 'categories' && <CategoriesTab />}
          {activeTab === 'beans' && <BeansTab />}
          {activeTab === 'drinks' && <DrinksTab />}
          {activeTab === 'shipping' && <ShippingTab />}
          {activeTab === 'reports' && <ReportsTab />}
          {activeTab === 'covers' && <CoversTab />}
        </main>
      </div>
    </div>
  );
};
