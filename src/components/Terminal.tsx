"use client";

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { profile } from "@/config/profile";
import { complete, helpLines, runCommand, suggestionsFor, type Ctx } from "@/terminal/commands";
import { getDir, pathLabel, pathUrl, urlToPath } from "@/terminal/fs";
import type { DirNode, Line, Mode, Path } from "@/terminal/types";
import { LineView } from "./LineView";
import { SuggestionBar } from "./SuggestionBar";
import { TitleBar } from "./TitleBar";

type NewEntry =
  | { kind: "prompt"; cwd: Path; input: string; label?: string }
  | { kind: "output"; lines: Line[] };

type Entry = NewEntry & { id: number };

interface Props {
  root: DirNode;
  onModeChange: (m: Mode) => void;
}

const CONTACT_STEPS = [
  { key: "nome", q: "Seu nome:" },
  { key: "email", q: "Seu e-mail:" },
  { key: "mensagem", q: "Mensagem:" },
] as const;

const BOOT_KEY = "portfolio:booted";
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const prefersReducedMotion = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const finePointer = () => typeof window !== "undefined" && window.matchMedia("(pointer: fine)").matches;

function Prompt({ cwd }: { cwd: Path }) {
  return (
    <span className="prompt">
      <span className="c-green">
        {profile.user}
        <span className="host">@{profile.host}</span>
      </span>
      <span className="c-blue"> {pathLabel(cwd)}</span>
      <span className="c-text"> % </span>
    </span>
  );
}

