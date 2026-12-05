"use client";

import { publicHref } from "@/lib/paths";
import { useLanguage } from "@/i18n/client";
import { useId, useRef, useState } from "react";

export function Screenshot({ src, caption }: { src: string; caption: string }) {
  const { t } = useLanguage();
  const dialog = useRef<HTMLDialogElement>(null);
  const id = useId();
  const [actual, setActual] = useState(false);

  return (
    <figure className="screenshot" onClick={(event) => event.stopPropagation()}>
      <button type="button" className="screenshot-open" aria-haspopup="dialog"
        aria-label={`${t.zoom} — ${caption}`} onClick={() => dialog.current?.showModal()}>
        <img src={publicHref(src)} alt={caption} loading="lazy" />
      </button>
      <figcaption id={id}>{caption}</figcaption>
      <dialog ref={dialog} className="screenshot-dialog" aria-labelledby={id}
        onClose={() => setActual(false)}
        onClick={(event) => { if (event.target === event.currentTarget) dialog.current?.close(); }}>
        <div className="screenshot-toolbar">
          <button type="button" onClick={() => setActual(!actual)}>{actual ? t.fit : t.actual}</button>
          <button type="button" onClick={() => dialog.current?.close()}>{t.close} ×</button>
        </div>
        <div className="screenshot-scroll">
          <img className={actual ? "actual-size" : undefined} src={publicHref(src)} alt={caption} loading="lazy" />
        </div>
      </dialog>
    </figure>
  );
}
