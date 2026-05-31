import React from 'react';
import './KPICards.css';

function fmt(n) {
  return '$' + Math.abs(n).toLocaleString();
}

export default function KPICards({ kpis }) {
  if (!kpis) return null;
  const shortfall = kpis.bank_balance - kpis.payroll_due_amount;

  const cards = [
    {
      label: 'Gross Billing (Period)',
      value: fmt(kpis.gross_billing),
      valueClass: '',
      trend: '+8.2% vs prior period',
      trendType: 'up',
      icon: 'ti-file-dollar',
      iconClass: 'blue',
    },
    {
      label: 'Expected Receipts (30d)',
      value: fmt(kpis.expected_receipts_30d),
      valueClass: 'success',
      trend: 'NET45/60 applied',
      trendType: 'neutral',
      icon: 'ti-cash',
      iconClass: 'green',
    },
    {
      label: `Payroll Due (${kpis.payroll_due_date})`,
      value: fmt(kpis.payroll_due_amount),
      valueClass: 'warn',
      trend: '4 consultants · 5 clients',
      trendType: 'neutral',
      icon: 'ti-users',
      iconClass: 'amber',
    },
    {
      label: 'Business Bank Balance',
      value: fmt(kpis.bank_balance),
      valueClass: shortfall < 0 ? 'danger' : 'success',
      trend: shortfall < 0 ? `−${fmt(Math.abs(shortfall))} shortfall` : 'Fully covered',
      trendType: shortfall < 0 ? 'down' : 'up',
      icon: 'ti-building-bank',
      iconClass: shortfall < 0 ? 'red' : 'green',
    },
  ];

  return (
    <div className="kpi-row">
      {cards.map(card => (
        <div key={card.label} className="kpi-card">
          <div className="kpi-label">
            {card.label}
            <div className={`kpi-icon ${card.iconClass}`}>
              <i className={`ti ${card.icon}`} aria-hidden="true" />
            </div>
          </div>
          <div className={`kpi-value ${card.valueClass}`}>{card.value}</div>
          <div className={`kpi-trend ${card.trendType}`}>
            {card.trendType === 'up' && <i className="ti ti-trending-up" aria-hidden="true" />}
            {card.trendType === 'down' && <i className="ti ti-alert-circle" aria-hidden="true" />}
            {card.trend}
          </div>
        </div>
      ))}
    </div>
  );
}
