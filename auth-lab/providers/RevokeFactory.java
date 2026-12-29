package clubefa;

import org.keycloak.Config;
import org.keycloak.events.*;
import org.keycloak.events.admin.*;
import org.keycloak.models.*;

public final class RevokeFactory implements EventListenerProviderFactory {
    public String getId() { return "clubefa-revoke"; }
    public void init(Config.Scope config) {}
    public void postInit(KeycloakSessionFactory factory) {}
    public void close() {}

    public EventListenerProvider create(KeycloakSession kc) {
        return new EventListenerProvider() {
            public void close() {}

            // Enlist session removal in the originating Keycloak transaction.
            // Never send an external notification before commit.
            private void revoke(String realmId, String userId) {
                try {
                    RealmModel realm = kc.realms().getRealm(realmId);
                    if (realm == null || !"clubefa".equals(realm.getName())) return;
                    UserModel user = kc.users().getUserById(realm, userId);
                    if (user == null) throw new IllegalStateException();
                    kc.sessions().removeUserSessions(realm, user);
                } catch (RuntimeException failure) {
                    kc.getTransactionManager().setRollbackOnly();
                    throw new IllegalStateException("Credential revocation failed");
                }
            }

            public void onEvent(Event event) {
                if (event.getError() != null) return;
                switch (event.getType()) {
                    case UPDATE_PASSWORD, UPDATE_TOTP, REMOVE_TOTP, UPDATE_CREDENTIAL,
                         REMOVE_CREDENTIAL, RESET_PASSWORD -> revoke(event.getRealmId(), event.getUserId());
                    default -> {}
                }
            }

            public void onEvent(AdminEvent event, boolean includeRepresentation) {
                if (event.getError() != null) return;
                String path = event.getResourcePath();
                if (path == null) return;
                String[] parts = path.split("/");
                if (parts.length < 2 || !"users".equals(parts[0]) || "profile".equals(parts[1])) return;
                if ((parts.length == 2 && event.getOperationType() == OperationType.UPDATE)
                        || (parts.length > 2 && ("reset-password".equals(parts[2])
                        || "credentials".equals(parts[2])))) revoke(event.getRealmId(), parts[1]);
            }
        };
    }
}
