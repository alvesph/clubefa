// Presentation only. Never persist the OIDC URL or form data.
(() => {
  const root = document.documentElement;
  const requested = new URLSearchParams(location.search).get('cf_theme');
  const valid = value => value === 'dark' || value === 'light';
  let theme = requested;
  try {
    if (valid(requested)) sessionStorage.setItem('cf-theme', requested);
    else theme = sessionStorage.getItem('cf-theme');
  } catch { /* The system preference is a safe fallback. */ }
  root.dataset.theme = valid(theme) ? theme : window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
})();

// Reuse the provider's action URL, including its current authentication session.
document.addEventListener('DOMContentLoaded', () => {
  const select = document.querySelector('#login-select-toggle');
  const container = document.querySelector('.pf-v5-c-login__container');
  if (!container || select?.options.length !== 2) return;
  const option = Array.from(select.options).find(item => !item.selected);
  if (!option) return;
  const url = new URL(option.value, location.href);
  const locale = url.searchParams.get('kc_locale');
  if (url.origin !== location.origin || !['pt-BR', 'en-US'].includes(locale)) return;
  const footer = document.createElement('footer');
  const link = document.createElement('a');
  link.href = url.href;
  link.lang = link.hreflang = locale;
  link.textContent = locale === 'en-US' ? 'English' : 'Português';
  footer.className = 'cf-language';
  footer.append(link);
  container.append(footer);
  select.closest('.pf-v5-c-form-control')?.remove();
});
