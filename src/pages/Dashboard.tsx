import React, { useEffect, useState } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { Bar } from 'react-chartjs-2';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

ChartJS.defaults.font.family = "'Pretendard Variable', Pretendard, sans-serif";

const barChartData = {
  labels: ['월', '화', '수', '목', '금'],
  datasets: [
    {
      label: '샘플',
      data: [12, 19, 7, 15, 22],
      backgroundColor: 'rgba(54, 162, 235, 0.6)',
      borderColor: 'rgba(54, 162, 235, 1)',
      borderWidth: 1,
    },
  ],
};

const barChartOptions = {
  responsive: true,
  plugins: {
    legend: { display: true },
    title: { display: true, text: '주간 샘플 바 차트' },
  },
};

type Trade = {
  id: number;
  ticker: string;
  side: string;
  quantity: number;
  price: number;
  trade_date: string;
};

export default function Dashboard() {
  const [trades, setTrades] = useState<Trade[]>([]);

  useEffect(() => {
    // placeholder: in real app we'd fetch from Supabase
    setTrades([
      {
        id: 1,
        ticker: 'AAPL',
        side: 'buy',
        quantity: 1,
        price: 175.3,
        trade_date: new Date().toISOString(),
      },
    ]);
  }, []);

  return (
    <section className="dashboard card">
      <div style={{ padding: 16 }}>
        <h2 className="home__title">대시보드</h2>
        <div style={{ marginTop: 24, maxWidth: 560 }}>
          <Bar data={barChartData} options={barChartOptions} />
        </div>
        <div style={{ marginTop: 12 }}>
          {trades.length === 0 ? (
            <p className="muted">거래 내역이 없습니다.</p>
          ) : (
            <ul style={{ display: 'grid', gap: 8 }}>
              {trades.map((t) => (
                <li key={t.id} className="list__item card">
                  <div>
                    <div className="font-medium">
                      {t.ticker} — {t.side.toUpperCase()}
                    </div>
                    <div className="muted">
                      {t.quantity} @ {t.price}
                    </div>
                  </div>
                  <div className="muted">{new Date(t.trade_date).toLocaleDateString()}</div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}
