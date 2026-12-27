import type {Meta,StoryObj} from '@storybook/react-vite';
import {ThemeToggle,useTheme,Button,Surface,StatusNotice,TextField,Skeleton,EmptyState} from './index';
const meta={title:'Foundation/Primitives',component:Button,args:{children:'Confirmar'}} satisfies Meta<typeof Button>;
export default meta;
type Story=StoryObj<typeof meta>;
export const Primary:Story={};
export const Secondary:Story={args:{variant:'secondary'}};
export const Ghost:Story={args:{variant:'ghost'}};
export const Destructive:Story={args:{variant:'destructive',children:'Remover'}};
export const Loading:Story={args:{loading:true}};
export const Disabled:Story={args:{disabled:true}};
export const States:Story={render:()=> <Surface><StatusNotice kind="success">Operação concluída</StatusNotice><StatusNotice kind="error">Conexão indisponível</StatusNotice><TextField label="Nome" error="Informe o nome"/><Skeleton/><EmptyState title="Sem registros" description="Nenhum conteúdo publicado."/></Surface>};
function ThemeExample(){
  const {theme,toggle}=useTheme();
  return <div data-theme={theme} className="cf-theme-root" style={{padding:'var(--space-lg)',background:'var(--background)'}}>
    <ThemeToggle theme={theme} toggle={toggle}/>
  </div>;
}
export const ThemePreference:Story={render:()=> <ThemeExample/>};
