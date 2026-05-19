import ArrowBackIosNew from '@mui/icons-material/ArrowBackIosNew';
import ArrowForwardIos from '@mui/icons-material/ArrowForwardIos';
import Clear from '@mui/icons-material/Delete';
import Alert from '@mui/material/Alert';
import IconButton from '@mui/material/IconButton';
import Snackbar from '@mui/material/Snackbar';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import Typography from '@mui/material/Typography';
import { useCallback, useEffect, useMemo, useState } from 'react';
import Chip from '../components/Chip';
import CommonDialog from '../components/CommonDialog';
import EmptyState from '../components/EmptyState';
import LabeledTextArea from '../components/Form/LabeledTextArea';
import LabeledTextField from '../components/Form/LabeledTextField';
import LoadingOverlay from '../components/LoadingOverlay';
import { supabase } from '../supabase'; // 스펠링이 supabase인지 확인

type CalendarDay = {
  date: number;
  isCurrentMonth: boolean;
  isToday: boolean;
  value: string;
};

function getDateValue(date: Date) {
  const year = date.getFullYear();
  const month = `${date.getMonth() + 1}`.padStart(2, '0');
  const day = `${date.getDate()}`.padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function getDateLabel(value: string) {
  const [year, month, day] = value.split('-');
  return `${year}년 ${Number(month)}월 ${Number(day)}일`;
}

function getMonthDays(year: number, month: number) {
  const today = new Date();
  const first = new Date(year, month, 1);
  const days: CalendarDay[] = [];
  const startDay = (first.getDay() + 6) % 7;
  const prevMonthLastDate = new Date(year, month, 0).getDate();

  for (let i = startDay; i > 0; i--) {
    const date = new Date(year, month - 1, prevMonthLastDate - i + 1);
    days.push({
      date: date.getDate(),
      isCurrentMonth: false,
      isToday: false,
      value: getDateValue(date),
    });
  }

  const lastDate = new Date(year, month + 1, 0).getDate();
  for (let d = 1; d <= lastDate; d++) {
    const date = new Date(year, month, d);
    days.push({
      date: d,
      isCurrentMonth: true,
      isToday: year === today.getFullYear() && month === today.getMonth() && d === today.getDate(),
      value: getDateValue(date),
    });
  }

  const nextMonthDays = (7 - (days.length % 7)) % 7;
  for (let d = 1; d <= nextMonthDays; d++) {
    const date = new Date(year, month + 1, d);
    days.push({
      date: d,
      isCurrentMonth: false,
      isToday: false,
      value: getDateValue(date),
    });
  }

  return days;
}

export default function CalendarPage() {
  const now = new Date();
  const [viewYear, setViewYear] = useState(now.getFullYear());
  const [viewMonth, setViewMonth] = useState(now.getMonth());
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [dayPopupOpen, setDayPopupOpen] = useState(false);
  const [dayPopupDate, setDayPopupDate] = useState<string | null>(null);
  const [popupType, setPopupType] = useState<'buy' | 'sell'>('buy');
  const [popupName, setPopupName] = useState('');
  const [popupCount, setPopupCount] = useState('');
  const [popupPrice, setPopupPrice] = useState(''); // 금액(원)
  const [popupReason, setPopupReason] = useState('');
  const [popupProfitRate, setPopupProfitRate] = useState('');

  const [trades, setTrades] = useState<any[]>([]);
  const [isSaving, setIsSaving] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [confirmDialogOpen, setConfirmDialogOpen] = useState(false);
  const [itemToDeleteId, setItemToDeleteId] = useState<number | null>(null);
  const [snackbar, setSnackbar] = useState<{
    open: boolean;
    message: string;
    severity: 'success' | 'error';
  }>({ open: false, message: '', severity: 'success' });

  const fetchTrades = useCallback(async () => {
    setTrades([]); // 새로운 데이터를 불러오기 전 기존 데이터를 비워줍니다.
    setIsLoading(true);

    // 현재 보고 있는 월의 시작일과 종료일 계산
    const startDate = `${viewYear}-${String(viewMonth + 1).padStart(2, '0')}-01`;
    const lastDay = new Date(viewYear, viewMonth + 1, 0).getDate();
    const endDate = `${viewYear}-${String(viewMonth + 1).padStart(2, '0')}-${String(lastDay).padStart(2, '0')}`;

    const { data, error } = await supabase
      .from('list')
      .select('*')
      .gte('date', startDate)
      .lte('date', endDate);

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

  // 데이터를 날짜별로 그룹화 (YYYY-MM-DD 기준)
  const tradesByDate = useMemo(() => {
    return trades.reduce((acc: Record<string, any[]>, trade) => {
      if (!trade.date) return acc;
      // 데이터베이스의 date 필드가 '2023-10-27' 또는 ISO string일 경우 처리
      const dateKey = trade.date.includes('T') ? trade.date.split('T')[0] : trade.date;
      if (!acc[dateKey]) {
        acc[dateKey] = [];
      }
      acc[dateKey].push(trade);
      return acc;
    }, {});
  }, [trades]);

  const days = getMonthDays(viewYear, viewMonth);

  function prev() {
    const dt = new Date(viewYear, viewMonth - 1, 1);
    setViewYear(dt.getFullYear());
    setViewMonth(dt.getMonth());
    setSelectedDate(null);
  }

  function next() {
    const dt = new Date(viewYear, viewMonth + 1, 1);
    setViewYear(dt.getFullYear());
    setViewMonth(dt.getMonth());
    setSelectedDate(null);
  }

  function selectDate(value: string) {
    setSelectedDate((prevDate) => (prevDate === value ? null : value));
  }

  function openDayPopup(value: string) {
    // 더블클릭 시 click이 두 번 들어와 선택이 꺼질 수 있어, 팝업 날짜로 다시 맞춤
    setSelectedDate(value);
    setDayPopupDate(value);
    setPopupType('buy');
    setPopupName('');
    setPopupCount('');
    setPopupPrice('');
    setPopupReason('');
    setPopupProfitRate('');
    setDayPopupOpen(true);
  }

  const showSnackbar = (message: string, severity: 'success' | 'error' = 'success') => {
    setSnackbar({ open: true, message, severity });
  };

  const handleSnackbarClose = () => {
    setSnackbar((prev) => ({ ...prev, open: false }));
  };

  function handleDeleteClick(id: number) {
    setItemToDeleteId(id);
    setConfirmDialogOpen(true);
  }

  async function handleConfirmDelete() {
    if (itemToDeleteId === null) return;

    setConfirmDialogOpen(false); // 팝업 닫기

    const { error } = await supabase.from('list').delete().eq('id', itemToDeleteId);

    if (error) {
      setSnackbar({
        open: true,
        message: '삭제 중 오류가 발생했습니다: ' + error.message,
        severity: 'error',
      });
    } else {
      setSnackbar({ open: true, message: '삭제되었습니다.', severity: 'success' });
      await fetchTrades();
      setItemToDeleteId(null); // 삭제 완료 후 ID 초기화
    }
  }

  async function handleSave() {
    if (!dayPopupDate || isSaving) return;

    setIsSaving(true);

    const { error } = await supabase.from('list').insert([
      {
        name: popupName,
        price: Number(popupPrice),
        count: Number(popupCount),
        reason: popupReason,
        date: dayPopupDate,
        type: popupType,
        yield: popupType === 'sell' ? Number(popupProfitRate) : null,
      },
    ]);

    if (error) {
      showSnackbar(
        '저장 중 오류가 발생했습니다: ' +
          error.message +
          '\n\n만약 ID 중복 오류라면 DB 시퀀스 동기화가 필요합니다.',
        'error'
      );
    } else {
      showSnackbar('저장되었습니다.');
      await fetchTrades();
      closeDayPopup();
    }
    setIsSaving(false);
  }

  function closeDayPopup() {
    setDayPopupOpen(false);
  }

  return (
    <>
      <section className="calendar" style={{ position: 'relative' }}>
        <LoadingOverlay isLoading={isLoading} />
        <div className="calendar__header">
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
        </div>

        <div className="calendar__grid">
          {['월', '화', '수', '목', '금', '토', '일'].map((d) => (
            <div key={d} className="calendar__day">
              {d}
            </div>
          ))}

          {days.map((d) => {
            const isSelected = selectedDate === d.value;
            const dayTrades = tradesByDate[d.value] || [];
            const hasBuy = dayTrades.some((t) => t.type === 'buy');
            const hasSell = dayTrades.some((t) => t.type === 'sell');

            const cellClassName = [
              'calendar__cell',
              'card',
              !d.isCurrentMonth ? 'disable' : '',
              d.isToday ? 'today' : '',
              isSelected ? 'selected' : '',
            ]
              .filter(Boolean)
              .join(' ');

            return (
              <button
                key={d.value}
                type="button"
                className={cellClassName}
                aria-pressed={isSelected}
                onClick={() => selectDate(d.value)}
                onDoubleClick={() => openDayPopup(d.value)}
              >
                <div className="calendar__date">{d.date}</div>
                <div className="flex__row">
                  {hasBuy && <span className="badge buy"></span>}
                  {hasSell && <span className="badge sell"></span>}
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {selectedDate && (
        <>
          <Chip label={getDateLabel(selectedDate)} color="neutral" variant="outlined" />
          {tradesByDate[selectedDate] && tradesByDate[selectedDate].length > 0 ? (
            <section className="trade">
              {(['buy', 'sell'] as const).map((type) => {
                const filteredTrades = tradesByDate[selectedDate!].filter((t) => t.type === type);
                if (filteredTrades.length === 0) return null;

                return (
                  <article key={type} className="trade-info">
                    <Chip
                      label={type === 'buy' ? '매수' : '매도'}
                      color={type}
                      variant="outlined"
                    />
                    <ul>
                      {filteredTrades.map((trade) => (
                        <li key={trade.id}>
                          <dl>
                            <dt>{trade.name}</dt>
                            <dd>{Number(trade.price).toLocaleString()}원</dd>
                            <dd>{trade.count}주</dd>
                            <dd
                              className={
                                trade.yield && trade.yield > 0
                                  ? 'positive'
                                  : trade.yield && trade.yield < 0
                                    ? 'negative'
                                    : ''
                              }
                            >
                              {trade.yield && trade.yield > 0 ? `+${trade.yield}` : trade.yield}%
                            </dd>
                            <dd
                              className="delete-action"
                              onClick={() => handleDeleteClick(trade.id)}
                            >
                              <Clear fontSize="small" />
                            </dd>
                          </dl>
                        </li>
                      ))}
                    </ul>
                  </article>
                );
              })}
            </section>
          ) : (
            <EmptyState />
          )}
        </>
      )}

      <CommonDialog
        open={dayPopupOpen}
        onClose={closeDayPopup}
        title={dayPopupDate ? getDateLabel(dayPopupDate) : ''}
        actions={
          <>
            <button type="button" className="button outlined" onClick={closeDayPopup}>
              닫기
            </button>
            <button
              type="button"
              className="button primary"
              onClick={() => {
                handleSave();
              }}
              disabled={isSaving}
            >
              {isSaving ? '저장 중...' : '저장'}
            </button>
          </>
        }
      >
        <div className="toggle">
          <ToggleButtonGroup
            exclusive
            value={popupType}
            onChange={(_, next) => {
              if (next === 'buy' || next === 'sell') setPopupType(next);
            }}
          >
            <ToggleButton value="buy">매수</ToggleButton>
            <ToggleButton value="sell">매도</ToggleButton>
          </ToggleButtonGroup>
        </div>
        <div className="form">
          <LabeledTextField
            label="종목"
            value={popupName}
            onChange={(e) => setPopupName(e.target.value)}
            placeholder="예: 상아프론테크"
          />
          <div className="form__row">
            <LabeledTextField
              label="금액(원)"
              value={popupPrice}
              onChange={(e) => setPopupPrice(e.target.value)}
            />
            <LabeledTextField
              label="수량(개수)"
              value={popupCount}
              onChange={(e) => setPopupCount(e.target.value)}
            />
            {popupType === 'sell' && (
              <LabeledTextField
                label="수익률(%)"
                value={popupProfitRate}
                onChange={(e) => setPopupProfitRate(e.target.value)}
              />
            )}
          </div>
          <LabeledTextArea
            label="이유"
            value={popupReason}
            onChange={(e: any) => setPopupReason(e.target.value)}
          />
        </div>
      </CommonDialog>

      <CommonDialog
        open={confirmDialogOpen}
        onClose={() => setConfirmDialogOpen(false)}
        title="삭제 확인"
        actions={
          <>
            <button
              type="button"
              className="button outlined"
              onClick={() => setConfirmDialogOpen(false)}
            >
              취소
            </button>
            <button type="button" className="button primary" onClick={handleConfirmDelete}>
              확인
            </button>
          </>
        }
      >
        <Typography variant="body1">정말 이 항목을 삭제하시겠습니까?</Typography>
      </CommonDialog>

      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={handleSnackbarClose}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert
          onClose={handleSnackbarClose}
          severity={snackbar.severity}
          variant="filled"
          sx={{ width: '100%', whiteSpace: 'pre-wrap' }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </>
  );
}
