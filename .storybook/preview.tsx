import type {Preview} from '@storybook/react-vite';
import '@fontsource/inter/latin-400.css';
import '@fontsource/inter/latin-500.css';
import '@fontsource/inter/latin-600.css';
import '@fontsource/inter/latin-700.css';
import '@clubefa/tokens/theme.css';
import '@clubefa/ui-web/styles.css';
import './preview.css';
const preview:Preview={
 parameters:{layout:'fullscreen'},
 globalTypes:{theme:{description:'Tema',toolbar:{title:'Tema',items:[{value:'light',title:'Light Paper'},{value:'dark',title:'Dark Dracula Vintage'}],dynamicTitle:true}}},
 initialGlobals:{theme:'light'},
 decorators:[(Story,ctx)=><div data-theme={ctx.globals.theme} style={{fontFamily:'Inter, system-ui, sans-serif',background:'var(--background)',color:'var(--text)',padding:'var(--space-xl)',minHeight:'100vh',fontSize:'var(--font-body)',lineHeight:'var(--line-body)'}}><Story/></div>]
};
export default preview;
