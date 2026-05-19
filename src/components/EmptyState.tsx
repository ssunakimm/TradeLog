import emptyIcon from '../assets/empty-list.svg';

interface EmptyStateProps {
  isSearch?: boolean;
  message?: string;
}

export default function EmptyState({ isSearch, message }: EmptyStateProps) {
  const displayMessage = message ?? (isSearch ? '검색 결과가 없습니다.' : '거래 내역이 없습니다.');

  return (
    <div className="empty">
      <img
        src={emptyIcon}
        alt=""
        style={{ width: 100, height: 100, marginBottom: 8, opacity: 0.8 }}
      />
      <b>{displayMessage}</b>
    </div>
  );
}
