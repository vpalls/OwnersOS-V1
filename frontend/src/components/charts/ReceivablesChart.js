import React from 'react';
import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale, LinearScale, PointElement,
  LineElement, Filler, Tooltip, Legend
} from 'chart.js';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Filler, Tooltip, Legend);

export default function ReceivablesChart({ timeline }) {
  if (!timeline) return null;

  const data = {
    labels: timeline.map(d => d.date),
    datasets: [{
      label: 'Cumulative Receipts',
      data: timeline.map(d => d.cumulative),
      borderColor: '#1849D6',
      backgroundColor: 'rgba(24,73,214,0.08)',
      borderWidth: 2,
      fill: true,
      tension: 0.4,
      pointBackgroundColor: '#1849D6',
      pointRadius: 4,
    }]
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        callbacks: {
          label: ctx => '$' + ctx.parsed.y.toLocaleString()
        }
      }
    },
    scales: {
      x: { grid: { display: false }, ticks: { font: { size: 10 }, color: '#94a3b8' } },
      y: {
        grid: { color: '#f1f5f9' },
        ticks: {
          font: { size: 10 }, color: '#94a3b8',
          callback: v => '$' + (v / 1000).toFixed(0) + 'k'
        }
      }
    }
  };

  return (
    <div style={{ position: 'relative', height: '110px' }}>
      <Line data={data} options={options} aria-label="Cumulative receivables forecast chart" />
    </div>
  );
}
