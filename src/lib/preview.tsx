import { readFileSync } from "node:fs";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { profileFor } from "@/i18n/profile";
import type { Lang } from "@/i18n/locale";
import { badge } from "@/terminal/markdown";

export const size = { width: 1200, height: 630 };

// ImageResponse não lê variáveis CSS. Reaproveita a paleta da janela durante o build.
const css = readFileSync(join(process.cwd(), "src/app/globals.css"), "utf8");
const palette = Object.fromEntries(Array.from(css.matchAll(/--([\w-]+):\s*(#[\da-f]+);/gi), ([, key, value]) => [key, value]));
const term = (key: string) => palette[`term-${key}`];

export function preview(project?: string, lang: Lang = "pt") {
  const profile = profileFor(lang);
  const user = `${profile.user}@${profile.host}`;
  return new ImageResponse(
    <div style={{ ...size, display: "flex", padding: 32, background: term("bg"), color: term("text") }}>
      <div style={{ width: "100%", display: "flex", flexDirection: "column", overflow: "hidden",
        background: term("window"), border: `2px solid ${term("border")}`, borderRadius: 24 }}>
        <div style={{ display: "flex", alignItems: "center", height: 72, padding: "0 30px", background: term("titlebar") }}>
          {["close", "min", "max"].map((key) => (
            <div key={key} style={{ width: 22, height: 22, borderRadius: 22, marginRight: 13, background: palette[`mac-${key}`] }} />
          ))}
          <div style={{ display: "flex", flex: 1, marginRight: 105, justifyContent: "center", fontSize: 26 }}>
            {project ?? `${profile.user}  —  ~  —  zsh`}
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", padding: "24px 54px" }}>
          <div style={{ fontSize: 156, fontWeight: 700, letterSpacing: 10, lineHeight: 1.1,
            backgroundImage: `linear-gradient(100deg, ${term("cyan")}, ${term("blue")}, ${term("purple")})`,
            backgroundClip: "text", color: "transparent" }}>FELIPE</div>
          <div style={{ fontSize: 39, marginTop: 6 }}>{profile.role}</div>
          <div style={{ display: "flex", flexWrap: "wrap", marginTop: 24 }}>
            {profile.stack.map((tech) => {
              const color = term(badge(tech).color!);
              return (
                <div key={tech} style={{ fontSize: 21, padding: "7px 12px", margin: "0 8px 8px 0",
                  color, border: `1px solid ${color}`, borderRadius: 9, background: term("selection") }}>{tech}</div>
              );
            })}
          </div>
          <div style={{ display: "flex", alignItems: "center", fontSize: 32, marginTop: 44 }}>
            <span style={{ color: term("green") }}>{user}</span>
            <span style={{ color: term("blue"), margin: "0 12px" }}>~</span>
            <span>%</span>
            <span style={{ width: 17, height: 34, marginLeft: 16, background: term("green") }} />
          </div>
        </div>
      </div>
    </div>,
    size,
  );
}
