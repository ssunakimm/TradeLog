import React from 'react';
import Radio from '@mui/material/Radio';
import RadioGroup from '@mui/material/RadioGroup';
import FormControlLabel from '@mui/material/FormControlLabel';

type Props = {
  name?: string;
  value?: string;
  onChange?: (v: string) => void;
  options: { value: string; label: string }[];
};

export default function RadioGroupInput({ name, value, onChange, options }: Props) {
  return (
    <RadioGroup value={value} onChange={(e) => onChange && onChange(e.target.value)} name={name}>
      {options.map((o) => (
        <FormControlLabel key={o.value} value={o.value} control={<Radio />} label={o.label} />
      ))}
    </RadioGroup>
  );
}
