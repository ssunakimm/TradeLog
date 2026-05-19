import React from 'react';
import FormControlLabel from '@mui/material/FormControlLabel';
import Checkbox from '@mui/material/Checkbox';

type Props = {
  label?: string;
  checked?: boolean;
  onChange?: (v: boolean) => void;
};

export default function CheckboxInput({ label, checked, onChange }: Props) {
  return (
    <FormControlLabel
      control={
        <Checkbox checked={!!checked} onChange={(e) => onChange && onChange(e.target.checked)} />
      }
      label={label}
    />
  );
}
