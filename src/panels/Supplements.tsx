import {useMemo,useState,type FC} from 'react'
import {Panel,PanelHeader,type NavIdProps} from '@vkontakte/vkui'
import {useRouteNavigator} from '@vkontakte/vk-mini-apps-router'
import {Notice,Photo} from '../components/Visual'
import {useAppData} from '../state/AppData'
import {SUPPLEMENTS,SUPPLEMENT_TAGS,type SupplementTag} from '../data/supplements'
import {research} from '../data/research'
type Filter = SupplementTag | 'all' | 'favorites';

export const Supplements: FC<NavIdProps> = ({ id }) => {
  const { state } = useAppData();
  const routeNavigator = useRouteNavigator();
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<Filter>('all');

  const items = useMemo(() => {
    const q = query.trim().toLowerCase().replace(/^витамин +/,'').replace(/^в(?=\d)/,'b').replace(/^д$/,'vitamin-d').replace(/^с$/,'vitamin-c').replace(/^а$/,'vitamin-a');
    return SUPPLEMENTS.filter((card) => {
      if (filter === 'favorites' && !state.favorites.includes(card.slug)) {
        return false;
      }
      if (filter !== 'all' && filter !== 'favorites' && !card.tags.includes(filter)) {
        return false;
      }
      if (!q) {
        return true;
      }
      return (
        card.title.toLowerCase().includes(q) ||
        card.foodSources.toLowerCase().includes(q) || card.summary.toLowerCase().includes(q) ||
        card.slug.includes(q) || research[card.slug].slice(1,6).join(" ").toLowerCase().includes(q)
      );
    });
  }, [query, filter, state.favorites]);

  const filters: Array<{ value: Filter; label: string }> = [
    { value: 'all', label: 'Все' },
    ...SUPPLEMENT_TAGS.map((tag) => ({ value: tag as Filter, label: tag })),
    { value: 'favorites', label: 'Избранное' },
  ];


 return <Panel id={id}><PanelHeader>БАДы</PanelHeader><div className="nature"><Notice food/>
 <input type="search" value={query} onChange={e=>setQuery(e.target.value)} aria-label="Поиск по карточкам БАДов" placeholder="Например, ферритин или магний"/>
 <div className="choices">{filters.map(f=><button key={f.value} className={filter===f.value?'on':''} onClick={()=>setFilter(f.value)}>{f.label}</button>)}</div>
 <details><summary>Какие анализы обсуждают с врачом</summary><p>Калий и кальций могут входить в биохимическое обследование. Для оценки запасов железа часто используют ферритин, для оценки B12 и фолатов нужны отдельные исследования. Набор зависит от симптомов, лекарств и питания.</p><p>Анализ на витамин D не нужен каждому здоровому человеку. Йод в разовой порции мочи не позволяет надёжно оценить индивидуальную потребность.</p><a href="https://medlineplus.gov/lab-tests/comprehensive-metabolic-panel-cmp/" target="_blank" rel="noreferrer">Биохимическая панель · MedlinePlus ↗</a></details>
 <details><summary>Как подготовиться к консультации</summary>
 {['Сон и восстановление','Энергия и утомляемость','Суставы','Сердце','Концентрация','После 40 лет','После 50 лет'].map((topic,i)=><details key={topic}><summary>{topic}</summary><p>{['Запишите время сна, пробуждения и ночные судороги за неделю. Обсудите их причины до покупки магния.','Отметьте, когда началась усталость и как менялся рацион. Есть ли основания проверить гемоглобин, ферритин или B12?','Отметьте, какие движения вызывают боль. Спросите, где её источник и какая нагрузка допустима. Данные о переломах не доказывают пользу добавок для суставов.','Возьмите результаты липидограммы, если они есть. Уточните цель лечения и совместимость добавок с назначенными средствами.','Отметьте качество сна и изменения в лекарствах. Уточните, есть ли факторы риска нехватки B12.','Составьте список добавок с этикетками. Уточните, нет ли повторяющихся компонентов. Возраст сам по себе не определяет набор добавок.','Обсудите риск падений и переломов, питание и лекарства. Спросите о показаниях к обследованию костей.'][i]}</p><button className="link" onClick={()=>routeNavigator.push('/supplements/'+['magnesium','iron','vitamin-d','omega-3','b12','multivitamins','vitamin-d'][i])}>Открыть связанный разбор ›</button></details>)}</details>
 <h2>Карточки веществ</h2>{!items.length&&<p>Ничего не найдено. Измените запрос или фильтр.</p>}
 {items.map(c=><button key={c.slug} className="tile" onClick={()=>routeNavigator.push('/supplements/'+c.slug)}><Photo n={research[c.slug][0]%9} file={research[c.slug][0]>=9?"more":"food"}/><span><b>{state.favorites.includes(c.slug)?'★ ':''}{c.title.split(':')[0]}</b>{research[c.slug][1]}</span><em>›</em></button>)}
 </div></Panel>
}
