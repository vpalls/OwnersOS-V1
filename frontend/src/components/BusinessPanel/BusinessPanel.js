import React, { useState } from 'react';
import ReceivablesChart from '../charts/ReceivablesChart';
import './BusinessPanel.css';

const fmt = n => '$' + Math.abs(n).toLocaleString();

const statusLabels = {
  on_track: { label: 'On Track', cls: 'on-track' },
  overdue:  { label: 'Overdue',  cls: 'overdue' },
  due_soon: { label: 'Due Soon', cls: 'due-soon' },
};

export default function BusinessPanel({ receivables, payables, pl, timeline }) {
  const [recView, setRecView] = useState('chart');

  if (!receivables || !payables || !pl) return <div className="panel loading">Loading…</div>;

  const totalObligations = payables.payroll.amount
    + payables.fixed_expenses_share
    + payables.ap_items.reduce((s, i) => s + i.amount, 0);

  return (
    <div className="panel">
      <div className="panel-header">
        <div className="panel-title">
          <i className="ti ti-briefcase" aria-hidden="true" />
          Business Financials
          <span className="panel-badge business">Business</span>
        </div>
        <span className="sample-tag"><i className="ti ti-refresh" aria-hidden="true" /> Sample Data</span>
      </div>

      <div className="panel-body">
        {/* SHORTFALL ALERT */}
        <div className="alert-banner critical">
          <i className="ti ti-alert-triangle" aria-hidden="true" />
          <div>
            <strong>Payroll shortfall — {payables.payroll.due_date}</strong>
            <span>Balance {fmt(receivables.summary?.['30d'] || 0)} in 30d · Payroll {fmt(payables.payroll.amount)} · Gap: {fmt(totalObligations - 48750)}</span>
          </div>
        </div>

        {/* RECEIVABLES */}
        <div className="section-block">
          <div className="section-title">
            <i className="ti ti-receipt" aria-hidden="true" /> Receivables Forecast
            <div className="view-toggle">
              <button className={recView === 'chart' ? 'active' : ''} onClick={() => setRecView('chart')}>Chart</button>
              <button className={recView === 'table' ? 'active' : ''} onClick={() => setRecView('table')}>Table</button>
            </div>
          </div>

          {recView === 'chart' ? (
            <ReceivablesChart timeline={timeline} />
          ) : (
            receivables.receivables.map(inv => (
              <div key={inv.id} className="data-row">
                <div className="data-label">
                  <i className="ti ti-building" aria-hidden="true" /> {inv.client} <span className="type-tag">{inv.type}</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span className={`status ${statusLabels[inv.status]?.cls}`}>
                    {inv.status === 'overdue' ? 'Overdue' : inv.expected_date.slice(5).replace('-', '/')}
                  </span>
                  <span className={`data-value ${inv.status === 'overdue' ? 'danger' : ''}`}>{fmt(inv.amount)}</span>
                </div>
              </div>
            ))
          )}

          <div className="receipts-summary">
            {[['30d', receivables.summary?.['30d']], ['45d', receivables.summary?.['45d']], ['60d', receivables.summary?.['60d']]].map(([label, val]) => (
              <div key={label} className="receipts-pill">
                <div className="receipts-pill-label">{label}</div>
                <div className="receipts-pill-value">{fmt(val || 0)}</div>
              </div>
            ))}
          </div>
        </div>

        {/* PAYABLES */}
        <div className="section-block">
          <div className="section-title"><i className="ti ti-credit-card" aria-hidden="true" /> Payables & Obligations</div>
          <div className="data-row">
            <div className="data-label"><i className="ti ti-users" aria-hidden="true" /> Payroll ({payables.payroll.due_date})</div>
            <span className="data-value danger">{fmt(payables.payroll.amount)}</span>
          </div>
          <div className="data-row">
            <div className="data-label"><i className="ti ti-home" aria-hidden="true" /> Fixed Expenses (share)</div>
            <span className="data-value">{fmt(payables.fixed_expenses_share)}</span>
          </div>
          {payables.ap_items.map(item => (
            <div key={item.vendor} className="data-row">
              <div className="data-label"><i className="ti ti-file-text" aria-hidden="true" /> {item.vendor}</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span className="status due-soon">{item.due_date.slice(5)}</span>
                <span className="data-value">{fmt(item.amount)}</span>
              </div>
            </div>
          ))}
          <div className="section-total">
            <span>Total 15-day obligations</span>
            <span className="data-value danger">{fmt(totalObligations)}</span>
          </div>
        </div>

        {/* P&L */}
        <div className="section-block">
          <div className="section-title"><i className="ti ti-chart-line" aria-hidden="true" /> Pay Period P&L</div>
          <div className="data-row">
            <div className="data-label">Gross Billing</div>
            <span className="data-value success">{fmt(pl.gross_billing)}</span>
          </div>
          <div className="data-row">
            <div className="data-label">Payroll Cost</div>
            <span className="data-value danger">− {fmt(pl.payroll_cost)}</span>
          </div>
          <div className="data-row">
            <div className="data-label">Fixed Expense Share</div>
            <span className="data-value">− {fmt(pl.fixed_expense_share)}</span>
          </div>
          <div className="section-total">
            <span>Net Period Result</span>
            <span className="data-value success" style={{ fontSize: 15 }}>{fmt(pl.net_result)}</span>
          </div>
          <div className="margin-bar-wrap">
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10, color: 'var(--color-text-muted)', marginBottom: 3 }}>
              <span>Margin</span><span>{pl.margin_pct}%</span>
            </div>
            <div className="progress-wrap">
              <div className="progress-fill green" style={{ width: `${pl.margin_pct}%` }} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
