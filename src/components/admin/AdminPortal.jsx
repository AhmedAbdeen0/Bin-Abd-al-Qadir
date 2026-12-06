import React, { useState } from 'react';
import { useStore } from '../../context/StoreContext';
import { LOGO } from '../../assets/logo';
import {
  LayoutDashboard,
  ShoppingCart,
  PlusCircle,
  Package,
  Coffee,
  BarChart3,
  Image,
  LogOut,
  ArrowRight,
} from 'lucide-react';

import { OverviewTab } from './OverviewTab';
import { OrdersTab } from './OrdersTab';
import { AddProductTab } from './AddProductTab';
import { ManageProductsTab } from './ManageProductsTab';
import { BeansTab } from './BeansTab';
import { ReportsTab } from './ReportsTab';
import { CoversTab } from './CoversTab';

export const AdminPortal = () => {
  const { isAdminOpen, setIsAdminOpen, isAdmin, adminLogout } = useStore();

  const [activeTab, setActiveTab] = useState('overview');

  // لو مش أدمن أو اللوحة مش مفتوحة — ما تعرضش حاجة
  if (!isAdminOpen || !isAdmin) return null;

  const navItems = [
    { id: 'overview', label: 'نظرة عامة', icon: LayoutDashboard },
    { id: 'orders', label: 'الطلبات', icon: ShoppingCart },
    { id: 'add-product', label: 'إضافة منتج', icon: PlusCircle },
    { id: 'manage-products', label: 'إدارة المنتجات', icon: Package },
    { id: 'beans', label: 'أنواع البن', icon: Coffee },
    { id: 'reports', label: 'التقارير والمبيعات', icon: BarChart3 },
    { id: 'covers', label: 'صورة الغلاف', icon: Image },
  ];

  return (
    <div className="admin-overlay" role="dialog" aria-modal="true">
      {/* Admin Top Header */}
      <header className="admin-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <img src={LOGO} alt="" style={{ height: '38px', borderRadius: '4px' }} />
          <div>
            <strong style={{ fontSize: '18px', color: 'var(--gold-primary)' }}>لوحة إدارة بن عبدالقادر</strong>
            <div style={{ fontSize: '11px', color: '#e4d0ba', opacity: 0.8 }}>نظام إدارة المتجر والمبيعات</div>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <button
            className="btn btn-primary btn-sm"
            onClick={() => setIsAdminOpen(false)}
          >
            <ArrowRight size={15} />
            رجوع للمتجر
          </button>

          <button
            className="btn btn-outline btn-sm"
            onClick={adminLogout}
            style={{ color: '#fff', borderColor: 'rgba(255,255,255,0.2)' }}
          >
            <LogOut size={14} />
            خروج
          </button>
        </div>
      </header>

      {/* Admin Dashboard Layout */}
      <div className="admin-layout">
        {/* Navigation Sidebar */}
        <nav className="admin-sidebar" aria-label="أقسام الإدارة">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                className={`admin-nav-item ${activeTab === item.id ? 'active' : ''}`}
                onClick={() => setActiveTab(item.id)}
              >
                <Icon size={18} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Main Workspace Area */}
        <main className="admin-content">
          {activeTab === 'overview' && <OverviewTab onNavigateTab={(tab) => setActiveTab(tab)} />}
          {activeTab === 'orders' && <OrdersTab />}
          {activeTab === 'add-product' && <AddProductTab onProductCreated={() => setActiveTab('manage-products')} />}
          {activeTab === 'manage-products' && <ManageProductsTab />}
          {activeTab === 'beans' && <BeansTab />}
          {activeTab === 'reports' && <ReportsTab />}
          {activeTab === 'covers' && <CoversTab />}
        </main>
      </div>
    </div>
  );
};
