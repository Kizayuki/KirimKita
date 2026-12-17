import React from 'react';
import { ConfirmDialog } from '../ui';

interface ConfirmationDialogProps {
  visible: boolean;
  title: string;
  message: string;
  onConfirm: () => void;
  onCancel: () => void;
  confirmText?: string;
  cancelText?: string;
  testID?: string;
}

export const ConfirmationDialog = (props: ConfirmationDialogProps) => (
  <ConfirmDialog {...props} variant="danger" />
);
