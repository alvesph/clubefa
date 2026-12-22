# ADR 0011 — Cadastro simples e catálogo oficial de clubes
Data: 2026-12-22. Status: direção aceita por PH; mecanismo técnico específico pendente.

## Contexto e decisão
Cadastrar torcedor com baixa fricção e identidade global; consulta pública sem obrigar login. Não permitir autocriação de perfis oficiais: catálogo curado de clubes existentes, seleção e solicitação de gestão verificada; caso ausente, solicitação de inclusão. Aprovação humana, unicidade e autoridade institucional comprovada antes de conceder titularidade/indicador oficial. Conta, vínculo de clube e titularidade são distintos. Consulados, afiliados, times amadores oriundos ou não de consulados e outras modalidades são evolução futura.

## Alternativas e consequência
Rejeitar criação livre/first claim (impersonação), exigir documentação de todo torcedor (atrito/privacidade) e contratar verificação/API já no MVP (custo e dependência). Curadoria e revisão manual reduzem risco mas exigem operação, fontes válidas e política de disputa/revogação. MFA e controle servidor para equipes e operadores, evidências privadas. Nenhuma organização futura construída agora.
 
## Pendências e rastreio
Escolha de auth/provedor, fontes/licenças, política de evidência, idade/consentimento, recuperação, revisão e retenção antes do piloto. Ver [produto](../product/onboarding-and-club-registry.md) e [arquitetura](../architecture/identity-and-club-verification.md). Complementa ADRs 0001, 0005, 0007, 0008; não altera associação/torcida ou papéis delegados.
