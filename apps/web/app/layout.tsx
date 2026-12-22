import type { Metadata } from 'next';
import '@fontsource/inter/latin-400.css';
import '@fontsource/inter/latin-500.css';
import '@fontsource/inter/latin-600.css';
import '@fontsource/inter/latin-700.css';
import '@clubefa/tokens/theme.css';
import '@clubefa/ui-web/styles.css';
import './globals.css';
export const metadata: Metadata = {title:'ClubeFã — Web Foundation',description:'Ambiente de validação da fundação web.'};
export default function RootLayout({children}:{children:React.ReactNode}) {
  return <html lang="pt-BR"><body>{children}</body></html>;
}
