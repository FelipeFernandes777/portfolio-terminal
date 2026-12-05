import Link from "next/link";

export default function NotFound() {
  return (
    <main className="app">
      <div className="window notfound">
        <div className="screen">
          <div className="line">
            <span className="c-red">✖ zsh: no such file or directory</span>
          </div>
          <div className="line">&nbsp;</div>
          <div className="line">
            <span className="c-muted">→ </span>
            <Link href="/" className="seg c-blue u clickable">
              cd ~
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
