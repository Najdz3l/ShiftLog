import { type MouseEvent, type ReactNode, useLayoutEffect, useRef } from "react";

const isOnBackdrop = ({ target, currentTarget, clientX, clientY }: MouseEvent<HTMLDialogElement>): boolean => {
  if (target !== currentTarget) return false;

  const { left, right, top, bottom } = currentTarget.getBoundingClientRect();
  return clientX < left || clientX > right || clientY < top || clientY > bottom;
};

type Props = {
  title: string;
  onClose: () => void;
  children: ReactNode;
};

const Sheet = ({ title, onClose, children }: Props) => {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const pressedOnBackdrop = useRef(false);

  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);

  const handleClose = () => {
    if (!dialogRef.current?.open) onClose();
  };

  return (
    <dialog
      ref={dialogRef}
      className="sheet"
      aria-labelledby="sheet-title"
      onClose={handleClose}
      onPointerDown={(event) => (pressedOnBackdrop.current = isOnBackdrop(event))}
      onClick={(event) => pressedOnBackdrop.current && isOnBackdrop(event) && onClose()}
    >
      <h2 id="sheet-title">{title}</h2>
      {children}
    </dialog>
  );
};

export default Sheet;
