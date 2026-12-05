// Dados pessoais usados pelo terminal e pelo modo visual.
// Fonte: currículo (dez/2026), LinkedIn e GitHub do Felipe.

export interface TimelineItem {
  hash: string;
  /** Período, ex.: "nov/2025 – dez/2026". */
  year: string;
  text: string;
  /** Arquivo de detalhes em content/experiencia. Dois períodos podem compartilhar o mesmo relato. */
  file?: string;
  head?: boolean;
  pending?: boolean;
}

export interface Pod {
  name: string;
  /** Onde a tecnologia foi usada (aparece no `kubectl get pods`). */
  where: string;
}

export const profile = {
  name: "Felipe Fernandes",
  fullName: "Felipe Fernandes de Carvalho",
  user: "felipe",
  host: "portfolio",
  role: "Desenvolvedor Full-Stack · Backend & Cloud",
  stack: ["Java", "Spring Boot", "PostgreSQL", "Redis", "Next.js", "Angular", "Docker", "Kubernetes", "AWS"],
  location: "Belo Horizonte, MG",
  availability: "Disponibilidade imediata · remoto ou híbrido",
  email: "felipe524.fernandes@gmail.com",
  linkedin: "https://www.linkedin.com/in/felipe-fernandes-ab7a3622a/",
  github: "https://github.com/FelipeFernandes777",
  resume: "/curriculo.pdf",
  timeline: [
    { hash: "a3f9c21", file: "trade-arena.md", year: "nov/2025 – dez/2026", text: "Trade Arena · Desenvolvedor Full-Stack Pleno: estatísticas de 14,6 s → ~116 ms, homologação no EKS", head: true },
    { hash: "7b1e0aa", file: "rj-digital.md", year: "mai/2025 – out/2025", text: "RJ Digital · Desenvolvedor Web Júnior: Next.js, React, Node.js, Spring Boot" },
    { hash: "c45d2f9", file: "suporte-ti.md", year: "nov/2023 – mai/2025", text: "Instituto Faculeste e Faculdade Iguaçu · Técnico de Informática" },
    { hash: "e71b0d4", file: "freelancer.md", year: "2022 – atual", text: "Freelancer · PuxaCRM em produção, sistemas sob medida, automações" },
    { hash: "41d7aa0", file: "suporte-ti.md", year: "set/2022 – ago/2023", text: "EducaMinas · Técnico de Informática: suporte, redes e infraestrutura" },
  ] as TimelineItem[],
  pods: [
    { name: "spring-boot-api", where: "Trade Arena · PuxaCRM · RJ Digital" },
    { name: "postgresql-0", where: "Trade Arena · PuxaCRM · RJ Digital" },
    { name: "redis-cache", where: "PuxaCRM" },
    { name: "valkey-cache", where: "Trade Arena (ElastiCache)" },
    { name: "caffeine-cache", where: "Trade Arena" },
    { name: "rabbitmq", where: "mensageria" },
    { name: "angular-frontend", where: "Trade Arena" },
    { name: "nextjs-frontend", where: "PuxaCRM · RJ Digital" },
    { name: "eks-homologacao", where: "Trade Arena (AWS)" },
    { name: "prometheus-grafana", where: "Trade Arena (+ CloudWatch)" },
  ] as Pod[],
};

export type Profile = typeof profile;

// Rótulos do modo visual, associados à pasta para acompanhar a ordenação do conteúdo.
export const projectLabels: Record<string, string> = {
  puxacrm: "Case principal",
  "performance-p99": "Resultado medido",
  "k8s-homologacao": "Infra e observabilidade",
};
