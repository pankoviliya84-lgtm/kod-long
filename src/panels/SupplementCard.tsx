import {useEffect,type FC} from 'react'
import {Panel,PanelHeader,PanelHeaderButton,Placeholder,Button,type NavIdProps} from '@vkontakte/vkui'
import {Icon28ChevronBack} from '@vkontakte/icons'
import {Notice,Photo} from '../components/Visual'
import {research} from '../data/research'
import {
  useParams,
  useRouteNavigator,
  useFirstPageCheck,
} from '@vkontakte/vk-mini-apps-router';

import { useAppData } from '../state/AppData';
import { supplementBySlug } from '../data/supplements';
import { toggleFavorite } from '../lib/store';
import { formatRuWithYear } from '../lib/dates';

import { analytics } from '../lib/analytics';

export const SupplementCard: FC<NavIdProps> = ({ id }) => {
  const params = useParams<'slug'>();
  const slug = params?.slug ?? '';
  const card = supplementBySlug(slug);
  const { state, update } = useAppData();
  const routeNavigator = useRouteNavigator();
  const isFirstPage = useFirstPageCheck();

  useEffect(() => {
    if (card) {
      analytics.track('card_open', { slug: card.slug });
      update(s=>s.recent?.[0]===card.slug?s:({...s,recent:[card.slug,...(s.recent||[]).filter(x=>x!==card.slug)].slice(0,7)}))
    }
  }, [card,update]);

  if (!card) {
    return (
      <Panel id={id}>
        <PanelHeader>Карточка</PanelHeader>
        <Placeholder
          title="Карточка не найдена"
          stretched
          action={
            <Button size="l" mode="secondary" onClick={() => routeNavigator.push('/supplements')}>
              Ко всем карточкам
            </Button>
          }
        />
      </Panel>
    );
  }

  const [img,,analysis,risk,forms,study,url]=research[card.slug];
  const favorite = state.favorites.includes(card.slug);

  return (
    <Panel id={id}>
      <PanelHeader
        before={
          <PanelHeaderButton
            aria-label="Назад"
            onClick={() => (isFirstPage ? routeNavigator.push('/supplements') : routeNavigator.back())}
          >
            <Icon28ChevronBack />
          </PanelHeaderButton>
        }
      >
        Карточка вещества
      </PanelHeader>


 <div className="nature"><Notice food/><h1>{card.title}</h1>
 <div className="frame"><Photo n={img%9} file={img>=9?"more":"food"}/></div><p>{card.summary}</p>
 <button className="action" aria-pressed={favorite} onClick={()=>update(s=>toggleFavorite(s,card.slug))}>{favorite?'★ В избранном · убрать':'☆ Сохранить в избранное'}</button>
 <h2>Когда применяют</h2><p>{card.whereUseful}</p>
 <h2>Анализы и обследования</h2><p>{analysis}</p>
 <aside className="warn">Ограничения и взаимодействия<p>{risk}</p></aside>
 <details open><summary>Что показали исследования</summary>
 <strong className="tag">{img>=9?(slug==='selenium'?'Исследование SELECT':'Научная справка NIH'):['magnesium','vitamin-c'].includes(slug)?'Обзор исследований':'Рандомизированное исследование'}</strong><p>{study}</p><a target="_blank" rel="noreferrer" href={url.startsWith('http')?url:'https://pubmed.ncbi.nlm.nih.gov/'+url+'/'}>Прочитать публикацию ↗</a></details>
 {[[ 'Что пока не доказано?',card.whatIsNotProven],['Формы и состав',forms],['Пищевые источники',card.foodSources],['Что спросить у врача?',card.discussWithProfessional]].map(([t,d])=><details key={t}><summary>{t}</summary><p>{d}</p></details>)}
 <h2>Источники</h2>{card.references.map(r=><p key={r.url}><a href={r.url} target="_blank" rel="noreferrer">{r.title}</a></p>)}<small>Обновлено {formatRuWithYear(card.reviewedAt)}</small>
 </div></Panel>);
}
