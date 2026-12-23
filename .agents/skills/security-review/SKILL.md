---
name: security-review
description: Revisar riscos e validar controles do ClubeFã por ameaça, autorização, privacidade e testes negativos locais.
---
# Security review
Ler AGENTS.md, docs/security/threat-model.md, docs/security/permission-matrix.md, docs/security/privacy-and-retention.md e skill tenant-security. Aplicar a mudanças de identidade, autorização, dados, upload, configuração, integrações, telemetria e revisões de segurança.
1. Definir ativos, fronteiras e tarefa/ameaças afetadas; distinguir proposta de controle implementado.
2. Conferir deny-by-default, escopo de objeto/tenant, role, entitlement, sessão/MFA, DTO allowlist, constraints, redaction, retenção e audit. Verificar role runtime real e pool se RLS aprovado.
3. Especificar testes negativos e concorrência adequados, fixtures sintéticas de dois tenants, ambiente local/teste autorizado. Só testar código/recursos do projeto com permissão; não executar scan/ataque contra outros ambientes ou terceiros, não expor segredos nem implantar.
4. Classificar risco e evidência, propor mitigação mínima, apontar bloqueio/gate se segurança não demonstrada; não declarar conformidade ou auditoria completa. Registrar resultado no PR, sem PII; decisões de arquitetura/política pendentes voltam a PH.
5. Se estiver neste ambiente de planejamento, criar/ampliar documentação e critérios apenas. Execução do código e testes é feita pelo Codex VS Code, uma tarefa autorizada.
