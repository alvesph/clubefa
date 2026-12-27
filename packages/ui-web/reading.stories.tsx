import type {Meta, StoryObj} from '@storybook/react-vite';
import {DocumentReader,Surface,Button,StatusNotice} from './index';
const meta={title:'Legal/Reading',component:DocumentReader,args:{
  title:'Termos de Uso',metadata:'Versão 2 · pt-BR · 27/12/2026',language:'pt-BR',
  content:'Simulação com conta fictícia. Não envie dados reais.\n\n'.repeat(10),
},decorators:[Story=><div style={{maxWidth:'32rem'}}><Surface><Story/></Surface></div>]} satisfies Meta<typeof DocumentReader>;
export default meta;
type Story=StoryObj<typeof meta>;
export const Pending:Story={render:a=><><DocumentReader {...a}/><Button disabled>Aceitar os termos</Button></>};
export const Confirmed:Story={args:{confirmed:'Termos aceitos'}};
export const Acknowledged:Story={args:{title:'Aviso de Privacidade',confirmed:'Ciência registrada'}};
export const Changed:Story={render:a=><><StatusNotice kind="error">A versão mudou. Revise o texto.</StatusNotice><DocumentReader {...a}/></>};
