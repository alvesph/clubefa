# Papéis, associação e privacidade

Separar identidade global, autorização administrativa por clube e associação esportiva. Não usar um único role global para tudo.

| Ator | Acesso inicial |
|---|---|
| Visitante | Consultar conteúdo público permitido |
| Torcedor autenticado | Acompanhar clubes, interagir com posts permitidos |
| Sócio-torcedor ativo | Benefícios validados para aquele clube; comentar |
| Operador de mídia do clube | Criar/editar conteúdo dentro do escopo delegado (publicação/moderação a detalhar) |
| Administrador do clube | Gerenciar configurações, permissões locais e módulos habilitados |
| Operador da plataforma | Operação multi-tenant de menor privilégio, auditada, sem acesso arbitrário a informações privadas |

Sócio é estado/vínculo com o clube, não uma permissão de staff nem premium da plataforma. VIP é possível plano de associação futuramente, ainda não aprovado. Não criar automaticamente VIP ou selo. Associação precisa fonte de verificação e estados definidos (proposta: pending, active, expired, revoked); usuário não autodeclara status. Torcedor deve poder acompanhar múltiplos clubes, sujeito à confirmação de UX.

## Contadores e visibilidade
Sócios contidos no total de torcedores do clube; contagem sem duplicatas e metodologia explícita (proposta: seguidores ativos + sócios ativos que ainda não seguem, conjunto deduplicado). Exibição de @ e avatar de sócio em destaque somente mediante consentimento/preferência pública, com revogação; nunca publicar pagamentos, e-mail, telefone ou documentos. Selo de associação não significa identidade verificada globalmente.

## Pendências
Mecanismo de validação da associação, modelo de convite de colaboradores, fluxo de moderação, limites e direitos de cada plano, possibilidade de leitura pública de comentários, política de consentimento e exclusão.
