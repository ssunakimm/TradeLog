type Props = {
  img?: string;
  title: string;
  subtitle?: string;
  cta?: string;
  href?: string;
  size?: 'sm' | 'md' | 'lg';
  type?: 'card' | 'link';
  onClick?: () => void;
};

export default function BannerItem({
  img,
  title,
  subtitle,
  href = '#',
  size = 'md',
  type = 'card',
  onClick,
}: Props) {
  const className = `banner__item banner__item--${size} banner__item--${type} card`;
  const content = (
    <>
      {img ? <img className="banner__img" src={img} alt={title} /> : null}
      <div className="banner__body">
        <h3 className="banner__title">{title}</h3>
        {subtitle ? <p className="banner__subtitle">{subtitle}</p> : null}
      </div>
    </>
  );

  if (type === 'link') {
    return (
      <a className={className} href={href} target="_blank" rel="noopener noreferrer">
        {content}
      </a>
    );
  }

  return (
    <article
      className={className}
      onClick={onClick}
      onKeyDown={(e) => {
        if (onClick && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault();
          onClick();
        }
      }}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      style={onClick ? { cursor: 'pointer' } : undefined}
    >
      {content}
    </article>
  );
}
