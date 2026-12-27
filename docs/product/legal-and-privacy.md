# Legal & Privacy — termos, transparência, consentimentos e direitos

Data: 23/12/2026. Direção solicitada por PH; mecanismos e textos públicos sujeitos a revisão. Não é parecer jurídico nem declaração de conformidade. Complementa [privacidade e retenção](../security/privacy-and-retention.md) e [direitos de mídia](media-rights-and-catalog.md).

## Documentos e comportamento

| Documento | Público / momento | Registro |
|---|---|---|
| Termos de Uso | Público antes de se cadastrar; regras, conta, responsabilidades, moderação, suspensão, serviço e contato | Aceite contratual explícito e versionado |
| Aviso de Privacidade | Público antes de coletar dados, inclusive antes do redirecionamento ao IdP; linguagem clara sobre dados, finalidades, bases, compartilhamento, retenção, direitos e contato | Ciência da versão apresentada, distinta de consentimento; não renúncia a direitos |
| Política de Cookies e tecnologias similares | Web pública; inventário de cookies/SDKs, finalidades, duração e terceiros | Preferências por finalidade quando aplicável; essenciais explicados |
| Regras de comunidade e conteúdo | Antes de publicar/comentar, regras e denúncia | Aceite específico quando necessário |
| Política de uso de imagens, marcas e conteúdo | Antes de enviar mídia ou participar de campanhas; direitos de autor, imagem de pessoas, escudos, licenças e retirada | Declaração vinculada ao asset/uso; autorização específica quando cabível |
| Termos de clubes e gestores | Antes de assumir gestão do perfil, delegar funções, publicar conteúdo institucional | Aceite por representante autorizado, registro de conta, tenant e versão; não substitui verificação de representação |
| Condições de campanhas e serviços pagos | Futuro, antes de participar/contratar | Aceite por campanha/contrato, separado de consentimento de dados |

Documentos acessíveis sem login, com versão, vigência, histórico, idioma pt-BR, contato e resumo das mudanças. Não publicar modelo fictício como política real. Identificação do controlador, contatos oficiais, prazos, fornecedores, bases legais, papéis e condições comerciais devem ser preenchidos e revisados antes do piloto.

## Jornada clean, web-first e mobile futuro

1. Antes de iniciar cadastro, apresentar links legíveis para Termos e Aviso, com resumo de dados/finalidade; acesso livre sem criar conta. Sem inserir consentimentos opcionais na tela do Keycloak nem guardar senha fora dele.
2. Após identidade verificada, registrar aceite dos Termos e ciência do Aviso em ações claras e separadas, sem caixa pré-marcada; mostrar exatamente a versão disponível. Se recusar Termos, não concluir cadastro funcional; permitir sair, ler documentos e pedir ajuda/direitos. Ciência não é consentimento genérico.
3. Consentimentos opcionais de marketing, analytics não essenciais ou publicidade personalizada (somente quando houver finalidade/implementação aprovada) separados, desmarcados, com recusa tão fácil quanto aceite; não condicionar funcionalidades básicas. Não instalar/enviar SDKs opcionais antes de decisão/base aprovada; no MVP, não ativar integrações por antecipação.
4. Perfil > Configurações > Privacidade: documentos atuais/anteriores, preferências, histórico próprio e acesso ao canal de direitos. Retirada tão simples quanto concessão; confirmar efeito sem sugerir que toda coleta obrigatória termina. Evitar novo item de navegação inferior.
5. Atualização material dos termos exige nova decisão de aceite, com resumo e texto atual; avisos atualizados comunicados adequadamente, sem converter ciência em consentimento. Mudança de finalidade dependente de consentimento requer avaliação e nova opção, sem reaproveitar consentimento anterior. Negativa não bloqueia logout, direitos, suporte ou páginas legais.
6. Usar tokens Light/Dracula, leitura responsiva, links claros, foco, teclado, leitor de tela, zoom e erros acessíveis. Não usar dark patterns, botão de recusa menos visível ou modal impossível de fechar.

## Responsabilidades e dados

- Módulo transversal **Legal & Privacy**, no monólito NestJS e UI web, sem serviço externo. Keycloak autentica; aplicação registra e verifica aceite/política. Controles essenciais não são feature flag desligável para contornar proteção. Separar consentimento de marketing, preferências de torcida e visibilidade, relação de sócio e permissões de tenant.
- Inventário por finalidade: categoria e titulares, coleta/fonte, finalidade, necessidade, base candidata e justificativa, controlador/operador, destinatários/fornecedores, transferência internacional, acesso, retenção, eliminação/anonimização, segurança, responsável e versão do aviso. Mapear conta/IdP, logs/segurança, conteúdo, clubes, analytics, personalização, publicidade e futuras APIs; não inventar retenção nem bases universais. Vedado enviar dados pessoais brutos a clube, patrocinador ou API comercial por simples aceite.
- Dados pessoais sensíveis e menores exigem avaliação própria. Antes de coleta real, definir elegibilidade, aferição de idade proporcional, melhor interesse, participação de responsável quando exigida, segurança e restrições de publicidade/interação de acordo com legislação vigente. Não habilitar contas reais de menores antes desse gate; avaliação deve considerar serviços acessíveis a eles, não apenas declaração de idade. Sem reconhecimento facial ou documentos de menores nesta fatia.
- Canal para acesso/confirmação, correção, exercício de direitos aplicáveis, revogação, eliminação e oposição, com verificação proporcional, triagem privada, prazos legais aplicáveis, resposta e histórico mínimo. Exclusão não significa apagar toda informação indiscriminadamente: retenção excepcional justificada e revogação/eliminação propagada, inclusive após restore, conforme [baseline](../security/privacy-and-retention.md).
- Imagem de perfil e publicação não dão licença irrestrita de publicidade, compartilhamento ou revenda. Upload precisa de autoridade/direito de uso verificável conforme risco, autoria/licença, escopo, prazo, atribuição e canal de retirada. Declaração do remetente não comprova autorização de terceiro; avaliar direitos autorais, marcas e pessoas retratadas separadamente. Respeitar [política de mídia](media-rights-and-catalog.md); direitos de mídia não são autorização automática para tratar dados pessoais.

