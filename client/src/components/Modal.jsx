import { useEffect, useId, useRef } from 'react';
import { X } from 'lucide-react';

export default function Modal({
  open,
  onClose,
  title,
  description,
  children,
  footer,
  maxWidthClass = 'max-w-lg',
}) {
  const dialogRef = useRef(null);
  const titleId = useId();
  const descriptionId = useId();
  const pressedOutsideRef = useRef(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleClose = () => {
      dialog.returnValue = '';
      onClose?.();
    };

    dialog.addEventListener('close', handleClose);
    return () => dialog.removeEventListener('close', handleClose);
  }, [onClose]);

  const isOutsideDialog = (event, dialog) => {
    const rect = dialog.getBoundingClientRect();
    return (
      event.clientX < rect.left ||
      event.clientX > rect.right ||
      event.clientY < rect.top ||
      event.clientY > rect.bottom
    );
  };

  const handlePointerDown = (event) => {
    const dialog = dialogRef.current;
    if (!dialog || 'closedBy' in HTMLDialogElement.prototype) return;
    pressedOutsideRef.current = isOutsideDialog(event, dialog);
  };

  const handlePointerUp = (event) => {
    const dialog = dialogRef.current;
    if (!dialog || 'closedBy' in HTMLDialogElement.prototype) return;
    if (pressedOutsideRef.current && isOutsideDialog(event, dialog)) {
      dialog.close();
    }
    pressedOutsideRef.current = false;
  };

  return (
    <dialog
      ref={dialogRef}
      closedby="any"
      aria-labelledby={title ? titleId : undefined}
      aria-describedby={description ? descriptionId : undefined}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      className={`m-auto w-[calc(100%-2rem)] ${maxWidthClass} rounded-[24px] border border-[#E5DEC9] bg-[#FFFDF8] p-0 text-[#1B1B18] shadow-editorial-lg`}
    >
      <div className="flex items-start justify-between gap-4 border-b border-[#E5DEC9]/80 bg-[#FAF5EA]/70 px-6 py-5">
        <div>
          {title ? (
            <h1 id={titleId} className="font-display text-xl font-semibold text-[#1B1B18]">
              {title}
            </h1>
          ) : null}
          {description ? (
            <p id={descriptionId} className="mt-1 text-sm text-[#57564E]">
              {description}
            </p>
          ) : null}
        </div>
        <button
          type="button"
          onClick={() => dialogRef.current?.close()}
          aria-label="Close modal"
          className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-[#57564E] transition-colors hover:bg-[#EFE8D8] hover:text-[#1B1B18] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1F3D2B]"
        >
          <X aria-hidden="true" className="h-5 w-5" />
        </button>
      </div>

      <div className="max-h-[70dvh] overflow-y-auto px-6 py-5">{children}</div>

      {footer ? (
        <div className="flex flex-wrap items-center justify-end gap-3 border-t border-[#E5DEC9]/80 bg-[#FAF5EA]/70 px-6 py-4">
          {footer}
        </div>
      ) : null}
    </dialog>
  );
}
