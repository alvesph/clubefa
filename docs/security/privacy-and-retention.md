# Privacidade, retenção e ciclo de vida — baseline proposto
Não é política pública, parecer jurídico ou prova de conformidade. Antes de coletar dados reais, validar controlador/operador por finalidade (ClubeFã e clubes podem ter papéis distintos), bases legais, idade/melhor interesse, direitos, retenção e contrato/fornecedores com responsável e assessoria. LGPD arts. 6, 14, 15–18, 46–48 são referências; não presumir consentimento como única base nem aplicar regra genérica a todos os dados.

| Categoria | Finalidade proposta | Visibilidade / minimização | Retenção — decisão antes de piloto |
|---|---|---|---|
| Conta/identidade | autenticar e apresentar perfil | contato privado, @/nome/avatar só conforme política; não CPF/telefone/endereço obrigatório do torcedor | validade da conta + exclusão/término conforme base legal e exceções justificadas |
| Sessão, challenge e convite | controle de acesso | segredo/digest, validade/revogação; não logar token | expiração curta conforme política de risco, limpar após fim e preservar audit mínimo permitido |
| Claim/evidência | verificar representação institucional | mínima necessária, privado/revisor designado, segregado dos clubes/analytics | prazo baseado em finalidade, disputa e obrigações; revisar necessidade após decisão, revogar URLs e excluir ao fim permitido |
| Dados de staff | habilitar operação local | nome/@ e role conforme necessidade, contato privado | vigência do vínculo + trilha auditável mínima, revogar acesso imediatamente |
| Apoio/interesse/preferências e trajetória | personalizar experiência, contagem | privados por padrão quando aplicável; visita autodeclarada sem GPS; publicação opt-in | política de edição/exclusão e agregação; dados não necessários não coletar |
| Associação/pagamentos futuros | benefício/receita | separado de role/torcida, informação da associação conforme consentimento/preferência; sem dados de cartão | prazo legal/contratual por finalidade, avaliar só na fase |
| Conteúdo e mídia | publicação legítima | publicar somente com licença/estado apropriado, retirada e cache após revogação | validade/retirada, política de autoria e anonimização após remoção de conta |
| Analytics | melhoria do produto | minimização, agregados autorizados, não compartilhar histórico individual com clubes, suppressão de pequenos grupos; sem PII em eventos | janela de agregação/expiração a aprovar, não manter raw indefinidamente |
| Telemetria, logs técnicos | diagnóstico/segurança | allowlist/redaction, sem sessão/token/credencial/documento; controle de acesso e cardinalidade | retenção curta por finalidade e custo, definir rotação |
| Audit/security e incidentes | responsabilização/investigação | ator/alvo opacos, motivo seguro, sigilo, acesso restrito | retenção justificada por finalidade/obrigação, separado de logs; validação jurídica |
| Backups | recuperação | criptografados off-host; menor privilégio e restores isolados | janela de rotação RPO/RTO acordada, reprocessar exclusões/revogações após restore, não conservar cópia indefinida |

## Fluxos obrigatórios antes de exposição real
- Inventário de tratamentos com finalidade/base legal, categorias de dados/titulares, responsável/controlador/operador, fornecedores/transferência internacional se houver, retenção, acesso, medidas de segurança. Consentimento granular quando aplicável e revogável, não usar checkbox para licenciar qualquer tratamento.
- Idade e menores: revisar política de elegibilidade e dados mínimos com especialista; não definir número/consentimento sem base; sem coleta real de menores até política e salvaguardas aprovadas; não inventar verificação invasiva.
- Aviso de privacidade transparente, canal de atendimento, verificação proporcional de identidade na solicitação, registro de pedidos de acesso/correção/exclusão/portabilidade e demais direitos aplicáveis; prazos e exceções conforme avaliação legal. Preferências e visibilidade podem ser revogadas sem compra/assinatura.
- Exclusão da conta: desativar/revogar sessão imediatamente quando aplicável, resolver titularidade sem transferência implícita (fluxo específico, não remover último titular por rotina), remover/anonymize dados conforme finalidade/base e obrigações, propagar a storage/cache/search/export/agregados conforme política e registrar conclusão mínima. Definir tratamento de conteúdo compartilhado e retenção legal separada. Reaplicar supressão/revogação após restore de backup.
- Incidente: conter e preservar evidência mínima, revogar acessos, registrar momento/escopo, avaliar risco aos titulares e obrigações de comunicação conforme LGPD/regulamentação ANPD vigente, responsável e canal de escalonamento; não copiar logs sensíveis em tickets. Antes piloto validar regras e prazos específicos com responsável, sem promessa de conformidade.
- Evidência de claim só após política aprovada; teste e desenvolvimento com fixtures sintéticas e canal privado simulado, nunca documentação real, e-mail real ou credenciais em repositório.

## Gate
P03-000 decide campos mínimos, consentimento/idade/direitos e armazenamento/evidência necessários antes de produção; tarefas podem usar somente fixtures no dev/test até decisões aprovadas. Política operacional com prazos concretos, base legal, canal e revisão jurídica/privacidade antes do piloto; sem valores arbitrários de retenção escolhidos pelo agente. [LGPD oficial](https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709compilado.htm), [ANPD](https://www.gov.br/anpd/pt-br).

## Fundação Legal & Privacy (ADR 0019)
Ver [especificação de termos, avisos, consentimento e direitos](../product/legal-and-privacy.md) e [P03-004A](../tasks/P03-004A.md). Documentos versionados e controles de aceite/ciência/consentimento separados; P03-004 permanece sintética e P03-005 depende da nova fatia. Não substitui aprovação jurídica e operacional antes de piloto.
