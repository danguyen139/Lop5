/**
 * Native <dialog> modals for subject-scoped Reset confirmation
 * and validated JSON Backup/Restore (Modern Web Guidance compliant).
 */

import { exportProgressJson } from './storage-service.js';
import { createIcon, el, makeButton } from './ui-helpers.js';

function mountDialog(titleId, titleText, bodyNodes, onClose) {
  const dialog = el('dialog', { className: 'app-dialog', 'aria-labelledby': titleId });
  dialog.append(el('h1', { id: titleId, textContent: titleText }), ...bodyNodes);
  dialog.addEventListener('close', () => {
    const val = dialog.returnValue;
    dialog.returnValue = '';
    dialog.remove();
    if (onClose) onClose(val);
  });
  document.body.append(dialog);
  dialog.showModal();
  return dialog;
}

export function openResetDialog({ subjectName, onConfirm }) {
  const cancelBtn = makeButton('Huỷ bỏ', { value: 'cancel', type: 'submit' });
  cancelBtn.setAttribute('autofocus', '');
  const confirmBtn = makeButton('Xoá tiến độ', { iconName: 'reset', className: 'btn btn--danger', value: 'confirm', type: 'submit' });

  const form = el('form', { method: 'dialog', className: 'dialog-actions' }, cancelBtn, confirmBtn);
  mountDialog(
    'reset-dialog-title',
    `Xoá toàn bộ tiến độ môn ${subjectName}?`,
    [
      el('p', { textContent: 'Số câu đã học, câu đúng, câu sai và tỷ lệ đúng của môn này trên thiết bị hiện tại sẽ về 0. Các môn học khác không bị ảnh hưởng.' }),
      form,
    ],
    (val) => {
      if (val === 'confirm') onConfirm();
    }
  );
}

export function openBackupDialog({ progress, onImport }) {
  const exportedText = exportProgressJson(progress);
  const exportArea = el('textarea', {
    id: 'backup-export-text',
    className: 'backup-textarea',
    readonly: true,
    value: exportedText,
  });
  const importArea = el('textarea', {
    id: 'backup-import-text',
    className: 'backup-textarea',
    placeholder: 'Dán nội dung mã JSON sao lưu vào đây...',
  });
  const msgSlot = el('div');

  const showMsg = (text, ok) => {
    msgSlot.replaceChildren(el('p', { className: `dialog-msg ${ok ? 'dialog-msg--ok' : 'dialog-msg--err'}`, role: 'status', textContent: text }));
  };

  const copyBtn = makeButton('Sao chép mã', {
    iconName: 'copy',
    className: 'btn btn--soft',
    onClick: async () => {
      try {
        await navigator.clipboard.writeText(exportedText);
        showMsg('Đã sao chép mã sao lưu vào bộ nhớ tạm!', true);
      } catch {
        exportArea.focus();
        exportArea.select();
        showMsg('Không truy cập được clipboard — mã đã được bôi đen, con nhấn Ctrl+C nhé.', true);
      }
    },
  });

  const downloadBtn = makeButton('Tải file .json', {
    iconName: 'backup',
    className: 'btn',
    onClick: () => {
      const blob = new Blob([exportedText], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = el('a', { href: url, download: 'lop5-progress-backup.json' });
      document.body.append(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      showMsg('Đã tải file sao lưu lop5-progress-backup.json.', true);
    },
  });

  const fileInput = el('input', {
    type: 'file',
    id: 'backup-file-input',
    accept: '.json,application/json',
    className: 'visually-hidden',
    onChange: async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      importArea.value = await file.text();
      showMsg(`Đã nạp file "${file.name}". Nhấn "Khôi phục tiến độ" để áp dụng.`, true);
    },
  });

  const fileBtn = el('label', { className: 'btn file-label', for: 'backup-file-input' }, createIcon('upload'), el('span', { textContent: 'Chọn file .json' }));
  const restoreBtn = makeButton('Khôi phục tiến độ', {
    iconName: 'check',
    className: 'btn btn--primary',
    onClick: () => {
      try {
        onImport(importArea.value);
        showMsg('Đã khôi phục tiến độ thành công!', true);
      } catch (err) {
        showMsg(`Không thể khôi phục: ${err.message} (tiến độ hiện tại vẫn được giữ nguyên).`, false);
      }
    },
  });

  const closeForm = el('form', { method: 'dialog', className: 'dialog-actions' }, makeButton('Đóng', { value: 'close', type: 'submit' }));

  mountDialog(
    'backup-dialog-title',
    'Sao lưu & Khôi phục tiến độ',
    [
      el('div', { className: 'dialog-section' },
        el('label', { className: 'field-label', for: 'backup-export-text', textContent: '1. Xuất dữ liệu (chuyển sang iPad / điện thoại / PC khác)' }),
        exportArea,
        el('div', { className: 'stats-actions' }, copyBtn, downloadBtn)
      ),
      el('div', { className: 'dialog-section' },
        el('label', { className: 'field-label', for: 'backup-import-text', textContent: '2. Nhập dữ liệu sao lưu' }),
        importArea,
        el('div', { className: 'stats-actions' }, fileInput, fileBtn, restoreBtn)
      ),
      msgSlot,
      closeForm,
    ]
  );
}
