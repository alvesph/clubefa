import {useEffect,useState} from 'react';
import {Button,Skeleton,StatusNotice} from '@clubefa/ui-web';
import type {LegalLocale} from '@clubefa/contracts';
import {labels} from '../legal/labels';

type Club={id:string;name:string};
async function post(path:string,body:object){
  const response=await fetch('/auth/onboarding/'+path,{method:'POST',cache:'no-store',
    headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
  if(response.status===403)location.replace('/legal?view=review');
  if(!response.ok)throw Error();
  return response.json();
}

export function ClubChoice({locale,csrf}:{locale:LegalLocale;csrf:string}){
  const [clubs,set]=useState<Club[]>();
  const [error,fail]=useState(false);
  const [busy,lock]=useState(false);
  const pt=locale==='pt-BR';
  const t=labels[locale];
  useEffect(()=>{
    let current=true;
    post('catalog',{csrf}).then(data=>{
      if(!current)return;
      if(data.complete)location.replace('/entrar');
      else set(data.clubs);
    }).catch(()=>{if(current)fail(true);});
    return ()=>{current=false;};
  },[csrf]);
  async function save(entryId:string|null){
    lock(true);
    try{
      await post('choice',{csrf,entryId});
      location.replace('/entrar');
    }catch{fail(true);lock(false);}
  }
  return <>
    <h1>{pt?'Escolha um clube':'Choose a club'}</h1>
    <p className="secondary">{pt?'Opcional. A escolha não cria vínculo com o clube.':'Optional. Your choice does not create a club membership.'}</p>
    {error?<StatusNotice kind="error">{t.error}</StatusNotice>:!clubs?<Skeleton/>:null}
    {clubs?.map(club=><Button key={club.id} disabled={busy} onClick={()=>save(club.id)}>{club.name}</Button>)}
    {clubs&&<Button variant="secondary" disabled={busy} onClick={()=>save(null)}>{pt?'Continuar sem clube':'Continue without a club'}</Button>}
    {error&&<Button onClick={()=>location.reload()}>{t.retry}</Button>}
    <form method="post" action="/auth/logout"><input type="hidden" name="csrf" value={csrf}/><Button variant="ghost" type="submit">{t.logout}</Button></form>
  </>;
}
