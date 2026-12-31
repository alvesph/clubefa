package clubefa;

import java.text.Normalizer;
import org.keycloak.Config;
import org.keycloak.models.*;
import org.keycloak.policy.*;

public final class FanPolicy implements PasswordPolicyProviderFactory {
    public String getId() { return "clubefaIdentity"; }
    public String getDisplayName() { return "ClubeFã"; }
    public String getDefaultConfigValue() { return null; }
    public String getConfigType() { return null; }
    public boolean isMultiplSupported() { return false; }
    public void init(Config.Scope scope) {}
    public void postInit(KeycloakSessionFactory factory) {}
    public void close() {}

    private static String compare(String value) {
        return Normalizer.normalize(value, Normalizer.Form.NFC);
    }

    static PolicyError validateIdentity(String password, String username, String email, String first, String last) {
        if (password == null || username == null || username.isBlank() || email == null || email.isBlank()
                || first == null || first.isBlank()) return new PolicyError("cfPasswordIdentity");
        int count = password.codePointCount(0, password.length());
        if (count < 15 || count > 128 || password.codePoints().anyMatch(c -> c >= 0xd800 && c <= 0xdfff))
            return new PolicyError("cfPasswordLength");
        String candidate = compare(password);
        for (String item : new String[]{username, email, first, last, last == null ? first : first + " " + last}) {
            if (item != null && candidate.equalsIgnoreCase(compare(item))) return new PolicyError("cfPasswordIdentity");
        }
        return null;
    }

    public PasswordPolicyProvider create(KeycloakSession session) {
        return new PasswordPolicyProvider() {
            public PolicyError validate(RealmModel realm, UserModel user, String password) {
                if (user == null) return new PolicyError("cfPasswordIdentity");
                return validateIdentity(password,user.getUsername(),user.getEmail(),user.getFirstName(),user.getLastName());
            }
            public PolicyError validate(String username, String password) {
                // RegistrationPassword validates the form before UserModel creation.
                var request = session.getContext().getHttpRequest();
                if (request == null) return new PolicyError("cfPasswordIdentity");
                var form = request.getDecodedFormParameters();
                for (String key : new String[]{"firstName","lastName","email","username"}) {
                    if (form.containsKey(key) && form.get(key).size() != 1) return new PolicyError("cfPasswordIdentity");
                }
                return validateIdentity(password,username,form.getFirst("email"),form.getFirst("firstName"),form.getFirst("lastName"));
            }
            public Object parseConfig(String value) { return true; }
            public void close() {}
        };
    }
}
