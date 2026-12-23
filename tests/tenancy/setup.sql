-- Only on the isolated Compose gate. Seed before FORCE so the owner subsequently
-- has no applicable policy. Compare UUIDs as canonical text to deny malformed GUCs.
CREATE SCHEMA isolation_probe;
CREATE TABLE isolation_probe.row_data (
  tenant_id uuid NOT NULL,
  actor_id uuid NOT NULL,
  id integer NOT NULL,
  parent_id integer,
  value integer NOT NULL,
  PRIMARY KEY (tenant_id,actor_id,id),
  FOREIGN KEY (tenant_id,actor_id,parent_id)
    REFERENCES isolation_probe.row_data(tenant_id,actor_id,id)
);
INSERT INTO isolation_probe.row_data VALUES
  ('90000000-0000-4000-8000-000000000003','90000000-0000-4000-8000-000000000001',1,NULL,11),
  ('90000000-0000-4000-8000-000000000004','90000000-0000-4000-8000-000000000002',1,NULL,22),
  ('90000000-0000-4000-8000-000000000004','90000000-0000-4000-8000-000000000002',2,1,23);
ALTER TABLE isolation_probe.row_data ENABLE ROW LEVEL SECURITY;
ALTER TABLE isolation_probe.row_data FORCE ROW LEVEL SECURITY;
CREATE POLICY probe_read ON isolation_probe.row_data FOR SELECT TO clubefa_runtime
USING (tenant_id::text = current_setting('clubefa.tenant',true)
  AND actor_id::text = current_setting('clubefa.actor',true)
  AND current_setting('clubefa.action',true) IN ('select','update','delete'));
CREATE POLICY probe_insert ON isolation_probe.row_data FOR INSERT TO clubefa_runtime
WITH CHECK (tenant_id::text = current_setting('clubefa.tenant',true)
  AND actor_id::text = current_setting('clubefa.actor',true)
  AND current_setting('clubefa.action',true) = 'insert');
CREATE POLICY probe_update ON isolation_probe.row_data FOR UPDATE TO clubefa_runtime
USING (tenant_id::text = current_setting('clubefa.tenant',true)
  AND actor_id::text = current_setting('clubefa.actor',true)
  AND current_setting('clubefa.action',true) = 'update')
WITH CHECK (tenant_id::text = current_setting('clubefa.tenant',true)
  AND actor_id::text = current_setting('clubefa.actor',true)
  AND current_setting('clubefa.action',true) = 'update');
CREATE POLICY probe_delete ON isolation_probe.row_data FOR DELETE TO clubefa_runtime
USING (tenant_id::text = current_setting('clubefa.tenant',true)
  AND actor_id::text = current_setting('clubefa.actor',true)
  AND current_setting('clubefa.action',true) = 'delete');
GRANT USAGE ON SCHEMA isolation_probe TO clubefa_runtime;
GRANT SELECT,INSERT,UPDATE,DELETE ON isolation_probe.row_data TO clubefa_runtime;
