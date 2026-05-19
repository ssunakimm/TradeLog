type Props = {
  label: string;
  color?: 'primary' | 'buy' | 'sell' | 'neutral';
  variant?: 'filled' | 'outlined';
  className?: string;
};

export default function Chip({
  label,
  color = 'neutral',
  variant = 'filled',
  className = '',
}: Props) {
  return (
    <span className={`chip chip--${color} chip--${variant} ${className}`.trim()}>{label}</span>
  );
}
