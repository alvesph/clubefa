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
  root.dataset.theme = valid(theme) ? theme : matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
})();
