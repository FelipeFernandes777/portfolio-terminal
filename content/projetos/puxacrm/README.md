# PuxaCRM

> [!destaque] Produto meu, em produção em puxacrm.app. Projetei e construí de ponta a ponta: produto, banco, back-end, front-end e infraestrutura.

CRM para equipes comerciais brasileiras que vendem pelo **WhatsApp**. A promessa: *conversa que vira venda*, sem lead esquecido, sem planilha paralela e sem vendedor no escuro.

[[Java]] [[Spring Boot]] [[PostgreSQL]] [[Redis]] [[Next.js]] [[AWS RDS]] [[EC2]] [[Vercel]] [[Cloudflare]]

## Telas

![Demonstração pública de uma conversa avançando no funil.](/projetos/puxacrm/inicio.webp)

![Respostas rápidas no atendimento pelo WhatsApp.](/projetos/puxacrm/conversas.webp)

![Página inicial no celular.](/projetos/puxacrm/inicio-celular.webp)

![Exemplo de distribuição de leads entre vendedores.](/projetos/puxacrm/distribuicao.webp)

![Primeiros passos para configurar a equipe.](/projetos/puxacrm/primeiros-passos.webp)

## O problema
Em equipe que vende pelo WhatsApp, três coisas dão errado sempre:
- A conversa fica presa no celular do vendedor. Quando ele sai da empresa, o histórico vai junto.
- A planilha de controle ninguém atualiza.
- O gestor só descobre a venda perdida no fim do mês.

## O que o sistema faz
**Para o vendedor**
- **Hoje:** prioridades, tarefas e retornos do dia, com a meta do mês
- **Conversas:** caixa de entrada do WhatsApp da equipe, com grupos e filtro de "sem resposta"
- **Funil:** kanban com etapas editáveis, do novo lead ao ganho ou perdido
- **Leads e clientes:** origem, responsável, tags, importação e exportação por CSV
- **Orçamentos:** propostas com catálogo, revisões e PDF
- **Agenda:** compromissos e agendamento online
- **E-mail:** envio em massa com variáveis

**Para o gestor**
- **Metas** por empresa, setor e vendedor, com painel de desempenho exportável em PDF
- **Comissões** com regras por faixa, bônus pela meta e simulador
- **Distribuição automática de leads** por rodízio ou balanceamento
- **Fluxos de automação** com condições, esperas e ações
- **Campanhas:** resultados de Google Ads e Meta Ads no mesmo painel

**Para a administração**
- Papéis de proprietário, gerente e vendedor, departamentos, permissões e horários de atendimento
- Várias empresas na mesma plataforma, cada uma com seus dados, planos e limites

## Minha parte: tudo
- **Produto:** desenho das funcionalidades e dos fluxos
- **Banco:** modelagem do sistema e do `PostgreSQL`
- **Back-end:** API em `Java` + `Spring Boot`, com cache em `Redis`
- **Front-end:** `Next.js`
- **Infraestrutura:** API na Hostinger, front na Vercel, DNS na Cloudflare, banco no AWS RDS acessível só por bastion host

## Arquitetura
```diagram
  [Cloudflare DNS]
        │
  [Next.js · Vercel] ──► [API Spring Boot · Hostinger] ──► [Redis]
                                   │
                         [bastion host · EC2]
                                   │
                         [PostgreSQL · AWS RDS]
```

## Desafios técnicos
- **Dados de várias empresas no mesmo sistema:** cada consulta respeita a empresa e o papel de quem pede (proprietário, gerente, vendedor).
- **Regras de negócio que mudam por cliente:** etapas do funil, faixas de comissão, metas por setor e automações configuráveis sem deploy.
- **Distribuição justa de leads:** rodízio e balanceamento entre vendedores, respeitando departamento e horário de atendimento.
- **Segurança:** banco sem IP público, acessado só pelo bastion. Front e API separados para escalar cada um no seu ritmo.

Mais: [arquitetura.md](cmd:cat arquitetura.md) · [stack.txt](cmd:cat stack.txt) · [abrir o site](cmd:open demo)
