import { useState, useEffect } from 'react';
import { Outlet, NavLink, useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FiHome, FiDollarSign, FiPieChart, FiUser, FiSettings,
  FiMenu, FiX, FiLogOut, FiBell, FiChevronDown,
  FiMessageSquare, FiBookmark, FiHelpCircle, FiGrid,
  FiUsers, FiFileText, FiBriefcase, FiBook, FiGlobe,
  FiActivity, FiShield, FiChevronLeft, FiChevronRight
} from 'react-icons/fi';
import useAuthStore from '../store/authStore';
import useUIStore from '../store/uiStore';
import './DashboardLayout.scss';

const DashboardLayout = ({ type = 'student' }) => {
  const { user, logout } = useAuthStore();
  const { sidebarOpen, toggleSidebar, setSidebarOpen } = useUIStore();
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(window.innerWidth <= 991);
  const navigate = useNavigate();
  const location = useLocation();

  // Handle resize
  useEffect(() => {
    const handleResize = () => {
      const mobile = window.innerWidth <= 991;
      setIsMobile(mobile);
      if (mobile) {
        setSidebarOpen(false);
      }
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [setSidebarOpen]);

  // Close mobile sidebar on route change
  useEffect(() => {
    if (isMobile) {
      setSidebarOpen(false);
    }
  }, [location.pathname, isMobile, setSidebarOpen]);

  // Define navigation based on user type
  const getNavItems = () => {
    if (type === 'superadmin') {
      return [
        { path: '/superadmin', icon: FiHome, label: 'Dashboard', exact: true },
        { path: '/superadmin/users', icon: FiUsers, label: 'Users' },
        { path: '/superadmin/admins', icon: FiShield, label: 'Admins' },
        { path: '/superadmin/countries', icon: FiGlobe, label: 'Countries' },
        { path: '/superadmin/analytics', icon: FiActivity, label: 'Analytics' },
        { path: '/superadmin/logs', icon: FiFileText, label: 'System Logs' },
        { path: '/superadmin/settings', icon: FiSettings, label: 'Settings' },
      ];
    }
    
    if (type === 'admin') {
      return [
        { path: '/admin', icon: FiHome, label: 'Dashboard', exact: true },
        { path: '/admin/students', icon: FiUsers, label: 'Students' },
        { path: '/admin/blogs', icon: FiBook, label: 'Blogs' },
        { path: '/admin/universities', icon: FiBookmark, label: 'Universities' },
        { path: '/admin/scholarships', icon: FiFileText, label: 'Scholarships' },
        { path: '/admin/jobs', icon: FiBriefcase, label: 'Jobs' },
        { path: '/admin/messages', icon: FiMessageSquare, label: 'Messages' },
        { path: '/admin/analytics', icon: FiPieChart, label: 'Analytics' },
      ];
    }

    // Student navigation
    return [
      { path: '/dashboard', icon: FiHome, label: 'Dashboard', exact: true },
      { path: '/dashboard/expenses', icon: FiDollarSign, label: 'Expenses' },
      { path: '/dashboard/analytics', icon: FiPieChart, label: 'Analytics' },
      { path: '/dashboard/messages', icon: FiMessageSquare, label: 'Messages' },
      { path: '/dashboard/saved', icon: FiBookmark, label: 'Saved Items' },
      { path: '/dashboard/profile', icon: FiUser, label: 'Profile' },
      { path: '/dashboard/settings', icon: FiSettings, label: 'Settings' },
    ];
  };

  const navItems = getNavItems();

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const getHeaderTitle = () => {
    if (type === 'superadmin') return 'Super Admin Panel';
    if (type === 'admin') return `${user?.assignedCountry?.name || ''} Admin`;
    return 'Student Dashboard';
  };

  // Determine sidebar state class
  const getSidebarClass = () => {
    if (isMobile) {
      return sidebarOpen ? 'open' : '';
    }
    return sidebarOpen ? '' : 'collapsed';
  };

  return (
    <div className={`dashboard-layout ${!isMobile && !sidebarOpen ? 'sidebar-collapsed' : ''}`}>
      {/* Sidebar */}
      <aside className={`dashboard-layout__sidebar ${isMobile && sidebarOpen ? 'open' : ''}`}>
        <div className="sidebar__header">
          <div className="sidebar__logo">
            <span className="logo-icon">🌍</span>
            <span className="logo-text">GlobalStudent</span>
          </div>
          <button className="sidebar__toggle" onClick={toggleSidebar}>
            {sidebarOpen ? <FiChevronLeft /> : <FiChevronRight />}
          </button>
        </div>

        <nav className="sidebar__nav">
          <ul>
            {navItems.map((item) => (
              <li key={item.path}>
                <NavLink
                  to={item.path}
                  end={item.exact}
                  className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                  title={item.label}
                >
                  <item.icon className="nav-icon" />
                  <span>{item.label}</span>
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <div className="sidebar__footer">
          <div className="sidebar__user-info">
            <div className="avatar">
              {user?.firstName?.[0]}{user?.lastName?.[0]}
            </div>
            <div className="info">
              <span className="name">{user?.firstName}</span>
              <span className="role">{user?.role}</span>
            </div>
          </div>
          <button className="logout-btn" onClick={handleLogout} title="Logout">
            <FiLogOut />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="dashboard-layout__main">
        {/* Header */}
        <header className="dashboard-layout__header">
          <div className="header__left">
            <button className="mobile-toggle" onClick={() => setSidebarOpen(true)}>
              <FiMenu />
            </button>
            <h1>{getHeaderTitle()}</h1>
          </div>

          <div className="header__right">
            {/* Notifications */}
            <button className="header__icon-btn">
              <FiBell />
              <span className="badge">3</span>
            </button>

            {/* User Menu */}
            <div className="header__user">
              <button
                className="header__user-btn"
                onClick={() => setUserMenuOpen(!userMenuOpen)}
              >
                <div className="avatar">
                  {user?.firstName?.[0]}{user?.lastName?.[0]}
                </div>
                <span className="name">{user?.firstName}</span>
                <FiChevronDown className={userMenuOpen ? 'rotate' : ''} />
              </button>

              <AnimatePresence>
                {userMenuOpen && (
                  <motion.div
                    className="header__dropdown"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 10 }}
                  >
                    <div className="dropdown__header">
                      <span className="name">{user?.fullName}</span>
                      <span className="email">{user?.email}</span>
                    </div>
                    <div className="dropdown__links">
                      <NavLink to="/dashboard/profile" onClick={() => setUserMenuOpen(false)}>
                        <FiUser /> Profile
                      </NavLink>
                      <NavLink to="/dashboard/settings" onClick={() => setUserMenuOpen(false)}>
                        <FiSettings /> Settings
                      </NavLink>
                      <NavLink to="/help" onClick={() => setUserMenuOpen(false)}>
                        <FiHelpCircle /> Help Center
                      </NavLink>
                    </div>
                    <div className="dropdown__footer">
                      <button onClick={handleLogout}>
                        <FiLogOut /> Logout
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="dashboard-layout__content">
          <Outlet />
        </main>
      </div>

      {/* Mobile Overlay */}
      {isMobile && sidebarOpen && (
        <div className="dashboard-layout__overlay" onClick={() => setSidebarOpen(false)} />
      )}
    </div>
  );
};

export default DashboardLayout;