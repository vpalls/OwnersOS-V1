import React from 'react';
import '../BusinessPanel/BusinessPanel.css';
import './PersonalPanel.css';

const fmt = n => '$' + Math.abs(n).toLocaleString();

export default function PersonalPanel({ personal }) {
  if (!personal) return <div className="panel loading">Loading…</div>;

  const totalIncome = personal.income.reduce((s, i) => s + i.amount, 0);
  const totalFixed = personal.fixed_expenses.reduce((s, i) => s + i.amount, 0);
  const totalDisc = personal.discretionary.reduce((s, i) => s + i.amount, 0);
  const { bridge_analysis: ba } = personal;

  return (
    <div className="panel">
      <div className="panel-header">
        <div className="panel-title">
          <i className="ti ti-user-circle" aria-hidden="true" />
          Personal Financials
          <span className="panel-badge personal">Personal</span>
        </div>
        <span className="sample-tag"><i className="ti ti-refresh" aria-hidden="true" /> Sample Data</span>
      </div>

      <div className="panel-body">

        {/* BRIDGE ALERT */}
        <div className="alert-banner">
          <i className="ti ti-alert-triangle" aria-hidden="true" />
          <div>
            <strong>Personal bridge funding may be required</strong>
            <span>Business shortfall of {fmt(ba.business_shortfall)} may need personal coverage</span>
          </div>
        </div>

        {/* INCOME */}
        <div className="section-block">
          <div className="section-title"><i className="ti ti-arrow-down-circle" aria-hidden="true" /> Monthly Income</div>
          {personal.income.map(item => (
            <div key={item.source} className="data-row">
              <div className="data-label"><i className="ti ti-coins" aria-hidden="true" /> {item.source}</div>
              <span className="data-value success">{fmt(item.amount)}</span>
            </div>
          ))}
          <div className="section-total">
            <span>Total Income</span>
            <span className="data-value success">{fmt(totalIncome)}</span>
          </div>
        </div>

        {/* FIXED EXPENSES */}
        <div className="section-block">
          <div className="section-title"><i className="ti ti-arrow-up-circle" aria-hidden="true" /> Fixed Monthly Expenses</div>
          {personal.fixed_expenses.map(item => (
            <div key={item.category} className="data-row">
              <div className="data-label"><i className="ti ti-minus-circle" aria-hidden="true" /> {item.category}</div>
              <span className="data-value">{fmt(item.amount)}</span>
            </div>
          ))}
          <div className="section-total">
            <span>Fixed Total</span>
            <span className="data-value danger">{fmt(totalFixed)}</span>
          </div>
        </div>

        {/* DISCRETIONARY */}
        <div className="section-block">
          <div className="section-title"><i className="ti ti-shopping-bag" aria-hidden="true" /> Discretionary Spend</div>
          {personal.discretionary.map(item => (
            <div key={item.category} className="data-row">
              <div className="data-label"><i className="ti ti-tag" aria-hidden="true" /> {item.category}</div>
              <span className="data-value">{fmt(item.amount)}</span>
            </div>
          ))}
          <div className="section-total">
            <span>Discretionary Total</span>
            <span className="data-value warn">{fmt(totalDisc)}</span>
          </div>
        </div>

        {/* PERSONAL NET */}
        <div className="net-summary">
          <div>
            <div className="net-label">Personal Net (Month)</div>
            <div style={{ fontSize: 11, color: 'var(--color-text-muted)', marginTop: 2 }}>
              {fmt(totalIncome)} − {fmt(totalFixed)} − {fmt(totalDisc)}
            </div>
          </div>
          <div className="net-value">{fmt(ba.personal_net)}</div>
        </div>

        {/* BRIDGE ANALYSIS */}
        <div className="section-block">
          <div className="section-title"><i className="ti ti-transfer" aria-hidden="true" /> Bridge Capacity (Display Only)</div>
          <div className="data-row">
            <div className="data-label">Personal Net Available</div>
            <span className="data-value success">{fmt(ba.personal_net)}</span>
          </div>
          <div className="data-row">
            <div className="data-label">Business Shortfall</div>
            <span className="data-value danger">{fmt(ba.business_shortfall)}</span>
          </div>
          <div className="data-row">
            <div className="data-label">Remaining Gap after Bridge</div>
            <span className="data-value danger">− {fmt(ba.remaining_gap)}</span>
          </div>
          <div style={{ marginTop: 6 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10, color: 'var(--color-text-muted)', marginBottom: 3 }}>
              <span>Personal coverage of shortfall</span><span>{ba.coverage_pct}%</span>
            </div>
            <div className="progress-wrap">
              <div className="progress-fill amber" style={{ width: `${ba.coverage_pct}%` }} />
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
