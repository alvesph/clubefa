# Backup e recuperação
Direção aceita para MVP self-hosted; sem job/serviço criado. Host único é ponto de falha: volume Docker não é backup. Antes de piloto com dados reais, definir RPO/RTO, frequência/retenção e responsável com PH após estimar volume/custo/tempo; não prometer objetivo não medido.

## Política mínima
- Backups automatizados de PostgreSQL consistentes (mecanismo validado na versão escolhida, ex. dump lógico para pequeno porte), mídia/storage, metadados, config/migrations e referências de release; evidências e dados de auditoria conforme retenção e nível de acesso. Coordenar snapshot/manifesto e escritas para evitar DB referir arquivo ausente; registrar versão e horário.
- Cópia criptografada fora do host/falha comum, destino separado e credenciais limitadas, permissões, checksum e controle de retenção; não usar repo Git ou pasta pública. Deve existir estratégia de chaves/recuperação separada e teste de acesso; sem secrets em logs. Escolha de destino (outro dispositivo/host ou storage quando aprovado), custos e frequência pendentes.
- Automatizar verificação de sucesso, espaço, idade do último backup e checksum; falhas reportadas localmente e canal de operação antes do piloto, central alerting futuro. Não confundir backup concluído com restore comprovado.
- Retenção/exclusão, criptografia, acesso, dados pessoais e evidência de verificação próprios; evitar reintroduzir dados excluídos após restore (reaplicar registros de exclusão/revogação conforme política). Não copiar dados reais para teste/desenvolvimento sem autorização, anonimização e ambiente protegido.

## Runbook candidato
1. Identificar incidente e impacto, pausar escrituras quando necessário, preservar evidência e consultar manifesto/revisão de schema.
2. Escolher rollback de artefato/flag se suficiente (não restaurar dados por padrão); se perda/corrupção, obter aprovação e ponto de recuperação, avaliar escritas posteriores/RPO.
3. Restaurar em ambiente isolado com banco/arquivos/config compatíveis, verificar integridade, referências, acesso cross-tenant, auth e workloads. Nunca sobrescrever volume saudável sem confirmação.
4. Validar saúde, fluxos críticos e contagens, reconciliação, reprocessamento idempotente, autorização e exclusão. Medir duração e perda estimada, registrar resultado.
5. Cutover controlado somente após aceite, monitorar e registrar incidente/lições. Exercitar restore antes do piloto e regularmente conforme política aprovada.

Ver [versionamento e rollback](versioning-and-rollback.md). Nenhum script, cron, destino ou infraestrutura implementado nesta atualização.
