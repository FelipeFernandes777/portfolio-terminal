// Dados pessoais usados pelo terminal e pelo modo visual.
// Tudo que estiver marcado com TODO precisa ser confirmado antes de publicar.

export interface TimelineItem {
  hash: string;
  year: string;
  text: string;
  head?: boolean;
  pending?: boolean;
}

export interface Pod {
  name: string;
  /** Tempo de experiência com a tecnologia, ex.: "3y". */
  age: string;
}

export const profile = {
  name: "Felipe Fernandes",
  user: "felipe",
  host: "portfolio",
  role: "Desenvolvedor Backend & Cloud",
  stack: ["Java", "Spring Boot", "PostgreSQL", "Redis", "Docker", "Kubernetes", "AWS"],
  availability: "Aberto a vagas remotas · CLT ou PJ",
  // TODO: confirmar qual e-mail aparece no site.
  email: "felipe524.fernandes@gmail.com",
  // TODO: preencher. Vazio = o link não aparece.
  linkedin: "",
  github: "",
  resume: "/curriculo.pdf",
  // TODO: trocar anos e textos pelos reais. Itens "pending" aparecem em amarelo.
  timeline: [
    { hash: "a3f9c21", year: "????", text: "Backend & Cloud · PuxaCRM em produção", head: true },
    { hash: "e71b0d4", year: "????", text: "Otimização do p99: 14,6 s → 800–900 ms" },
    { hash: "9c2e118", year: "????", text: "Kubernetes + CI/CD na AWS" },
    { hash: "41d7aa0", year: "????", text: "[pendente] formação / primeiro emprego", pending: true },
  ] as TimelineItem[],
  // TODO: trocar "?" pelo tempo real de experiência (ex.: "3y").
  pods: [
    { name: "spring-boot-api", age: "?" },
    { name: "postgresql-0", age: "?" },
    { name: "redis-cache", age: "?" },
    { name: "nextjs-frontend", age: "?" },
    { name: "grafana", age: "?" },
  ] as Pod[],
};

export type Profile = typeof profile;

// Rótulos do modo visual, associados à pasta para acompanhar a ordenação do conteúdo.
export const projectLabels: Record<string, string> = {
  puxacrm: "Case principal",
  "performance-p99": "Resultado medido",
  "k8s-aws-lab": "Opcional",
};
