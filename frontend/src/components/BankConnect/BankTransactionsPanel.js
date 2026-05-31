import React, { useState } from 'react';
import './BankTransactionsPanel.css';

const CATEGORIES = ['All', 'Client Payment', 'Payroll', 'Payroll Tax', 'Rent',
  'Insurance', 'Recruiting', 'Software', 'Utilities',
  'Professional Services', 'Office Supplies', 'Tax Payment', 'Owner Contribution', 'Shipping'];

export default function BankTransactionsPanel({ transactions, summary }) {
  const [filter, setFilter] = useState('All');
  const [typeFilter, setTypeFilter] = useState('all');
  const [search, setSearch] = useState('');

  const filtered = transactions.filter(t => {
    const catOk = filter === 'All' || t.category === filter;
    const typeOk = typeFilter === 'all' || t.type === typeFilter;
    const searchOk = !search || t.description.toLowerCase().includes(search.toLowerCase())
      || t.counterparty.toLowerCase().includes(search.toLowerCase());
    return catOk && typeOk && searchOk;
  });

  return (
    <div className="btp-wrap">
      <div className="btp-header">
        <div className="btp-title">
          <i className="ti ti-list-details" aria-hidden="true" />
          Checking Account Transactions
          <span className="btp-badge">{transactions.length} rows</span>
        </div>
        <div className="btp-stats">
          <span className="btp-stat credit">
            <i className="ti ti-arrow-down-circle" />
            +${summary.total_credits.toLocaleString()}
          </span>
          <span className="btp-stat debit">
            <i className="ti ti-arrow-up-circle" />
            −${summary.total_debits.toLocaleString()}
          </span>
        </div>
      </div>

      {/* Filters */}
      <div className="btp-filters">
        <div className="btp-search-wrap">
          <i className="ti ti-search" aria-hidden="true" />
          <input className="btp-search" placeholder="Search description or counterparty…"
            value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <div className="btp-type-toggle">
          {['all', 'credit', 'debit'].map(t => (
            <button key={t} className={typeFilter === t ? 'active' : ''}
              onClick={() => setTypeFilter(t)}>
              {t === 'all' ? 'All Types' : t.charAt(0).toUpperCase() + t.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* Category pills */}
      <div className="btp-cats">
        {CATEGORIES.filter(c => c === 'All' || transactions.some(t => t.category === c)).map(cat => (
          <button key={cat} className={`btp-cat-pill ${filter === cat ? 'active' : ''}`}
            onClick={() => setFilter(cat)}>
            {cat}
          </button>
        ))}
      </div>

      {/* Table */}
      <div className="btp-table-wrap">
        <table className="btp-table">
          <thead>
            <tr>
              <th>Date</th>
              <th>Description</th>
              <th>Counterparty</th>
              <th>Category</th>
              <th>Ref</th>
              <th style={{textAlign:'right'}}>Amount</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map(t => (
              <tr key={t.txn_id}>
                <td className="btp-date">{t.date}</td>
                <td className="btp-desc">{t.description}</td>
                <td className="btp-party">{t.counterparty}</td>
                <td><span className={`btp-cat-tag cat-${t.category.replace(/[\s&]+/g,'-').toLowerCase()}`}>{t.category}</span></td>
                <td className="btp-ref">{t.reference}</td>
                <td className={`btp-amount ${t.type}`}>
                  {t.type === 'credit' ? '+' : '−'}${Math.abs(t.amount).toLocaleString()}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filtered.length === 0 && (
          <div className="btp-empty"><i className="ti ti-inbox" /> No transactions match filters</div>
        )}
      </div>

      {/* Category breakdown */}
      <div className="btp-breakdown">
        <div className="btp-breakdown-title">Spend by Category</div>
        <div className="btp-breakdown-grid">
          {Object.entries(summary.by_category)
            .sort((a, b) => b[1] - a[1])
            .map(([cat, amt]) => {
              const total = summary.total_credits + summary.total_debits;
              const pct = Math.round((amt / total) * 100);
              return (
                <div key={cat} className="btp-bk-row">
                  <div className="btp-bk-label">{cat}</div>
                  <div className="btp-bk-bar-wrap">
                    <div className="btp-bk-bar" style={{ width: `${Math.min(pct * 3, 100)}%` }} />
                  </div>
                  <div className="btp-bk-val">${amt.toLocaleString()}</div>
                </div>
              );
            })}
        </div>
      </div>
    </div>
  );
}
