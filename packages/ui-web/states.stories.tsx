import type { Meta, StoryObj } from '@storybook/react-vite';
import { useRef, useState } from 'react';
import { Button, EmptyState, Skeleton, StatusNotice, Surface, TextField } from './index';

const meta = { title: 'Foundation/Estados' } satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

export const Loading: Story = {
  render: () => <Surface>
    <span role="status" className="cf-visually-hidden">Carregando registros</span>
    <Skeleton/><Skeleton/>
  </Surface>
};

export const Offline: Story = {
  render: () => <StatusNotice>Sem conexão. Não foi possível atualizar os dados.</StatusNotice>
};

export const Stale: Story = {
  render: () => <StatusNotice>Sem conexão. Última atualização às 10h (exemplo).</StatusNotice>
};

export const Partial: Story = {
  render: () => <Surface>
    <p>Clube fictício A</p>
    <StatusNotice kind="error">Não foi possível carregar a descrição.</StatusNotice>
  </Surface>
};

export const LongContent: Story = {
  render: () => <Surface>
    <p>Clube fictício B com um nome de exibição longo para testar a quebra de linha</p>
    <p>{'Exemplo'.repeat(16)}</p>
  </Surface>
};

export const FirstUse: Story = {
  render: () => <EmptyState title="Nenhum registro" description="Ainda não há conteúdo publicado."/>
};
export const NoResults: Story = {
  render: () => <EmptyState title="Nenhum resultado" description="Experimente outro termo de busca."/>
};
export const NoMatches: Story = {
  render: () => <EmptyState title="Nenhum registro corresponde aos filtros" description="Experimente remover um filtro."/>
};
export const MissingMedia: Story = {
  render: () => <EmptyState title="Imagem indisponível" description="Clube fictício A"/>
};
export const NoAccess: Story = {
  render: () => <StatusNotice>Acesso indisponível.</StatusNotice>
};
export const ModuleDisabled: Story = {
  render: () => <StatusNotice>Esta área está desativada.</StatusNotice>
};
export const SessionExpired: Story = {
  render: () => <StatusNotice>Sua sessão expirou. Entre novamente para continuar.</StatusNotice>
};
export const VerificationPending: Story = {
  render: () => <StatusNotice>Solicitação em análise.</StatusNotice>
};
export const NotificationsDenied: Story = {
  render: () => <StatusNotice>Você não permitiu o envio de notificações.</StatusNotice>
};

function ExampleForm() {
  const [error,setError] = useState('');
  const [success,setSuccess] = useState(false);
  const form = useRef<HTMLFormElement>(null);
  return <Surface>
    <form ref={form} noValidate onSubmit={event=>{
      event.preventDefault();
      const value = new FormData(event.currentTarget).get('displayName');
      const valid = typeof value === 'string' && value.trim().length > 0;
      setError(valid ? '' : 'Informe o nome.');
      setSuccess(valid);
      if (!valid) form.current?.querySelector('input')?.focus();
    }}>
      <TextField name="displayName" label="Nome (obrigatório)" placeholder="Exemplo"
        required error={error} onChange={()=>{setSuccess(false);setError('');}}/>
      <Button type="submit">Validar</Button>
      {success && <StatusNotice kind="success">Nome preenchido.</StatusNotice>}
    </form>
  </Surface>;
}
export const Form: Story = {render: () => <ExampleForm/>};

function ExampleConfirmation() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [discarded,setDiscarded] = useState(false);
  return <Surface>
    <Button variant="destructive" onClick={()=>dialog.current?.showModal()}>Descartar exemplo</Button>
    <dialog ref={dialog} aria-labelledby="confirmation-title"
      style={{background:'var(--surface)',color:'var(--text)',borderColor:'var(--control-border)'}}>
      <p id="confirmation-title">Descartar as alterações deste exemplo?</p>
      <Button variant="secondary" onClick={()=>dialog.current?.close()}>Cancelar</Button>
      <Button variant="destructive" onClick={()=>{dialog.current?.close();setDiscarded(true);}}>Descartar</Button>
    </dialog>
    {discarded && <StatusNotice kind="success">Alterações descartadas.</StatusNotice>}
  </Surface>;
}
export const Confirmation: Story = {render: () => <ExampleConfirmation/>};
