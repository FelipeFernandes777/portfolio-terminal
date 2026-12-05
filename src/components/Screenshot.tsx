"use client";

import { useId, useRef, useState } from "react";

export function Screenshot({ src, caption }: { src: string; caption: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const id = useId();
  const [actual, setActual] = useState(false);

  return (
    <figure className="screenshot" onClick={(event) => event.stopPropagation()}>
      <button type="button" className="screenshot-open" aria-haspopup="dialog"
        aria-label={`Ampliar imagem — ${caption}`} onClick={() => dialog.current?.showModal()}>
        <img src={src} alt={caption} loading="lazy" />
      </button>
      <figcaption id={id}>{caption}</figcaption>
      <dialog ref={dialog} className="screenshot-dialog" aria-labelledby={id}
        onClose={() => setActual(false)}
        onClick={(event) => { if (event.target === event.currentTarget) dialog.current?.close(); }}>
        <div className="screenshot-toolbar">
          <button type="button" onClick={() => setActual(!actual)}>{actual ? "Ajustar à tela" : "Tamanho real"}</button>
          <button type="button" onClick={() => dialog.current?.close()}>Fechar ×</button>
        </div>
        <div className="screenshot-scroll">
          <img className={actual ? "actual-size" : undefined} src={src} alt={caption} loading="lazy" />
        </div>
      </dialog>
    </figure>
  );
}
