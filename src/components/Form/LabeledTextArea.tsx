import FormLabel from '@mui/material/FormLabel';
import TextareaAutosize, { TextareaAutosizeProps } from '@mui/material/TextareaAutosize';
import { useId } from 'react';

export type LabeledTextAreaProps = {
  label: string;
} & Omit<TextareaAutosizeProps, 'label' | 'hiddenLabel'>;

export default function LabeledTextArea({
  label,
  id: idProp,
  ...textFieldProps
}: LabeledTextAreaProps) {
  const autoId = useId();
  const id = idProp ?? autoId;

  return (
    <div className="form__item">
      <FormLabel htmlFor={id}>{label}</FormLabel>
      <div className="textarea">
        <TextareaAutosize id={id} {...textFieldProps} />
      </div>
    </div>
  );
}
