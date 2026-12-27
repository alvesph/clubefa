'use client';
import {useState} from 'react';
import {ThemeToggle,useTheme,Button, Surface, StatusNotice, Skeleton, EmptyState, TextField} from '@clubefa/ui-web';
export function FoundationView({apiStatus}:{apiStatus:'ok'|'unavailable'}) {
  const {theme,toggle}=useTheme();
  const [loading,setLoading]=useState(false);
  return <div className="cf-theme-root" data-theme={theme} style={{minHeight:'100vh',background:'var(--background)',color:'var(--text)'}}>
    <main>
      <header><strong>ClubeFã</strong><ThemeToggle theme={theme} toggle={toggle}/></header>
      <h1>Web Foundation</h1><p className="secondary">Ambiente de validação dos componentes e da infraestrutura.</p>
      <div className="foundation-grid">
        <Surface><h2>Conexão com a API</h2><StatusNotice kind={apiStatus==='ok'?'success':'error'}>{apiStatus==='ok'?'API e banco disponíveis':'API ou banco indisponível'}</StatusNotice></Surface>
        <Surface><h2>Botões</h2><div className="actions"><Button onClick={()=>setLoading(true)} loading={loading}>Confirmar</Button><Button variant="secondary" onClick={()=>setLoading(false)}>Cancelar</Button></div>
        <span className="cf-visually-hidden" role="status">{loading?'Aguarde a confirmação.':''}</span>
        </Surface>
        <Surface><h2>Formulário</h2><TextField label="Nome de exibição" placeholder="Exemplo" /></Surface>
        <Surface><h2>Carregamento e ausência</h2><Skeleton/><EmptyState title="Nenhum item disponível" description="Os dados aparecerão aqui quando estiverem disponíveis."/></Surface>
      </div>
    </main>
  </div>;
}
