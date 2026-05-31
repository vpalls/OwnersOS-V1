import React from 'react';
import './Topbar.css';

export default function Topbar({ period, onPeriodChange, hasShortfall, onAIClick }) {
  const periods = ['Pay Period', 'Month-to-Date', 'Quarter'];

  return (
    <div className="topbar">
      <div className="topbar-title">Dashboard</div>

      <button className="ai-trigger-btn" onClick={onAIClick} title="OwnerOS AI Assistant">
        <i className="ti ti-sparkles" />
        <span>AI Insights</span>
      </button>

      <div className="period-selector">
        {periods.map(p => (
          <button
            key={p}
            className={`period-btn ${period === p ? 'active' : ''}`}
            onClick={() => onPeriodChange(p)}
          >
            {p}
          </button>
        ))}
      </div>

      {hasShortfall && (
        <div className="alert-pill">
          <i className="ti ti-alert-triangle" aria-hidden="true" />
          1 shortfall flagged
        </div>
      )}

      <div className="topbar-meta">May 1–15, 2026</div>
      <div className="topbar-avatar" aria-label="User: JS">JS</div>
    </div>
  );
}
