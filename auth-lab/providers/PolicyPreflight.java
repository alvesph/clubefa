package clubefa;

import java.util.ServiceLoader;
import org.keycloak.policy.PasswordPolicyProviderFactory;

// Executed before starting the synthetic IdP. No server, database or credentials required.
public final class PolicyPreflight {
    public static void main(String[] args) {
        var providers = ServiceLoader.load(PasswordPolicyProviderFactory.class).stream()
            .filter(p -> p.type() == FanPolicy.class).toList();
        if (providers.size() != 1 || !"clubefaIdentity".equals(providers.get(0).get().getId()))
            throw new IllegalStateException("Missing password policy SPI");
        String name = "Torcedor Sintético";
        for (int length : new int[]{14, 15, 128, 129}) {
            for (String unit : new String[]{"x", "😀"}) {
                var error = FanPolicy.validateIdentity(unit.repeat(length), "fan", "fan@example.invalid", name, null);
                if ((error == null) != (length >= 15 && length <= 128))
                    throw new IllegalStateException("Invalid password policy bounds");
            }
        }
        if (FanPolicy.validateIdentity(java.text.Normalizer.normalize(name, java.text.Normalizer.Form.NFD),
                "fan", "fan@example.invalid", name, null) == null)
            throw new IllegalStateException("Invalid identity comparison");
    }
}
