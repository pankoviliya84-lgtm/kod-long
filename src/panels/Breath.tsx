import {useEffect,useState,useRef} from 'react'
import {Panel,PanelHeader,type NavIdProps} from '@vkontakte/vkui'
import {Notice,Photo,Favorite} from '../components/Visual'
import {useAppData} from '../state/AppData'
import {usePracticeTimer} from '../lib/usePracticeTimer'
import {PRACTICES,practiceById} from '../data/practices'
import {addPracticeRun} from '../lib/store'
export function Breath({id,active}:NavIdProps & {active:boolean}){
 const {state,update}=useAppData()
 const [mode,set]=useState(3),duration=state.duration||PRACTICES[mode].minutes
 return <Panel id={id}><PanelHeader>Дыхание</PanelHeader><div className="nature"><Notice/>
 <small>Выберите практику · 8 вариантов</small><select aria-label="Практика" value={mode} onChange={e=>{const m=+e.target.value;set(m);update(s=>({...s,duration:PRACTICES[m].minutes}))}}>{[3,4,5,6,7,0,1,2].map(i=>PRACTICES[i]).map(x=><option key={x.id} value={PRACTICES.indexOf(x)}>{state.saved?.includes(x.id)?'★ ':''}{x.title}</option>)}</select>
 {active&&<Session key={mode+'-'+duration} mode={mode} minutes={duration}/>}
 <div className="choices">{[1,2,3,5].map(x=><button key={x} className={duration===x?'on':''} onClick={()=>update(s=>({...s,duration:x}))}>{x} мин</button>)}</div>
 <Favorite name={PRACTICES[mode].id}/>
 <details><summary>Как это работает</summary><p>Внешний ритм помогает удерживать внимание на дыхании. В обзоре исследований участники сообщали о снижении стресса. Практики различались, и это не доказывает преимущество конкретного ритма.</p><a href="https://pubmed.ncbi.nlm.nih.gov/36624160/" target="_blank" rel="noreferrer">Метаанализ Fincham и соавт. ↗</a><p><a href="https://www.nhs.uk/mental-health/self-help/guides-tools-and-activities/breathing-exercises-for-stress/" target="_blank" rel="noreferrer">Инструкция NHS ↗</a></p></details>
 <details><summary>История практик</summary>{state.practices.length?state.practices.map((x,i)=><p key={i}>{x.date} · {practiceById(x.practiceId)?.title} · {x.seconds} с {x.completed?'✓':'(прервано)'}</p>):<p>Пока нет записей</p>}</details>
 </div></Panel>
}
function Session({mode,minutes}:{mode:number;minutes:number}){
 const {state,update,today}=useAppData(),item=PRACTICES[mode]
 const audio=useRef<AudioContext|null>(null)
 const t=usePracticeTimer(minutes*60,seconds=>update(s=>addPracticeRun(s,{date:today,practiceId:item.id,seconds,completed:true})))
 const [inhale,exhale]=item.rhythm||[3,3]
 const guided=!!item.rhythm
 const left=t.remainingSeconds,running=t.status==='running',paused=t.status==='paused',cycle=(minutes*60-left)%(inhale+exhale)
 const phase=guided?(cycle<inhale?'Вдох':'Выдох'):mode===1?'Свой ритм':'Тишина'
 const sound=state.sound&&guided
 useEffect(()=>()=>{void audio.current?.close()},[])
 useEffect(()=>{
  if(!sound||!running||!audio.current)return
  const ctx=audio.current,o=ctx.createOscillator(),g=ctx.createGain(),now=ctx.currentTime;o.frequency.value=phase==='Вдох'?440:330
  g.gain.setValueAtTime(0,now);g.gain.linearRampToValueAtTime(.08,now+.06);g.gain.exponentialRampToValueAtTime(.0001,now+.7);o.connect(g).connect(ctx.destination);o.start();o.stop(now+.75)
 },[phase,running,sound])
 function unlock(){if(window.AudioContext){audio.current??=new AudioContext();void audio.current.resume()}}
 return <><p className="hint">{item.description}</p>
 {guided&&<div className="mini">Вдох {inhale} с · Выдох {exhale} с · Без задержек</div>}
 <div className="orb" style={{transitionDuration:running?(cycle<inhale?inhale:exhale)+'s':'0s',transform:running&&guided&&state.animation&&cycle<inhale?'scale(1.09)':'scale(1)'}}><Photo n={2}><strong style={{background:mode===3?'#1d224ba1':mode===4?'#0436327a':undefined}}>{running?phase:paused?'Пауза':t.status==='finished'?'Готово':item.title}<br/>{String(Math.floor(left/60)).padStart(2,'0')}:{String(left%60).padStart(2,'0')}</strong></Photo></div>
 <button className="action" onClick={()=>{if(sound)unlock();if(running)t.pause();else if(paused)t.resume();else t.start()}}>{running?'Пауза':paused?'Продолжить':'Начать'}</button>
 <div className="hint">Дышите без усилия. При дискомфорте остановитесь и вернитесь к обычному дыханию.</div>
 {(running||paused)&&<button className="link" onClick={t.stop}>Остановить</button>}
 {guided&&<div className="line"><label><input type="checkbox" checked={!!state.sound} onChange={e=>{if(e.target.checked)unlock();update(s=>({...s,sound:!s.sound}))}}/> Звук фаз</label><label><input type="checkbox" checked={state.animation} onChange={()=>update(s=>({...s,animation:!s.animation}))}/> Анимация</label></div>}
 </>
}
