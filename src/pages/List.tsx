import ArrowBackIosNew from '@mui/icons-material/ArrowBackIosNew';
import ArrowForwardIos from '@mui/icons-material/ArrowForwardIos';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';
import { Fragment, useCallback, useEffect, useMemo, useState } from 'react';
import Chip from '../components/Chip';
import EmptyState from '../components/EmptyState';
import LabeledTextField from '../components/Form/LabeledTextField'; // LabeledTextField 임포트 추가
import LoadingOverlay from '../components/LoadingOverlay';
import { supabase } from '../supabase';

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

function getDateLabel(value: string) {
  const [year, month, day] = value.split('-');
  return `${year}년 ${Number(month)}월 ${Number(day)}일`;
}

export default function ListPage() {
  const now = new Date();
  const [viewYear, setViewYear] = useState(now.getFullYear());
  const [viewMonth, setViewMonth] = useState(now.getMonth());
  const [trades, setTrades] = useState<Trade[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const fetchTrades = useCallback(async () => {
    setIsLoading(true);
    // 현재 보고 있는 월의 시작일과 종료일 계산
    const startDate = `${viewYear}-${String(viewMonth + 1).padStart(2, '0')}-01`;
    const lastDay = new Date(viewYear, viewMonth + 1, 0).getDate();
    const endDate = `${viewYear}-${String(viewMonth + 1).padStart(2, '0')}-${String(lastDay).padStart(2, '0')}`;

    const { data, error } = await supabase
      .from('list')
      .select('*')
      .gte('date', startDate)
      .lte('date', endDate)
      .order('date', { ascending: false });

    if (error) {
      console.error('Error fetching trades:', error);
    } else {
      setTrades(data || []);
    }
    setIsLoading(false);
  }, [viewYear, viewMonth]);

  useEffect(() => {
    fetchTrades();
  }, [fetchTrades]);

  function prev() {
    const dt = new Date(viewYear, viewMonth - 1, 1);
    setViewYear(dt.getFullYear());
    setViewMonth(dt.getMonth());
  }

  function next() {
    const dt = new Date(viewYear, viewMonth + 1, 1);
    setViewYear(dt.getFullYear());
    setViewMonth(dt.getMonth());
  }

  // 1단계: 날짜별 그룹화, 2단계: 그 안에서 종목별 그룹화
  const groupedData = useMemo(() => {
    const filteredTrades = trades.filter((trade) =>
      trade.name.toLowerCase().includes(searchQuery.toLowerCase())
    );

    return filteredTrades.reduce(
      (acc: Record<string, Record<string, { buy: Trade[]; sell: Trade[] }>>, trade) => {
        const dateKey = trade.date.split('T')[0]; // 날짜 부분만 추출
        const nameKey = trade.name; // 종목명

        if (!acc[dateKey]) acc[dateKey] = {}; // 해당 날짜가 없으면 초기화
        if (!acc[dateKey][nameKey]) acc[dateKey][nameKey] = { buy: [], sell: [] }; // 해당 종목이 없으면 초기화

        acc[dateKey][nameKey][trade.type].push(trade); // 매수/매도 타입에 따라 추가

        return acc;
      },
      {}
    );
  }, [trades, searchQuery]); // searchQuery가 변경될 때마다 재계산

  const dateKeys = Object.keys(groupedData).sort((a, b) => b.localeCompare(a));

  return (
    <section className="list" style={{ position: 'relative', minHeight: '200px' }}>
      <LoadingOverlay isLoading={isLoading} />

      <div className="list__header">
        <div className="calendar__controls">
          <IconButton onClick={prev} size="small">
            <ArrowBackIosNew fontSize="small" />
          </IconButton>
          <Typography variant="h6">
            {viewYear}년 {viewMonth + 1}월
          </Typography>
          <IconButton onClick={next} size="small">
            <ArrowForwardIos fontSize="small" />
          </IconButton>
        </div>

        <LabeledTextField
          label=""
          isSearch={true}
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="종목명을 입력하세요"
        />
      </div>

      {dateKeys.length === 0 && !isLoading ? (
        <EmptyState isSearch={!!searchQuery} />
      ) : (
        dateKeys.map((date) => (
          <div key={date} className="date-group">
            <Chip label={getDateLabel(date)} color="neutral" variant="outlined" />
            <div className="trade flex__col">
              {Object.entries(groupedData[date]).map(([name, groups]) => (
                <article key={name} className="trade-info">
                  <div className="trade-info__header">
                    <Chip label={name} color="neutral" variant="outlined" />
                  </div>
                  <div>
                    <ul>
                      {(['buy', 'sell'] as const).map((type) => {
                        const items = groups[type];
                        if (items.length === 0) return null;
                        return (
                          <li key={type}>
                            <dl>
                              <dt>
                                <Chip
                                  label={type === 'buy' ? '매수' : '매도'}
                                  color={type}
                                  variant="outlined"
                                />
                              </dt>
                              {items.map((item) => (
                                <Fragment key={item.id}>
                                  <dd>{item.count}주</dd>
                                  <dd>{Number(item.price).toLocaleString()}원</dd>
                                  <dd
                                    className={
                                      item.yield !== undefined && item.yield > 0
                                        ? 'positive'
                                        : item.yield !== undefined && item.yield < 0
                                          ? 'negative'
                                          : ''
                                    }
                                  >
                                    {item.yield !== undefined && item.yield > 0
                                      ? `+${item.yield}`
                                      : item.yield}
                                    %
                                  </dd>
                                  {item.reason && <dd className="trade-reason">{item.reason}</dd>}
                                </Fragment>
                              ))}
                            </dl>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                </article>
              ))}
            </div>
          </div>
        ))
      )}
    </section>
  );
}