## Modelo candidato (não é schema aprovado)

| Conceito | Dados mínimos propostos |
|---|---|
| LegalDocument | tipo, escopo (plataforma/tenant quando futuro), idioma |
| LegalDocumentVersion | id, versão imutável, conteúdo revisado ou referência imutável, hash, vigência, estado draft/published/retired, revisão e indicação de mudança material |
| UserLegalAcceptance | conta, versão, ação (terms_accepted / notice_acknowledged), data/hora UTC do servidor, idempotência; histórico mínimo |
| UserConsent | conta ou identificador mínimo adequado ao contexto, finalidade/versionamento, ação grant/revoke, instante e origem necessária, estado derivado |
| PrivacyRequest | titular/verificação, tipo, status, prazos calculados pela política, responsável e trilha restrita; sem documento de identidade indiscriminado |

Eventos de aceite/consentimento não editáveis pelo cliente; correção por evento auditado e ciclo de retenção legal, não conservação eterna. Não registrar IP, user-agent bruto, token, e-mail ou corpo de requisição como prova por padrão. Hash não substitui preservação do texto exato. Publicação controlada, sem HTML arbitrário, usar RBAC e segregação de responsabilidades; edição de texto não sobrescreve versão já publicada. Sem painel de publicação nesta primeira fatia, conteúdo legal local controlado por versão/fixture, nunca expor rascunho em produção.

## Fronteira técnica

Antes de ativar perfil funcional, mutar dados ou conceder privilégios, o backend deve verificar condições legais vigentes e autorização separadamente. Identidade técnica do IdP pode preceder aceite final, mas não implica acesso funcional; aviso vem antes da coleta. A P03-004 permanece apenas prova sintética de auth. A P03-004A adiciona gate legal explícito antes de P03-005; não criar estado novo de conta sem decisão, derivar situação legal de versões e eventos. Não confiar em claim do IdP, flag do browser ou cache positivo antigo. Revalidar versão atual em transação na aceitação, tratar duas abas/duplicidade/replay/publicação concorrente; se falhar, impedir acesso dependente sem impedir canal de direitos ou logout. Sessões existentes devem respeitar alteração material, sem burla por endpoint direto. Separar leitura pública, dados próprios e administração futura; clube não recebe histórico global de consentimentos ou solicitações. Não expor PII em logs, telemetria, fixtures, auditoria ou PRs.

## Gates de publicação real

P03-004A trata fundação técnica com textos fictícios e decisões explícitas. P03-005 depende dessa fatia. P03-009 revisa segurança integrada. Antes do piloto, PH e assessoria competente validam textos públicos, bases, papéis, encarregado/canal, inventário, retenção e direitos, cookies/SDKs, regras vigentes de menores e autorizações/licenças; testar retirada e incidentes. Sem termos fictícios em produção ou dados reais simplesmente porque a UI funciona.

## Referências oficiais

- [LGPD, Lei 13.709/2018, arts. 6–11, 14–18, 37, 46–48](https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709compilado.htm).
- [ANPD: guias oficiais (cookies, agentes de tratamento, encarregado e aferição de idade)](https://www.gov.br/anpd/pt-br/centrais-de-conteudo/materiais-educativos-e-publicacoes).
- [Enunciado CD/ANPD 1/2023, melhor interesse de crianças e adolescentes](https://bibliotecadigital.mj.gov.br/bitstream/1/10215/2/Enunciado_ANPD_2023_1.html).
- Direitos de mídia: fontes e critérios no [documento específico](media-rights-and-catalog.md). Revisar normas vigentes aplicáveis antes de exposição pública.

## Revisão da jornada legal (27/12/2026)
Login e onboarding são percursos distintos; links públicos de leitura e direitos continuam acessíveis sem login. Após identidade técnica validada, apresentar etapas dedicadas de Termos, Aviso e preferências opcionais na jornada de cadastro; para uma conta existente só exigir revisão legal quando requisito vigente não estiver satisfeito, sem repetir aceite por rotina. Não habilitar cadastro funcional nesta fatia: simular onboarding com fixture e não gravar nenhuma evidência sem sessão válida. Leitura rolável acessível e estado de ação por cor semântica, ícone e texto após confirmação do servidor. Idioma global detectado no início a partir do sistema/navegador, fallback explícito e troca de idioma por link discreto no rodapé; aparência automática. Sem menu de configurações no login ou cadastro. Ver [Design System](../design/design-system.md) e [contratos candidatos](../engineering/p03-004a-legal-privacy-plan.md#7-complemento-documental--contratos-candidatos-27122026). Não é texto jurídico definitivo.
