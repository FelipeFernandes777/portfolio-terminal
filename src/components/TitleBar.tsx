"use client";

import { LanguageSwitch, useLanguage } from "@/i18n/client";

interface Props {
  title: string;
  onVisual: () => void;
  onClose?: () => void;
}

export function TitleBar({ title, onVisual, onClose }: Props) {
  const { t } = useLanguage();
  return (
    <header className="titlebar">
      <div className="lights" aria-hidden="true">
        <button type="button" tabIndex={-1} className="light close" onClick={onClose} title={t.closeWindow}>
          <span>×</span>
        </button>
        <span className="light min"><span>−</span></span>
        <span className="light max"><span>+</span></span>
      </div>
      <div className="title" aria-live="polite">{title}</div>
      <div className="title-actions">
        <LanguageSwitch />
        <button type="button" className="visual-btn" aria-label={t.visual} onClick={onVisual}>
          <span aria-hidden="true">◧</span>
          <span className="visual-label"> {t.visual.toLowerCase()}</span>
        </button>
      </div>
    </header>
  );
}
