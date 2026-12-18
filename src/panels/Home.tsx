import {Cover} from '../components/Cover'
import {Panel,PanelHeader,type NavIdProps} from '@vkontakte/vkui'
import {useRouteNavigator} from '@vkontakte/vk-mini-apps-router'
import {Notice,Photo} from '../components/Visual'
import {useAppData} from '../state/AppData'
import {supplementBySlug} from '../data/supplements'
export function Home({id}:NavIdProps){
 const nav=useRouteNavigator();const {state,today}=useAppData()
 return <Panel id={id}><PanelHeader>Главная</PanelHeader><div className="nature"><Cover/><Notice/>
 <h1>С чего начнём?</h1>
 {['БАДы','Активность','Дыхание'].map((t,i)=><button key={i} className="tile" onClick={()=>nav.push(['/supplements','/activity','/breath'][i])}><Photo n={i}/><span><b>{t}</b>{['16 разборов · Анализы и исследования','20 упражнений по группам мышц','8 практик для разных ситуаций'][i]}</span><em>›</em></button>)}
 <h2>Сегодня</h2><p>Упражнений — {state.moves?.filter(x=>x.startsWith(today)).length||0} · Дыхательных практик — {state.practices.filter(x=>x.date===today&&x.completed).length}</p>
 <div className="choices"><button onClick={()=>nav.push('/today')}>Моя привычка</button><button onClick={()=>nav.push('/sleep')}>Дневник сна</button></div>
 {!!state.recent?.length&&<><h2>Недавно открывали</h2>{state.recent.map(x=><p key={x}><button className="link" onClick={()=>nav.push('/supplements/'+x)}>{supplementBySlug(x)?.title} ›</button></p>)}</>}
 </div></Panel>
}
