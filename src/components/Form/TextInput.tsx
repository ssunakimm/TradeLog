import TextField from '@mui/material/TextField';

type Props = {
  label?: string;
  value?: string;
  onChange?: (v: string) => void;
  placeholder?: string;
};

export default function TextInput({ label, value, onChange, placeholder }: Props) {
  return (
    <TextField
      label={label}
      value={value}
      placeholder={placeholder}
      onChange={(e) => onChange && onChange(e.target.value)}
      fullWidth
      variant="outlined"
      size="small"
    />
  );
}
