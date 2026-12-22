# Cadastro, catálogo de clubes e solicitação de gestão
Direção aprovada por PH em 22/12/2026 (ADR 0011). Detalhes de implementação e fornecedores ainda candidatos.

## Experiência do torcedor
- Consultar conteúdo público sem conta. Solicitar login quando uma ação exigir identidade (Torcer, acompanhar, palpitar, associação etc.), retornando à ação original sem executá-la silenciosamente.
- Entrada curta: continuar com Google (OIDC, candidato) ou e-mail verificado por link/código de uso único (candidato). Nome de exibição e @ único, avatar opcional; escolher clube principal ou pular. Torcer é decisão explícita, não consequência do cadastro.
- Não exigir CPF, telefone, endereço ou formulário extenso do torcedor; apresentar termos/privacidade, requisitos de idade e consentimentos necessários, a revisar antes do piloto. Preferências privadas por padrão. Perfil permite editar dados, gerir preferências, sessões, recuperação e solicitar exclusão.
- Reusar mesmo cadastro para staff; atuar em um clube é vínculo aprovado, não tipo de conta escolhido pelo usuário. Diferenciar conta, apoio, interesse, associação e acesso de gestão.

## Catálogo e gestão oficial
A plataforma mantém catálogo curado de clubes existentes de futebol oficial (carga inicial manual de fontes oficiais/autorizadas, federações/clubes, com fonte e atualização; sem API externa). Identidade estável por clube, nomes/aliases, cidade/UF, país e modalidade; escudo apenas com direito de uso. Clube no catálogo não significa perfil oficial ativo, parceria, verificação ou autorização de gestão.
1. Em “Gerenciar um clube”, buscar no catálogo por nome/localidade. Se existente e ainda não reivindicado, solicitar acesso à gestão dessa identidade. Se já ativo, solicitar convite ao titular por fluxo privado; disputas vão à plataforma, nunca criar duplicata.
2. Se não existe, “Solicitar inclusão de clube”: nome, localização, referência institucional e contato do solicitante. Operação analisa duplicatas e existência; inclusão no catálogo não concede propriedade. Pode encaminhar solicitação de gestão sem redigitar dados.
3. Solicitação de gestão: informar papel institucional e evidência mínima de autoridade, enviada em canal privado; contato oficial verificado independentemente. Operação ClubeFã revisa existência e autorização do representante, pede complemento ou decide. Acompanhamento privado de estado: em análise, precisa de informações, aprovado, recusado, revogado quando aplicável. Informar motivos não sensíveis, canal de contestação e próximos passos.
4. Aprovação auditada e transacional cria/ativa tenant e vínculo de titular do clube canônico (sem corrida entre solicitantes); exige conta verificada e MFA antes de gestão. Só então editar marca/perfil e publicar oficialmente; titular convida e revoga equipe conforme [papéis](roles.md).
5. Catálogo sem gestão pode mostrar somente identificação pública mínima, sem mural, selo de oficialidade ou interação que simule gestão do clube. Apresentar selo oficial apenas após aprovação vigente, nunca vendido ou autodeclarado. Suspensão/revogação remove indicação e privilégios, preserva histórico conforme política; sem segunda página oficial do mesmo clube.

## UX de cadastro e revisão
Web responsiva primeiro, app nativo reutiliza contratos. Reusar Input, Button, status, Dialog/Sheet, lista de busca e estados do Design System; poucos passos, progresso somente quando necessário, rascunho sem publicar e validação acessível. Não pedir documentos no cadastro comum. Tela de análise separada da administração do clube, com acessos restritos; não mostrar dados/documentos de solicitante publicamente. Critérios: catálogo vazio/sem resultado, homônimos, já reivindicado, concorrência, inclusão recusada, complemento, tentativa de publicar sem aprovação, recuperação e revogação.

## Futuro — organizações além do clube oficial
Consulados e organizações afiliadas, equipes amadoras/recreativas inclusive constituídas por consulados, torcidas de basquete/vôlei e outras modalidades são possibilidades futuras, não escopo MVP. Permitir experiência de time (identidade própria, elenco, calendário, peladas, partidas/resultados, comunidade) sem apresentar o grupo como clube profissional/oficial nem conceder poderes sobre o clube de origem. Prever tipos e relações de afiliação verificáveis e revogáveis, separação de identidade, catálogo e permissões; critérios de criação, moderação, elegibilidade e verificação próprios em ADR futuro. Não criar agora formulário público de organizações amadoras, tabelas genéricas desnecessárias, feeds ou novas modalidades.

Ver [segurança e modelo conceitual](../architecture/identity-and-club-verification.md).

## Mídia no catálogo
Identificação textual e código canônico independentes de escudo; placeholder neutro enquanto licença não comprovada. Gestão aprovada não significa automaticamente titular de todas as imagens. Ver [governança de mídia](media-rights-and-catalog.md).

Sequência de execução na [fase 3](../tasks/README.md); [privacidade](../security/privacy-and-retention.md) e [modelo conceitual](../data-model/foundation.md).
