import Link from "next/link";

export default function NotFound() {
  return (
    <main className="app">
      <div className="window notfound">
        <div className="screen">
          <div className="line">
            <span className="c-red">✖ 404 · Página não encontrada / Page not found</span>
          </div>
          <div className="line">&nbsp;</div>
          <div className="line">
            <span className="c-muted">→ </span>
            <Link href="/" className="seg c-blue u clickable">
              cd ~
            </Link>
            {" · "}
            <Link lang="en" href="/en/" className="seg c-blue u clickable">English</Link>
          </div>
        </div>
      </div>
    </main>
  );
}
