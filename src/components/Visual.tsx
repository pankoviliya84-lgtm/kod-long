import {type ReactNode} from 'react';
import {useAppData} from '../state/AppData';
export function Photo({n,file='sun',children}:{n:number;file?:string;children?:ReactNode}){
 const pos=[0.57,50,99.43],tall=file.startsWith("fit"), y=tall?[0.38,33.46,66.54,99.62]:pos;
 return <div className="photo" style={{backgroundSize:tall?'307% 409.333%':undefined,backgroundImage:'url(./'+file+'.png)',backgroundPosition:pos[n%3]+'% '+y[Math.floor(n/3)]+'%'}}>{children}</div>
}
export function Favorite({name}:{name:string}){
 const {state,update}=useAppData();const saved=state.saved||[];const yes=saved.includes(name);
 return <button className="link" aria-pressed={yes} onClick={()=>update(s=>({...s,saved:yes?saved.filter(x=>x!==name):[name,...saved]}))}>{yes?'★ В избранном':'☆ В избранное'}</button>
}
export function Notice({food=false}:{food?:boolean}){
 const {saveError,storageNotice}=useAppData()
 return <><aside className="warn">Информация предоставлена для ознакомления и не заменяет консультацию специалиста. {food?'БАДы не являются лекарствами. До приёма обязательно обсудите с врачом показания и необходимость анализов.':'Перед занятиями и приёмом БАДов проконсультируйтесь со специалистом.'}</aside>{(saveError||storageNotice?.startsWith('Связь'))&&<p role="alert" className="warn">{saveError||storageNotice}</p>}</>
}
