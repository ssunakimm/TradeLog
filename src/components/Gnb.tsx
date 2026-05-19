type Item = {
  id: string;
  label: string;
  onClick?: () => void;
};

type Props = {
  items: Item[];
  activeId?: string;
  className?: string;
};

export default function Gnb({ items, activeId, className = '' }: Props) {
  return (
    <nav className={`gnb__nav ${className}`} aria-label="primary">
      <ul className="gnb__list">
        {items.map((it) => (
          <li key={it.id} className="gnb__item">
            <a
              className={`gnb__link${activeId === it.id ? ' active' : ''}`}
              href={`#${it.id}`}
              aria-current={activeId === it.id ? 'page' : undefined}
              onClick={(event) => {
                event.preventDefault();
                it.onClick?.();
              }}
            >
              {it.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
