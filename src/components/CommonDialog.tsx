import Close from '@mui/icons-material/Close';
import Dialog, { DialogProps } from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import IconButton from '@mui/material/IconButton';
import type { ReactNode } from 'react';

export type CommonDialogProps = {
  open: boolean;
  onClose: () => void;
  title: ReactNode;
  children: ReactNode;
  maxWidth?: DialogProps['maxWidth'];
  fullWidth?: DialogProps['fullWidth'];
  /** 추가 하단 버튼이 필요할 때만 */
  actions?: ReactNode;
};

export default function CommonDialog({
  open,
  onClose,
  title,
  children,
  maxWidth = 'xs',
  fullWidth = true,
  actions,
}: CommonDialogProps) {
  return (
    <div className="dialog">
      <Dialog disablePortal open={open} onClose={onClose} maxWidth={maxWidth} fullWidth={fullWidth}>
        <DialogTitle>
          <span>{title}</span>
          <IconButton type="button" onClick={onClose} aria-label="닫기" edge="end" size="small">
            <Close />
          </IconButton>
        </DialogTitle>
        <DialogContent>{children}</DialogContent>
        {actions ? <DialogActions>{actions}</DialogActions> : null}
      </Dialog>
    </div>
  );
}
