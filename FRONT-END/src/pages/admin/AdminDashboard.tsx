import React, { useState } from 'react';
import { Menu, Home, Users, Package, ShoppingCart, FileText, DollarSign, Settings, LogOut, ChevronRight, Search, Bell, User, Filter, MoreVertical } from 'lucide-react';
import { useNavigate, Outlet, Link } from 'react-router-dom';

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [selectedMenu, setSelectedMenu] = useState('Dashboards');
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const menuItems = [
    { name: 'Dashboards', icon: Home, hasSubmenu: true, path: '/admin' },
    { name: 'Người dùng', icon: FileText, hasSubmenu: true, path: '/admin/users' },
    { name: 'Sản phẩm', icon: Package, hasSubmenu: true, path: '/admin/products' },
    { name: 'Đơn hàng', icon: ShoppingCart, hasSubmenu: true, path: '/admin/orders' },
    { name: 'Khách hàng', icon: Users, hasSubmenu: true, path: '/admin/customers' },
    { name: 'Nhân viên', icon: Users, hasSubmenu: true, path: '/admin/employees' },
    { name: 'Thanh toán', icon: DollarSign, hasSubmenu: true, path: '/admin/payments' },
    { name: 'Nhà cung cấp', icon: Package, hasSubmenu: true, path: '/admin/suppliers' },
    { name: 'Danh mục', icon: Menu, hasSubmenu: true, path: '/admin/categories' },
    { name: 'Phản hồi', icon: FileText, hasSubmenu: true, path: '/admin/feedback' },
    { name: 'Cài đặt', icon: Settings, hasSubmenu: true },
  ];

  const statsCards = [
    {
      value: '48/86',
      label: 'Converted Leads',
      completed: 52,
      percentage: '63%',
      color: 'orange'
    },
    {
      value: '16/20',
      label: 'Projects In Progress',
      completed: 16,
      percentage: '78%',
      color: 'green'
    },
    {
      value: '46.59%',
      label: 'Conversion Rate',
      amount: '$2,254',
      percentage: '46%',
      color: 'red'
    }
  ];

  return (
    <div style={{ display: 'flex', height: '100vh', backgroundColor: '#f9fafb', fontFamily: 'system-ui, -apple-system, sans-serif' }}>
      {/* Sidebar */}
      <div style={{
        width: sidebarOpen ? '256px' : '80px',
        backgroundColor: 'white',
        borderRight: '1px solid #e5e7eb',
        transition: 'width 0.3s',
        display: 'flex',
        flexDirection: 'column',
        flexShrink: 0
      }}>
        {/* Logo */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '16px',
          borderBottom: '1px solid #e5e7eb'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <div style={{
              width: '40px',
              height: '40px',
              backgroundColor: '#2563eb',
              borderRadius: '8px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'white',
              fontWeight: 'bold',
              fontSize: '20px'
            }}>
              A
            </div>
            {sidebarOpen && <span style={{ fontWeight: 600, color: '#1f2937' }}>Aquafeed management</span>}
          </div>
        </div>

        {/* Navigation */}
        <nav style={{ padding: '16px', flex: 1, overflowY: 'auto' }}>
          <div style={{ fontSize: '11px', fontWeight: 600, color: '#9ca3af', marginBottom: '12px', textTransform: 'uppercase' }}>
            {sidebarOpen && 'Quản lý'}
          </div>
          {menuItems.map((item) => (
            <button
              key={item.name}
              onClick={() => {
                setSelectedMenu(item.name);
                if (item.path) {
                  navigate(item.path);
                }
              }}
              style={{
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '10px 12px',
                borderRadius: '8px',
                border: 'none',
                backgroundColor: selectedMenu === item.name ? '#eff6ff' : 'transparent',
                color: selectedMenu === item.name ? '#2563eb' : '#4b5563',
                cursor: 'pointer',
                transition: 'all 0.2s',
                marginBottom: '4px'
              }}
              onMouseEnter={(e) => {
                if (selectedMenu !== item.name) {
                  e.currentTarget.style.backgroundColor = '#f9fafb';
                }
              }}
              onMouseLeave={(e) => {
                if (selectedMenu !== item.name) {
                  e.currentTarget.style.backgroundColor = 'transparent';
                }
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <item.icon size={20} />
                {sidebarOpen && <span style={{ fontSize: '14px', fontWeight: 500 }}>{item.name}</span>}
              </div>
              {sidebarOpen && item.hasSubmenu && <ChevronRight size={16} />}
            </button>
          ))}
        </nav>

        {/* Bottom Section */}
        <div style={{ padding: '16px', borderTop: '1px solid #e5e7eb' }}>
          <Link to="/login" style={{
            width: '100%',
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            padding: '10px 12px',
            color: '#4b5563',
            backgroundColor: 'transparent',
            border: 'none',
            borderRadius: '8px',
            cursor: 'pointer',
            transition: 'background-color 0.2s'
          }}
            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#f9fafb'}
            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
          >
            <LogOut size={20} />
            {sidebarOpen && <span style={{ fontSize: '14px', fontWeight: 500 }}>Đăng xuất</span>}
          </Link>
        </div>
      </div>

      {/* Main Content */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        {/* Header */}
        <header style={{ backgroundColor: 'white', borderBottom: '1px solid #e5e7eb', padding: '16px 24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
              <button
                onClick={() => setSidebarOpen(!sidebarOpen)}
                style={{
                  padding: '8px',
                  backgroundColor: 'transparent',
                  border: 'none',
                  borderRadius: '8px',
                  cursor: 'pointer'
                }}
                onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#f3f4f6'}
                onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
              >
                <Menu size={20} />
              </button>
              <button style={{
                padding: '8px 16px',
                backgroundColor: '#2563eb',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                fontSize: '14px',
                fontWeight: 500,
                cursor: 'pointer'
              }}>
                + MEGA MENU
              </button>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
              <div style={{ position: 'relative' }}>
                <Search style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#9ca3af' }} size={18} />
                <input
                  type="text"
                  placeholder="Search..."
                  style={{
                    paddingLeft: '40px',
                    paddingRight: '16px',
                    paddingTop: '8px',
                    paddingBottom: '8px',
                    border: '1px solid #e5e7eb',
                    borderRadius: '8px',
                    width: '256px',
                    outline: 'none',
                    fontSize: '14px'
                  }}
                />
              </div>
              <button style={{ padding: '8px', backgroundColor: 'transparent', border: 'none', borderRadius: '8px', cursor: 'pointer', position: 'relative' }}>
                <Bell size={20} />
                <span style={{ position: 'absolute', top: '4px', right: '4px', width: '8px', height: '8px', backgroundColor: '#22c55e', borderRadius: '50%' }}></span>
              </button>
              <button style={{ padding: '8px', backgroundColor: 'transparent', border: 'none', borderRadius: '8px', cursor: 'pointer', position: 'relative' }}>
                <Bell size={20} />
                <span style={{ position: 'absolute', top: '4px', right: '4px', width: '8px', height: '8px', backgroundColor: '#ef4444', borderRadius: '50%' }}></span>
              </button>
              <div style={{ width: '40px', height: '40px', backgroundColor: '#d1d5db', borderRadius: '50%', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <User size={24} />
              </div>
            </div>
          </div>
        </header>

        {/* Content Area - Thêm Outlet ở đây */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '24px' }}>
          <Outlet /> {/* Child routes sẽ render ở đây */}
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;