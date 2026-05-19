import Search from '@mui/icons-material/Search';
import FormLabel from '@mui/material/FormLabel';
import TextField, { TextFieldProps } from '@mui/material/TextField';
import { useId } from 'react';

export type LabeledTextFieldProps = {
  label: string;
  isSearch?: boolean;
} & Omit<TextFieldProps, 'label' | 'hiddenLabel'>;

export default function LabeledTextField({
  label,
  id: idProp,
  isSearch = false,
  fullWidth = true,
  size = 'small',
  variant = 'outlined',
  ...textFieldProps
}: LabeledTextFieldProps) {
  const autoId = useId();
  const id = idProp ?? autoId;

  return (
    <div className="form__item">
      {label ? <FormLabel htmlFor={id}>{label}</FormLabel> : null}
      <div className={`textfield ${isSearch ? 'search' : ''}`}>
        {isSearch ? <Search className="search-icon" /> : null}
        <TextField
          id={id}
          hiddenLabel
          fullWidth={fullWidth}
          size={size}
          variant={variant}
          {...textFieldProps}
        />
      </div>
    </div>
  );
}
