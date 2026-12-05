"use client";

interface Props {
  title: string;
  onVisual: () => void;
  onClose?: () => void;
}

export function TitleBar({ title, onVisual, onClose }: Props) {
  return (
    <header className="titlebar">
      <div className="lights" aria-hidden="true">
        <button type="button" tabIndex={-1} className="light close" onClick={onClose} title="fechar? melhor não 😄">
          <span>×</span>
        </button>
        <span className="light min"><span>−</span></span>
        <span className="light max"><span>+</span></span>
      </div>
      <div className="title" aria-live="polite">{title}</div>
      <button type="button" className="visual-btn" aria-label="Modo visual" onClick={onVisual}>
        <span aria-hidden="true">◧</span>
        <span className="visual-label"> modo visual</span>
      </button>
    </header>
  );
}
