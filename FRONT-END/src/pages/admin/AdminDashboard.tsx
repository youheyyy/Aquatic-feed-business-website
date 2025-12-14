import React, { useState, useEffect } from 'react';
import { Menu, Home, Users, Package, ShoppingCart, FileText, DollarSign, Settings, LogOut, ChevronRight, Search, Bell, User, Filter, MoreVertical, Clock } from 'lucide-react';
import { useNavigate, Outlet, Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { RootState } from '../../store/store';


const BACKEND_URL = 'http://localhost:5000';

const AdminDashboard = () => {
  const navigate = useNavigate();
  const { user } = useSelector((state: RootState) => state.auth);
  const [selectedMenu, setSelectedMenu] = useState('Dashboards');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [showNotifications, setShowNotifications] = useState(false);
  const [recentOrders, setRecentOrders] = useState<any[]>([]);
  const [notificationCount, setNotificationCount] = useState(0);
  const [showToast, setShowToast] = useState(false);
  const hasShownToastRef = React.useRef(false);


  // Fetch recent orders for notifications
  useEffect(() => {
    // Reset the toast flag on mount so it shows every time user logs in
    hasShownToastRef.current = false;

    const fetchRecentOrders = async () => {
      try {
        const response = await fetch('http://localhost:5000/api/order?page=1&limit=5&status=Pending');
        const data = await response.json();

        if (data.success) {
          const orderCount = data.count || 0; // Fixed: use data.count instead of data.pagination?.total
          setRecentOrders(data.data || []);
          setNotificationCount(orderCount);

          // Show toast on first load if there are new orders
          if (!hasShownToastRef.current && orderCount > 0) {
            setShowToast(true);
            hasShownToastRef.current = true;

            // Auto-hide toast after 2 seconds
            setTimeout(() => {
              setShowToast(false);
            }, 2000);
          }
        }
      } catch (error) {
        console.error('Error fetching notifications:', error);
      }
    };

    fetchRecentOrders();
    // Poll every 30 seconds for new orders
    const interval = setInterval(fetchRecentOrders, 30000);
    return () => clearInterval(interval);
  }, []);

  const formatTimeAgo = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);

    if (diffMins < 1) return 'Vừa xong';
    if (diffMins < 60) return `${diffMins} phút trước`;
    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return `${diffHours} giờ trước`;
    const diffDays = Math.floor(diffHours / 24);
    return `${diffDays} ngày trước`;
  };

  const menuItems = [
    { name: 'Dashboards', icon: Home, hasSubmenu: true, path: '/admin' },
    { name: 'Người dùng', icon: FileText, hasSubmenu: true, path: '/admin/users' },
    { name: 'Sản phẩm', icon: Package, hasSubmenu: true, path: '/admin/products' },
    { name: 'Đơn hàng', icon: ShoppingCart, hasSubmenu: true, path: '/admin/orders' },
    { name: 'Khách hàng', icon: Users, hasSubmenu: true, path: '/admin/customers' },
    { name: 'Nhân viên', icon: Users, hasSubmenu: true, path: '/admin/employees' },
    { name: 'Thanh toán', icon: DollarSign, hasSubmenu: true, path: '/admin/payments' },
    { name: 'Kho', icon: Package, hasSubmenu: true, path: '/admin/warehouses' },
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
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
              {/* Notification Button with Dropdown */}
              <div
                style={{ position: 'relative' }}
                onMouseEnter={() => setShowNotifications(true)}
                onMouseLeave={() => setShowNotifications(false)}
              >
                <button
                  style={{
                    padding: '8px',
                    backgroundColor: 'transparent',
                    border: 'none',
                    borderRadius: '8px',
                    cursor: 'pointer',
                    position: 'relative',
                    transition: 'background-color 0.2s'
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#f3f4f6'}
                  onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                >
                  <Bell size={20} color="#4b5563" />
                  {notificationCount > 0 && (
                    <span style={{
                      position: 'absolute',
                      top: '4px',
                      right: '4px',
                      minWidth: '18px',
                      height: '18px',
                      backgroundColor: '#ef4444',
                      borderRadius: '10px',
                      border: '2px solid white',
                      fontSize: '10px',
                      fontWeight: 'bold',
                      color: 'white',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      padding: '0 4px'
                    }}>
                      {notificationCount > 99 ? '99+' : notificationCount}
                    </span>
                  )}
                </button>

                {/* Notification Dropdown */}
                {showNotifications && (
                  <div style={{
                    position: 'absolute',
                    top: '100%',
                    right: 0,
                    marginTop: '8px',
                    width: '380px',
                    maxHeight: '500px',
                    backgroundColor: 'white',
                    borderRadius: '12px',
                    boxShadow: '0 10px 40px rgba(0, 0, 0, 0.15)',
                    border: '1px solid #e5e7eb',
                    zIndex: 1000,
                    overflow: 'hidden',
                    animation: 'slideDown 0.2s ease-out'
                  }}>
                    {/* Dropdown Header */}
                    <div style={{
                      padding: '16px 20px',
                      borderBottom: '1px solid #e5e7eb',
                      backgroundColor: '#f9fafb'
                    }}>
                      <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between'
                      }}>
                        <h3 style={{
                          margin: 0,
                          fontSize: '16px',
                          fontWeight: '600',
                          color: '#1f2937'
                        }}>
                          Thông báo đơn hàng
                        </h3>
                        {notificationCount > 0 && (
                          <span style={{
                            backgroundColor: '#ef4444',
                            color: 'white',
                            fontSize: '12px',
                            fontWeight: '600',
                            padding: '2px 8px',
                            borderRadius: '12px'
                          }}>
                            {notificationCount} mới
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Notification List */}
                    <div style={{
                      maxHeight: '400px',
                      overflowY: 'auto'
                    }}>
                      {recentOrders.length > 0 ? (
                        recentOrders.map((order: any, index: number) => (
                          <div
                            key={order.order_id || index}
                            onClick={() => navigate('/admin/orders')}
                            style={{
                              padding: '16px 20px',
                              borderBottom: index < recentOrders.length - 1 ? '1px solid #f3f4f6' : 'none',
                              cursor: 'pointer',
                              transition: 'background-color 0.2s',
                              backgroundColor: 'white'
                            }}
                            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#f9fafb'}
                            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'white'}
                          >
                            <div style={{ display: 'flex', gap: '12px' }}>
                              {/* Icon */}
                              <div style={{
                                width: '40px',
                                height: '40px',
                                borderRadius: '50%',
                                backgroundColor: '#fef3c7',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                flexShrink: 0
                              }}>
                                <ShoppingCart size={20} color="#f59e0b" />
                              </div>

                              {/* Content */}
                              <div style={{ flex: 1, minWidth: 0 }}>
                                <div style={{
                                  display: 'flex',
                                  alignItems: 'flex-start',
                                  justifyContent: 'space-between',
                                  marginBottom: '4px'
                                }}>
                                  <p style={{
                                    margin: 0,
                                    fontSize: '14px',
                                    fontWeight: '600',
                                    color: '#1f2937',
                                    overflow: 'hidden',
                                    textOverflow: 'ellipsis',
                                    whiteSpace: 'nowrap'
                                  }}>
                                    Đơn hàng #{order.order_id}
                                  </p>
                                  <span style={{
                                    fontSize: '11px',
                                    color: '#9ca3af',
                                    flexShrink: 0,
                                    marginLeft: '8px',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '4px'
                                  }}>
                                    <Clock size={12} />
                                    {formatTimeAgo(order.created_at)}
                                  </span>
                                </div>
                                <p style={{
                                  margin: '0 0 6px 0',
                                  fontSize: '13px',
                                  color: '#6b7280'
                                }}>
                                  Khách hàng: <span style={{ fontWeight: '500', color: '#374151' }}>{order.customer_name || 'N/A'}</span>
                                </p>
                                <div style={{
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'space-between'
                                }}>
                                  <span style={{
                                    fontSize: '14px',
                                    fontWeight: '600',
                                    color: '#059669'
                                  }}>
                                    {new Intl.NumberFormat('vi-VN', {
                                      style: 'currency',
                                      currency: 'VND'
                                    }).format(order.total_amount || 0)}
                                  </span>
                                  <span style={{
                                    fontSize: '11px',
                                    fontWeight: '500',
                                    color: '#f59e0b',
                                    backgroundColor: '#fef3c7',
                                    padding: '2px 8px',
                                    borderRadius: '6px'
                                  }}>
                                    {order.status || 'Pending'}
                                  </span>
                                </div>
                              </div>
                            </div>
                          </div>
                        ))
                      ) : (
                        <div style={{
                          padding: '40px 20px',
                          textAlign: 'center',
                          color: '#9ca3af'
                        }}>
                          <Bell size={48} color="#d1d5db" style={{ margin: '0 auto 12px' }} />
                          <p style={{ margin: 0, fontSize: '14px' }}>Không có thông báo mới</p>
                        </div>
                      )}
                    </div>

                    {/* Dropdown Footer */}
                    {recentOrders.length > 0 && (
                      <div style={{
                        padding: '12px 20px',
                        borderTop: '1px solid #e5e7eb',
                        backgroundColor: '#f9fafb',
                        textAlign: 'center'
                      }}>
                        <button
                          onClick={() => navigate('/admin/orders')}
                          style={{
                            background: 'none',
                            border: 'none',
                            color: '#2563eb',
                            fontSize: '13px',
                            fontWeight: '600',
                            cursor: 'pointer',
                            padding: '4px 8px',
                            borderRadius: '4px',
                            transition: 'background-color 0.2s'
                          }}
                          onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#e0e7ff'}
                          onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                        >
                          Xem tất cả đơn hàng →
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* User Avatar */}
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                padding: '4px 12px 4px 4px',
                borderRadius: '20px',
                backgroundColor: '#f9fafb',
                cursor: 'pointer',
                transition: 'background-color 0.2s'
              }}
                onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#f3f4f6'}
                onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#f9fafb'}
              >
                <div style={{
                  width: '40px',
                  height: '40px',
                  backgroundColor: '#e5e7eb',
                  borderRadius: '50%',
                  overflow: 'hidden',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  border: '2px solid white',
                  boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
                }}>
                  {user?.avata ? (
                    <img
                      src={user.avata.startsWith('http') ? user.avata : `${BACKEND_URL}${user.avata}`}
                      alt={user.fullName || 'User'}
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                  ) : (
                    <User size={24} color="#9ca3af" />
                  )}
                </div>
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  <span style={{ fontSize: '14px', fontWeight: 600, color: '#1f2937' }}>
                    {user?.fullName || 'Admin'}
                  </span>
                  <span style={{ fontSize: '12px', color: '#6b7280' }}>
                    {user?.roleName || 'Administrator'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* Content Area - Thêm Outlet ở đây */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '24px' }}>
          <Outlet /> {/* Child routes sẽ render ở đây */}
        </div>
      </div>

      {/* Toast Notification */}
      {showToast && (
        <div style={{
          position: 'fixed',
          top: '20px',
          right: '20px',
          backgroundColor: '#ffffff',
          borderRadius: '12px',
          boxShadow: '0 10px 40px rgba(0, 0, 0, 0.2)',
          border: '1px solid #e5e7eb',
          padding: '16px 20px',
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          zIndex: 9999,
          minWidth: '320px',
          animation: 'slideInRight 0.3s ease-out'
        }}>
          {/* Icon */}
          <div style={{
            width: '48px',
            height: '48px',
            borderRadius: '50%',
            backgroundColor: '#fef3c7',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0
          }}>
            <Bell size={24} color="#f59e0b" />
          </div>

          {/* Content */}
          <div style={{ flex: 1 }}>
            <h4 style={{
              margin: '0 0 4px 0',
              fontSize: '15px',
              fontWeight: '600',
              color: '#1f2937'
            }}>
              Đơn hàng mới!
            </h4>
            <p style={{
              margin: 0,
              fontSize: '13px',
              color: '#6b7280'
            }}>
              Bạn có <span style={{ fontWeight: '600', color: '#f59e0b' }}>{notificationCount}</span> đơn hàng đang chờ xử lý
            </p>
          </div>

          {/* Close button */}
          <button
            onClick={() => setShowToast(false)}
            style={{
              background: 'none',
              border: 'none',
              color: '#9ca3af',
              cursor: 'pointer',
              padding: '4px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              borderRadius: '4px',
              transition: 'background-color 0.2s'
            }}
            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#f3f4f6'}
            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
          >
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M12 4L4 12M4 4l8 8" />
            </svg>
          </button>
        </div>
      )}

      {/* CSS Animation */}
      <style>{`
        @keyframes slideInRight {
          from {
            transform: translateX(400px);
            opacity: 0;
          }
          to {
            transform: translateX(0);
            opacity: 1;
          }
        }
      `}</style>
    </div>
  );
};

export default AdminDashboard;