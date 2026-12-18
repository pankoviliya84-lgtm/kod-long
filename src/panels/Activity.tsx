import {additional,groups,zones,motion} from '../data/training'
import {usePracticeTimer} from '../lib/usePracticeTimer'
import {useEffect,useState} from 'react'
import {Panel,PanelHeader,type NavIdProps} from '@vkontakte/vkui'
import {Notice,Photo,Favorite} from '../components/Visual'
import {useAppData} from '../state/AppData'
const strength='https://www.nhs.uk/live-well/exercise/strength-exercises/'
const exercises=[
 {name:'Приседание на стул',area:'Передняя часть бедра и ягодицы',goal:'Тренирует вставание со стула без помощи рук.',steps:['Встаньте перед устойчивым стулом без колёс. Стопы на ширине таза.','Отведите таз назад. Плавно опуститесь, не отрывая стоп от пола.','Сидя слегка наклонитесь вперёд и медленно встаньте.'],tips:'Не падайте на сиденье. Колени направляйте в сторону носков. Если трудно удержать равновесие, нужна помощь.',link:strength},
 {name:'Наклон в сторону',area:'Боковые мышцы корпуса',goal:'Мягкая разминка корпуса после сидения.',steps:['Встаньте прямо. Расслабьте плечи.','Поднимите одну руку, если это удобно. Второй скользите вдоль бедра.','Наклонитесь вбок до лёгкого натяжения. Выпрямитесь и смените сторону.'],tips:'Не разворачивайте плечи и не пружиньте. При дискомфорте в плече оставьте обе руки внизу.',link:'https://www.nhs.uk/live-well/exercise/flexibility-exercises/'},
 {name:'Разгибание колена',area:'Передняя часть бедра',goal:'Укрепляет мышцы, разгибающие колено.',steps:['Сядьте прямо на устойчивый стул. Стопы на полу.','Удерживая бедро на сиденье, медленно поднимите голень.','Выпрямите ногу в комфортных пределах. Опустите и повторите другой ногой.'],tips:'Не делайте рывков, не отклоняйте корпус назад. После операции на колене согласуйте нагрузку со специалистом.',link:'https://www.nth.nhs.uk/resources/chair-exercises/'},
 {name:'Подъём на носки',area:'Икроножные мышцы',goal:'Тренирует отталкивание стопой при ходьбе.',steps:['Встаньте у устойчивой опоры, держитесь обеими руками.','Медленно приподнимите обе пятки.','Остановитесь на удобной высоте и плавно опустите пятки.'],tips:'Не переносите вес на кончики пальцев. При неустойчивости не выполняйте в одиночку.',link:strength},...additional
]
const muscles=[
['M151 163 Q158 154 162 169 L158 204 Q153 206 146 192 L141 178Z M165 137 Q178 142 175 163 Q171 175 161 173 Q156 156 165 137','M144 221 Q158 198 193 186 Q205 185 206 196 Q173 202 154 224Z M204 165 Q237 160 231 193 Q224 207 211 205 Q216 185 204 165','M150 218 Q158 204 211 202 Q222 207 208 220 Q171 229 150 218Z M229 190 Q249 187 250 219 Q242 229 216 224Z'],
['M153 109L165 119L161 154L149 145Z','M153 111L167 119L159 159L146 147Z','M158 101L172 116L153 151L143 142Z'],
['M139 178Q159 165 169 183L162 204Q145 210 139 178','M138 179Q157 165 169 184L159 205Q142 210 138 179','M139 179Q150 165 169 180L168 193Q152 187 141 201Z'],
['M213 237Q238 247 218 290Q208 285 213 237','M204 230Q225 241 213 284Q202 277 204 230','M210 224Q229 238 213 282Q205 263 210 224']]
const arrows=[['M215 121Q245 138 245 190','M252 142Q277 171 267 211','M272 217Q292 154 265 128'],['M212 30Q252 31 267 66','M220 25Q257 36 271 75','M243 123Q264 96 255 74'],['M110 300L110 250','M110 276L110 223','M109 218L109 279'],['M254 320L254 276','M254 308L254 261','M252 263L252 320']]
export function Activity({id,active}:NavIdProps & {active:boolean}){
 const {state,update,today}=useAppData()
 const [index,choose]=useState(0),[step,next]=useState(0),[show,toggle]=useState(true),[auto,play]=useState(false)
 const [group,filter]=useState('Все')
 const timer=usePracticeTimer(30)
 const ex=exercises[index],mark=today+':'+index,done=state.moves?.includes(mark),saved=state.saved||[]
 const visible=(g:string)=>exercises.map((_,i)=>i).filter(i=>g==='Все'||groups[i]===g||(g==='★'&&saved.includes('move'+i)))
 const select=(i:number)=>{timer.stop();choose(i);next(0);play(false)}
 useEffect(()=>{if(!active||!auto)return;const t=setInterval(()=>next(x=>(x+1)%3),2500);return()=>clearInterval(t)},[auto,active])
 return <Panel id={id}><PanelHeader>Активность</PanelHeader><div className="nature"><Notice/>
 <div className="filter">{['Все',...new Set(groups),'★'].map(g=><button key={g} aria-label={g==='★'?'Избранное':g} aria-pressed={group===g} onClick={()=>{const ids=visible(g);if(ids.length){filter(g);select(ids[0])}}} disabled={!visible(g).length}>{g} {visible(g).length}</button>)}</div>
 <select aria-label="Упражнение" value={index} onChange={e=>select(+e.target.value)}>{Array.from(new Set([...visible(group),index])).map(i=><option key={i} value={i}>{saved.includes('move'+i)?'★ ':''}{exercises[i].name}</option>)}</select>
 <div className="line"><small>Шаг {step+1} из 3</small><button className="link" onClick={()=>toggle(!show)}>{show?'Скрыть':'Показать'} подсказки</button></div>
 <div className="frame exercise"><Photo n={index>=4?index%4*3+step:index===0?6+step:(index-1)*3+step} file={index>=4?'fit'+(Math.floor(index/4)-1):index===0?'sun':'move'}>{show&&<svg viewBox="0 0 352 352"><defs><marker id="tip" markerWidth="5" markerHeight="5" refX="3" refY="2.5" orient="auto"><path fill="white" d="M0 0L4 2.5 0 5Z"/></marker></defs><g fill="#ff522c" fillOpacity=".72" stroke="#ffce91" strokeWidth="1.2">{index<4?<path d={muscles[index][step]}/>:zones[index-4][step].map(([x,y,a,b,r=0],i)=><ellipse key={i} cx={x} cy={y} rx={a} ry={b} transform={'rotate('+r+' '+x+' '+y+')'}/>)}</g><path d={(index<4?arrows[index]:motion[index-4])[step]} fill="none" stroke="white" strokeWidth="5" strokeLinecap="round" markerEnd="url(#tip)" style={{filter:'drop-shadow(0 1px 3px #573215)'}}/></svg>}</Photo></div>
 <div className="choices">{[0,1,2].map(j=><button key={j} className={j===step?'on':''} onClick={()=>{play(false);next(j)}}>Шаг {j+1}</button>)}<button onClick={()=>play(!auto)}>{auto?'Пауза':'▶ Показ'}</button></div>
 <p>{ex.steps[step]}</p><small>● {ex.area}</small><p>{ex.goal}</p>
 <details><summary>Техника и ограничения</summary><p>{ex.tips} При боли или головокружении остановитесь. Подсветка схематична. Темп показа не задаёт темп упражнения.</p><a target="_blank" rel="noreferrer" href={ex.link}>Материалы NHS по теме ↗</a></details>
 <div className="choices"><button onClick={timer.status==='running'?timer.pause:timer.status==='paused'?timer.resume:timer.start}>{timer.status==='running'?'Пауза':timer.status==='paused'?'Продолжить':'Таймер'} · {timer.remainingSeconds} с</button><button onClick={timer.stop}>Сбросить</button></div>
 <button className="action" onClick={()=>update(s=>({...s,moves:done?s.moves?.filter(x=>x!==mark):[mark,...(s.moves||[])].slice(0,30)}))}>{done?'✓ Выполнено сегодня · отменить':'Отметить выполнение'}</button>
 <div className="line"><Favorite name={'move'+index}/></div>
 <details><summary>Дневник активности</summary>{state.moves?.length?state.moves.map(m=><p key={m}>{m.slice(0,10)} · {exercises[+m.slice(-1)].name}</p>):<p>Пока нет отметок</p>}</details>
 </div></Panel>
}
