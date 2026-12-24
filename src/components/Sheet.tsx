import { type ReactNode, useLayoutEffect, useRef } from "react";

type Props = {
  title: string;
  onClose: () => void;
  children: ReactNode;
};

const Sheet = ({ title, onClose, children }: Props) => {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);

  const handleClose = () => {
    if (!dialogRef.current?.open) onClose();
  };

  return (
    <dialog ref={dialogRef} className="sheet" aria-labelledby="sheet-title" onClose={handleClose}>
      <h2 id="sheet-title">{title}</h2>
      {children}
    </dialog>
  );
};

export default Sheet;
