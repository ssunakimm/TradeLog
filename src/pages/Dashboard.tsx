import CalendarMonth from '@mui/icons-material/CalendarMonth';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import {
  ArcElement,
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  Legend,
  LinearScale,
  Title,
  Tooltip,
} from 'chart.js';
import { ko } from 'date-fns/locale';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Doughnut } from 'react-chartjs-2';
import EmptyState from '../components/EmptyState';
import LoadingOverlay from '../components/LoadingOverlay';
import { supabase } from '../supabase';

ChartJS.register(CategoryScale, LinearScale, BarElement, ArcElement, Title, Tooltip, Legend);

ChartJS.defaults.font.family = "'Pretendard Variable', Pretendard, sans-serif";

const doughnutOptions = {
  responsive: true,
  maintainAspectRatio: true, // 컨테이너 비율에 맞춰 크기 고정
  cutout: '55%', // 도넛 두께를 살짝 두껍게 하여 시각적 안정감 부여
  plugins: {
    legend: {
      display: true,
      position: 'bottom' as const,
      labels: {
        padding: 40, // 전체 크기가 작아졌으므로 여백도 적절히 줄임
        font: {
          size: 13,
        },
      },
    },
    title: {
      display: true, // 타이틀 표시 여부
      text: '총 수익/손실 금액', // 타이틀 텍스트 변경
      padding: {
        bottom: 25,
      },
    },
  },
};

type Trade = {
  id: number;
  name: string;
  price: number;
  count: number;
  reason: string;
  date: string;
  type: 'buy' | 'sell';
  yield?: number;
};

export default function Dashboard() {
  const [selectedYear, setSelectedYear] = useState<Date | null>(new Date());
  const [selectedMonthYear, setSelectedMonthYear] = useState<Date | null>(new Date());
  const [yearOpen, setYearOpen] = useState(false);
  const [monthOpen, setMonthOpen] = useState(false);
  const [viewMode, setViewMode] = useState<'year' | 'month'>('month');
  const [trades, setTrades] = useState<Trade[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const fetchTrades = useCallback(async () => {
    const targetDate = viewMode === 'year' ? selectedYear : selectedMonthYear;
    if (!targetDate) return;

    const year = targetDate.getFullYear();
    const month = targetDate.getMonth();

    let query = supabase.from('list').select('*');

    if (viewMode === 'year') {
      query = query.gte('date', `${year}-01-01`).lte('date', `${year}-12-31`);
    } else {
      const lastDay = new Date(year, month + 1, 0).getDate();
      const monthStr = String(month + 1).padStart(2, '0');
      query = query
        .gte('date', `${year}-${monthStr}-01`)
        .lte('date', `${year}-${monthStr}-${String(lastDay).padStart(2, '0')}`);
    }

    const { data, error } = await query;
    if (error) {
      console.error('Error fetching trades:', error);
    } else {
      setTrades(data || []);
    }
    setIsLoading(false);
  }, [viewMode, selectedYear, selectedMonthYear]);

  useEffect(() => {
    fetchTrades();
  }, [fetchTrades]);

  const { doughnutData, totalProfit, totalLoss } = useMemo(() => {
    // 1. 종목별 순이익/손실 금액 계산
    const netValuesPerStock = trades.reduce((acc: Record<string, number>, curr) => {
      const name = curr.name;
      const transactionValue = curr.price * curr.count;

      if (!acc[name]) {
        acc[name] = 0;
      }

      // 매수는 지출이므로 순이익에 마이너스, 매도는 수입이므로 순이익에 플러스
      if (curr.type === 'buy') {
        acc[name] -= transactionValue;
      } else if (curr.type === 'sell') {
        acc[name] += transactionValue;
      }
      return acc;
    }, {});

    // 2. 전체 수익과 손실로 합산
    let totalProfit = 0;
    let totalLoss = 0;

    for (const stockName in netValuesPerStock) {
      const netValue = netValuesPerStock[stockName];
      if (netValue > 0) {
        totalProfit += netValue;
      } else if (netValue < 0) {
        totalLoss += Math.abs(netValue); // 손실은 양수로 변환하여 차트에 표시
      }
    }

    const labels = ['수익', '손실'];
    const data = [totalProfit, totalLoss];

    const chartData = {
      labels,
      datasets: [
        {
          label: '금액', // 레이블을 '금액'으로 변경
          data,
          backgroundColor: [
            'rgba(225, 29, 72, 0.6)', // 수익 (Red)
            'rgba(37, 99, 235, 0.6)', // 손실 (Blue)
          ],
          borderColor: 'rgba(255, 255, 255, 1)',
          borderWidth: 2,
        },
      ],
    };

    return { doughnutData: chartData, totalProfit, totalLoss };
  }, [trades]);

  return (
    <LocalizationProvider dateAdapter={AdapterDateFns} adapterLocale={ko}>
      <section className="dashboard card">
        <LoadingOverlay isLoading={isLoading} />
        <div className="flex__row">
          <div className="toggle">
            <ToggleButtonGroup
              exclusive
              value={viewMode}
              onChange={(_, next) => {
                if (next) setViewMode(next);
              }}
              size="small"
            >
              <ToggleButton value="year">년도별</ToggleButton>
              <ToggleButton value="month">월별</ToggleButton>
            </ToggleButtonGroup>
          </div>
          <div className="datepicker clean">
            {viewMode === 'year' ? (
              <DatePicker
                slots={{ openPickerIcon: CalendarMonth }}
                open={yearOpen}
                onOpen={() => setYearOpen(true)}
                onClose={() => setYearOpen(false)}
                views={['year']}
                format="yyyy년"
                label=""
                value={selectedYear}
                onChange={(newValue) => {
                  setSelectedYear(newValue);
                  setTimeout(() => setYearOpen(false), 500);
                }}
                slotProps={{
                  textField: {
                    size: 'small',
                    variant: 'outlined',
                    fullWidth: false,
                    onClick: () => setYearOpen(true),
                  },
                }}
              />
            ) : (
              <DatePicker
                slots={{ openPickerIcon: CalendarMonth }}
                open={monthOpen}
                onOpen={() => setMonthOpen(true)}
                onClose={() => setMonthOpen(false)}
                views={['month', 'year']}
                format="yyyy년 MM월"
                label=""
                value={selectedMonthYear}
                onChange={(newValue) => {
                  setSelectedMonthYear(newValue);
                  setTimeout(() => setMonthOpen(false), 500);
                }}
                slotProps={{
                  textField: {
                    size: 'small',
                    variant: 'outlined',
                    fullWidth: false,
                    onClick: () => setMonthOpen(true),
                  },
                }}
              />
            )}
          </div>
        </div>
        {trades.length === 0 && !isLoading ? (
          <EmptyState />
        ) : (
          <>
            <div className="chart doughnut">
              <Doughnut data={doughnutData} options={doughnutOptions} />
            </div>
            <div className="chart__summary card">
              <div className="summary-item">
                <span className="label">총 수익</span>
                <span className="value positive">{totalProfit.toLocaleString()}원</span>
              </div>
              <div className="summary-item">
                <span className="label">총 손실</span>
                <span className="value negative">{totalLoss.toLocaleString()}원</span>
              </div>
            </div>
          </>
        )}
      </section>
    </LocalizationProvider>
  );
}
