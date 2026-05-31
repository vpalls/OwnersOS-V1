import React from 'react';
import './Sidebar.css';

const navMain = [
  { icon: 'ti-layout-dashboard', label: 'Dashboard', badge: null, active: true },
  { icon: 'ti-file-invoice-dollar', label: 'Receivables', badge: '6', badgeType: 'primary' },
  { icon: 'ti-users', label: 'Consultants', badge: null },
  { icon: 'ti-credit-card', label: 'Payables', badge: '2', badgeType: 'warn' },
];

const navReports = [
  { icon: 'ti-chart-bar', label: 'Pay Period P&L' },
  { icon: 'ti-calendar-stats', label: 'Cash Forecast' },
  { icon: 'ti-user-circle', label: 'Personal' },
];

const navBottom = [
  { icon: 'ti-settings', label: 'Settings' },
  { icon: 'ti-help-circle', label: 'Help' },
  { icon: 'ti-logout', label: 'Sign Out' },
];

export default function Sidebar({ onBankConnect }) {
  return (
    <nav className="sidebar">
      <div className="sidebar-logo">
        <div className="logo-mark">
          <div className="logo-icon"><span>O</span></div>
          <div>
            <div className="logo-text">OwnerOS</div>
            <div className="logo-sub">Financial OS</div>
          </div>
        </div>
      </div>

      <div className="nav-section">
        <div className="nav-label">Main</div>
        {navMain.map(item => (
          <div key={item.label} className={`nav-item ${item.active ? 'active' : ''}`}>
            <i className={`ti ${item.icon}`} aria-hidden="true" />
            {item.label}
            {item.badge && <span className={`nav-badge ${item.badgeType === 'warn' ? 'warn' : ''}`}>{item.badge}</span>}
          </div>
        ))}
      </div>

      <div className="nav-section">
        <div className="nav-label">Reports</div>
        {navReports.map(item => (
          <div key={item.label} className="nav-item">
            <i className={`ti ${item.icon}`} aria-hidden="true" />
            {item.label}
          </div>
        ))}
      </div>

      <div className="nav-section nav-section--bottom">
        {navBottom.map(item => (
          <div key={item.label} className="nav-item">
            <i className={`ti ${item.icon}`} aria-hidden="true" />
            {item.label}
          </div>
        ))}
      </div>

      <div className="sidebar-upgrade">
        <div className="upgrade-card">
          <strong>Connect Bank</strong>
          <p>Scrape checking transactions to reconcile live cash position</p>
          <button className="upgrade-btn" onClick={onBankConnect}>
            Connect Bank Account
          </button>
        </div>
      </div>
    </nav>
  );
}