export function Terminal({ root, onModeChange }: Props) {
  const [entries, setEntries] = useState<Entry[]>([]);
  const [cwd, setCwd] = useState<Path>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(true);
  const [contactStep, setContactStep] = useState<number | null>(null);

  const idRef = useRef(0);
  const cwdRef = useRef<Path>([]);
  const prevCwdRef = useRef<Path | null>(null);
  const historyRef = useRef<string[]>([]);
  const histIdxRef = useRef<number | null>(null);
  const errorsRef = useRef(0);
  const busyRef = useRef(true);
  const skipRef = useRef(false);
  const bootedRef = useRef(false);
  const contactRef = useRef<{ step: number; data: Record<string, string> } | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const screenRef = useRef<HTMLDivElement>(null);

  const push = useCallback((e: NewEntry) => {
    const entry = { ...e, id: ++idRef.current };
    setEntries((list) => [...list, entry]);
  }, []);

  const pushLines = useCallback((lines: Line[]) => push({ kind: "output", lines }), [push]);

  const ctx = useCallback(
    (): Ctx => ({ root, cwd: cwdRef.current, prevCwd: prevCwdRef.current, history: historyRef.current, profile }),
    [root],
  );

  const changeDir = useCallback(
    (path: Path, updateUrl: boolean) => {
      prevCwdRef.current = cwdRef.current;
      cwdRef.current = path;
      setCwd(path);
      if (updateUrl) {
        const url = pathUrl(path);
        if (window.location.pathname !== url) window.history.pushState({ path }, "", url);
      }
      document.title = path.length ? `${pathLabel(path)} — ${profile.name}` : `${profile.name} — ${profile.role}`;
    },
    [],
  );

  const openHref = useCallback(({ href, download }: { href: string; download?: boolean }) => {
    if (download || href.startsWith("mailto:")) {
      const a = document.createElement("a");
      a.href = href;
      if (download) a.download = href.split("/").pop() ?? "";
      document.body.appendChild(a);
      a.click();
      a.remove();
    } else {
      window.open(href, "_blank", "noopener,noreferrer");
    }
  }, []);

  // ---------- contato (prompt interativo) ----------
  const startContact = useCallback(() => {
    contactRef.current = { step: 0, data: {} };
    setContactStep(0);
    pushLines([
      [{ text: "Vamos lá: 3 perguntas rápidas. ", color: "muted" }, { text: "(Ctrl+C cancela)", color: "muted" }],
    ]);
  }, [pushLines]);

  const cancelContact = useCallback(() => {
    if (!contactRef.current) return false;
    contactRef.current = null;
    setContactStep(null);
    pushLines([[{ text: "contato cancelado.", color: "muted" }]]);
    return true;
  }, [pushLines]);

  const answerContact = useCallback(
    (raw: string) => {
      const state = contactRef.current;
      if (!state) return;
      const step = CONTACT_STEPS[state.step];
      const value = raw.trim();
      push({ kind: "prompt", cwd: cwdRef.current, input: raw, label: `? ${step.q}` });
      if (!value) return pushLines([[{ text: "esse campo é obrigatório.", color: "red" }]]);
      if (step.key === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value))
        return pushLines([[{ text: "hmm, esse e-mail não parece válido. Tenta de novo.", color: "red" }]]);
      state.data[step.key] = value;
      state.step++;
      if (state.step < CONTACT_STEPS.length) {
        setContactStep(state.step);
        return;
      }
      const { nome, email, mensagem } = state.data;
      contactRef.current = null;
      setContactStep(null);
      const subject = `Contato pelo portfólio — ${nome}`;
      const body = `${mensagem}\n\n${nome}\n${email}`;
      const mailto = `mailto:${profile.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      pushLines([
        [],
        [{ text: `> preparando mensagem para ${profile.user}…`, color: "muted" }],
        [{ text: "✓ pronto! ", color: "green", bold: true }, { text: "Seu app de e-mail vai abrir com a mensagem preenchida.", color: "text" }],
        [{ text: "Se não abrir, escreva direto para ", color: "muted" }, { text: profile.email, color: "cyan", underline: true, href: mailto }],
      ]);
      setTimeout(() => openHref({ href: mailto }), 600);
    },
    [push, pushLines, openHref],
  );

  // ---------- execução ----------
  const execute = useCallback(
    (raw: string) => {
      if (contactRef.current) return answerContact(raw);
      const here = cwdRef.current;
      push({ kind: "prompt", cwd: here, input: raw });
      const trimmed = raw.trim();
      if (trimmed) historyRef.current.push(trimmed);
      histIdxRef.current = null;
      const res = runCommand(raw, ctx());
      if (res.clear) setEntries([]);
      if (res.lines?.length) pushLines(res.lines);
      if (res.cwd) changeDir(res.cwd, true);
      if (res.open) openHref(res.open);
      if (res.contact) startContact();
      if (res.mode) {
        const m = res.mode;
        setTimeout(() => onModeChange(m), 400);
      }
      if (res.error) {
        errorsRef.current++;
        if (errorsRef.current >= 2) {
          errorsRef.current = 0;
          pushLines([[], [{ text: "Duas tentativas sem sucesso. Aqui vai uma ajuda:", color: "muted" }], [], ...helpLines()]);
        }
      } else if (trimmed) errorsRef.current = 0;
    },
    [answerContact, push, pushLines, ctx, changeDir, openHref, startContact, onModeChange],
  );

  const setBusyState = (v: boolean) => {
    busyRef.current = v;
    setBusy(v);
  };

  /** Digita o comando letra por letra no prompt e executa. */
  const typeAndRun = useCallback(
    async (cmd: string, opts: { fromClick?: boolean } = {}) => {
      if (busyRef.current) return;
      if (opts.fromClick && contactRef.current) cancelContact();
      setBusyState(true);
      const instant = skipRef.current || prefersReducedMotion();
      if (!instant) {
        for (let i = 1; i <= cmd.length; i++) {
          if (skipRef.current) break;
          setInput(cmd.slice(0, i));
          await sleep(26 + Math.random() * 46 + (cmd[i - 1] === " " ? 40 : 0));
        }
        if (!skipRef.current) await sleep(180);
      }
      setInput("");
      execute(cmd);
      setBusyState(false);
      if (opts.fromClick && finePointer()) inputRef.current?.focus({ preventScroll: true });
    },
    [execute, cancelContact],
  );

  const pause = (ms: number) => (skipRef.current ? Promise.resolve() : sleep(ms));

  // ---------- boot ----------
  useEffect(() => {
    if (bootedRef.current) return;
    bootedRef.current = true;
    const skip = () => {
      skipRef.current = true;
    };
    window.addEventListener("keydown", skip);
    window.addEventListener("pointerdown", skip);

    (async () => {
      try {
        if (sessionStorage.getItem(BOOT_KEY)) skipRef.current = true;
      } catch {}
      const target = urlToPath(window.location.pathname);
      const deep = target.length > 0 && !!getDir(root, target);
      const command = window.history.state?.terminalCommand;
      if (typeof command === "string") {
        // Consome o pedido do modo visual antes de executar, inclusive em recargas.
        // Preserva o estado interno do roteador do Next e remove só o comando pendente.
        const { terminalCommand: _done, ...rest } = (window.history.state ?? {}) as Record<string, unknown>;
        window.history.replaceState(rest, "");
        skipRef.current = true;
      }
      const d = new Date();
      const stamp = d.toLocaleString("en-US", { weekday: "short", month: "short", day: "numeric", hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false });
      pushLines([[{ text: `Last login: ${stamp.replace(/,/g, "")} on ttys001`, color: "muted" }]]);
      await pause(600);
      setBusyState(false);
      if (typeof command === "string") {
        if (deep) changeDir(target, false);
        execute(command);
      } else if (deep) {
        await typeAndRun(`cd ${pathLabel(target)}`);
        await pause(250);
        const dir = getDir(root, target);
        await typeAndRun(dir?.children.some((c) => c.name === "README.md") ? "cat README.md" : "ls -l");
      } else {
        await typeAndRun("whoami");
        await pause(450);
        await typeAndRun("ls");
        await pause(200);
        pushLines([
          [],
          [
            { text: "Dica: digite ", color: "muted" },
            { text: "help", color: "yellow", cmd: "help" },
            { text: " para ver os comandos, ou clique em qualquer item sublinhado.", color: "muted" },
          ],
        ]);
      }
      try {
        sessionStorage.setItem(BOOT_KEY, "1");
      } catch {}
      skipRef.current = false;
      window.removeEventListener("keydown", skip);
      window.removeEventListener("pointerdown", skip);
      if (finePointer()) inputRef.current?.focus({ preventScroll: true });
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // botão voltar/avançar do navegador
  useEffect(() => {
    const onPop = () => {
      const p = urlToPath(window.location.pathname);
      if (!getDir(root, p)) return;
      push({ kind: "prompt", cwd: cwdRef.current, input: `cd ${pathLabel(p)}` });
      changeDir(p, false);
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, [root, push, changeDir]);

  // rola sempre para o fim
  useLayoutEffect(() => {
    const el = screenRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [entries, input]);

  // ---------- teclado ----------
  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      if (busyRef.current) return;
      const v = input;
      setInput("");
      execute(v);
      return;
    }
    if (e.key === "Tab") {
      e.preventDefault();
      if (contactRef.current || busyRef.current) return;
      const r = complete(input, ctx());
      setInput(r.value);
      if (r.options?.length) {
        push({ kind: "prompt", cwd: cwdRef.current, input });
        pushLines([r.options.flatMap((o, i) => [...(i ? [{ text: "     " }] : []), { text: o, color: o.endsWith("/") ? ("blue" as const) : ("text" as const) }])]);
      }
      return;
    }
    if (e.key === "ArrowUp" || e.key === "ArrowDown") {
      const h = historyRef.current;
      if (!h.length || contactRef.current) return;
      e.preventDefault();
      let idx = histIdxRef.current ?? h.length;
      idx = e.key === "ArrowUp" ? Math.max(0, idx - 1) : idx + 1;
      if (idx >= h.length) {
        histIdxRef.current = null;
        setInput("");
      } else {
        histIdxRef.current = idx;
        setInput(h[idx]);
      }
      return;
    }
    if (e.ctrlKey && e.key.toLowerCase() === "l") {
      e.preventDefault();
      setEntries([]);
      return;
    }
    if (e.ctrlKey && e.key.toLowerCase() === "c") {
      e.preventDefault();
      push({ kind: "prompt", cwd: cwdRef.current, input: input + "^C", label: contactRef.current ? `? ${CONTACT_STEPS[contactRef.current.step].q}` : undefined });
      setInput("");
      cancelContact();
    }
  };

  const focusInput = () => {
    const sel = window.getSelection();
    if (sel && sel.toString().length > 0) return; // deixa selecionar texto
    inputRef.current?.focus({ preventScroll: true });
  };

  const suggestions = useMemo(() => suggestionsFor(root, cwd), [root, cwd]);
  const title = `${profile.user} — ${pathLabel(cwd)} — zsh`;

  return (
    <div className="window" onClick={focusInput}>
      <TitleBar title={title} onVisual={() => onModeChange("gui")} onClose={() => typeAndRun("exit", { fromClick: true })} />
      <div className="screen" ref={screenRef} role="log" aria-label="Saída do terminal">
        {entries.map((e) =>
          e.kind === "prompt" ? (
            <div key={e.id} className="line prompt-line">
              {e.label ? <span className="c-cyan">{e.label} </span> : <Prompt cwd={e.cwd} />}
              <span className="c-text">{e.input}</span>
            </div>
          ) : (
            <div key={e.id} className="output">
              {e.lines.map((l, i) => (
                <LineView key={i} line={l} delay={Math.min(i, 40) * 16} onCommand={(c) => typeAndRun(c, { fromClick: true })} />
              ))}
            </div>
          ),
        )}
        <div className="line prompt-line current">
          {contactStep !== null ? <span className="c-cyan">? {CONTACT_STEPS[contactStep].q} </span> : <Prompt cwd={cwd} />}
          <span className="input-wrap">
            <span className="input-mirror">{input}</span>
            <span className={`cursor${busy ? " typing" : ""}`} aria-hidden="true" />
            <input
              ref={inputRef}
              className="input-real"
              value={input}
              onChange={(e) => !busyRef.current && setInput(e.target.value)}
              onKeyDown={onKeyDown}
              aria-label="Digite um comando"
              autoCapitalize="off"
              autoCorrect="off"
              autoComplete="off"
              spellCheck={false}
              enterKeyHint="go"
            />
          </span>
        </div>
      </div>
      <SuggestionBar items={suggestions} disabled={busy} onRun={(c) => typeAndRun(c, { fromClick: true })} />
    </div>
  );
}
