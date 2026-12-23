# Eventos — campanhas sob demanda

Status: direção de produto e visual aprovadas por PH em 22/12/2026. Primeiro modelo: concurso de uniformes. Outros modelos são possibilidades futuras, não funcionalidades disponíveis. Regras detalhadas de participação, voto, datas, preço/entitlement e seleção ainda pendentes.

## Navegação e visibilidade
- Eventos é uma área de experiências participativas, não uma agenda genérica. Jogos, treino, coletivas e eventos próprios de calendário não ativam a aba.
- Mobile tem quatro destinos permanentes Início, Agenda, Memorial, Elenco; Eventos é o quinto somente quando o clube selecionado tem pelo menos uma campanha anunciada/publicada, visível ao torcedor e dentro da janela de exposição (inclui anúncio, fases em andamento e resultado recém-publicado). Backend resolve visibilidade por tenant/canal/estado/data/entitlement; consumidor usa contrato, não deduz estado por relógio local.
- Rascunho e agendado ainda não publicado ficam ocultos; encerrado/arquivado não ativa a aba. Campanha cancelada não tem ações, aviso preservado no link público quando já anunciada, conforme política de publicação. Resultado/arquivo publicado pode continuar consultável por link da Agenda/Mural mesmo sem aba. Janela de exposição do resultado configurável conforme futura regra; não inventar prazo padrão.
- Uma campanha: visão dedicada; várias simultâneas: lista de CampaignCard com status e ação de detalhe. Ao expirar/ocultar a aba enquanto usuário está nela, apresentar estado final/aviso e rota estável de volta à Home/Agenda; não redirecionar abruptamente em formulário, voto ou mídia; servidor rejeita novas ações fora de fase. Atualizar por retorno à foreground, mudança de clube e refresh/invalidacão; offline usa last known state identificado, sem permitir ação participativa fora das validações. Não exibir placeholder permanente nem forçar atualização do app para ativar tipo já suportado.
- Top bar compacto, uma lupa contextual, BottomNavigation responsiva de 4/5 itens, mesmos tokens, tema light/Dracula. Admin mantém módulo Campanhas acessível independentemente de campanha pública; não usar bottom nav mobile no desktop.

## Catálogo de modelos
Modelos desenvolvidos/versionados pelo ClubeFã, com schema de configuração validado, UI aprovada, fases, ações, regras e capabilities. Clube cria instância e configura parâmetros permitidos, nunca injeta telas, código, HTML/CSS/JS, endpoints, tipos arbitrários ou motor de regras livre. Novo tipo precisa desenvolvimento, revisão, contrato e compatibilidade com clientes. MVP: concurso de uniformes. Enquete, jogador da partida, ações especiais são opções futuras não utilizáveis no MVP; não expor CTA fictício.

## Administração self-service
1. Painel Campanhas do clube > Nova campanha > selecionar modelo habilitado; exibir descrição e prévia.
2. Configurar título, descrição/regulamento, imagem autorizada, janela de anúncio/resultado, fuso e períodos das etapas, público habilitado (sócios/torcedores conforme regra aprovada), critérios de submissão/seleção/voto, parâmetros de editor e mídia. Formulário varia por modelo; validação de datas, ordem, sobreposições inválidas, limites e prévia antes de publicar.
3. Salvar rascunho, revisar e publicar/agendar conforme permissão. Exibir fase, estado, período, indicadores agregados quando reais e ações permitidas. Alterações críticas do regulamento após início exigem política versionada, registro e notificação; não mudar elegibilidade/resultado silenciosamente.
4. Operador revisa propostas e seleciona finalistas; permissões granulares de editor/moderação, publicação, seleção e homologação. Finalistas e conjunto de votantes/regras congelados conforme política validada antes da votação, sem escolher por automação arbitrária.
5. Publicar resultado e arquivar. Cancelamento, adiamento e correções auditáveis, sem apagar votos históricos ou anunciar vencedor quando não homologado. Agenda recebe projeção de datas públicas da mesma campanha, Mural pode vincular anúncio oficial e resultado; não duplicar fonte de verdade.

## Concurso da terceira camisa
| Fase | Canal | Ação principal |
|---|---|---|
| Anúncio | app e web de leitura | consultar informações/regulamento |
| Criação/submissão | web responsiva | Criar minha camisa na web; editor 2D parametrizado ou upload conforme regulamento |
| Seleção de finalistas | painel web do clube | revisar e selecionar propostas elegíveis |
| Votação dos finalistas | exclusivamente app | escolher/votar conforme regras e direito de participação |
| Resultado | app e web de leitura | ver resultado publicado, sem voto |
| Arquivo | links públicos válidos | consultar resultado/registro existente |

Editor web futuramente projetado com cores permitidas, logos/ativos autorizados, posicionamento, gola, manga, listras/estampas e restrições; sem IA geradora interna. Submissão externa opcional conforme regras, validar arquivo e direitos; não criar bypass de editor/limite. Link da campanha app→web deve apontar para contexto correto, autenticação segura (sem token em URL), preservar contexto ao voltar; web pode divulgar finalistas/regras, mas não oferecer botão/API pública de votação web. AppOnly é requisito de produto; enforcement e antifraude precisam ADR e testes antes da votação. Não presumir que user-agent, header ou feature flag garante origem.

## Critérios de aceite
- Sem campanha visível: quatro abas; publicação elegível: cinco; ao arquivar última, quatro; duas campanhas: lista/uma aba; campanha de outro tenant e evento comum de Agenda não ativam.
- Estado de anúncio, submissão/seleção/voto/resultado e cancelamento coerentes, autoridade temporal servidor; ação indisponível sem fase/perm/entitlement; nenhuma mudança de status fictícia. Links e filtros estáveis mesmo após fim.
- Clube gerencia suas próprias campanhas por template permitido, sem criar código/UI arbitrária. Draft privado, autorização de escrita e upload, concorrência, idempotência e auditoria; acesso direto por ID não contorna regras.
- Submissão web, seleção admin, voto final app; validação servidor-side de elegibilidade, identidade, fase, finalista e limites; processamento idempotente e trilha de homologação. Não apresentar votação como implementada.
- Interface consistente, estados loading/erro/vazio/offline, leitor de tela/foco/contraste e adaptação 4/5 destinos, sem nav duplicada.

## Pendências
Elegibilidade, regras de votos/quantidade, alterações e desempate, anonimato/visibilidade dos votos e resultados parciais, seleção e premiação, direitos de uso das artes, datas de anúncio/arquivamento, cobrança/entitlements, parâmetros/UX do editor, autenticação/antifraude app-only. Definir antes do código correspondente. Sem contratação de serviços ou novas telas agora.

## Referência visual
[Campanhas e navegação condicional](../../assets/references/events-campaign-navigation.png). Mockup ilustrativo: regras, datas, mídia e limites não definitivos.
