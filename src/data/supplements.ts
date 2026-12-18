import {additions} from './minerals'
export type SupplementTag = 'Витамины' | 'Минералы' | 'Жирные кислоты' | 'Комплексы';

export interface SupplementReference {
  title: string;
  url: string;
  publisher: string;
}

export interface SupplementCardData {
  slug: string;
  title: string;
  summary: string;
  tags: SupplementTag[];
  foodSources: string;
  whereUseful: string;
  whatIsNotProven: string;
  discussWithProfessional: string;
  references: SupplementReference[];
  reviewedAt: string;
  relatedPostUrl: string | null;
}

const ODS = 'NIH Office of Dietary Supplements (США)';

// Источники проверены 2026-12-18. Прямой HTTP-доступ к ods.od.nih.gov с машины
// разработчика блокируется защитой сайта (403), существование и заголовки страниц
// подтверждены по поисковому индексу. Редактору сообщества стоит перепроверить
// ссылки в браузере перед публикацией постов.
export const SUPPLEMENTS: SupplementCardData[] = [
 {slug:'vitamin-c',title:'Витамин C: простуда и иммунитет',summary:'Участвует в образовании коллагена и помогает усваивать железо из растительных продуктов.',tags:['Витамины'],foodSources:'Сладкий перец, киви, цитрусовые, брокколи. При длительном нагревании часть витамина разрушается.',whereUseful:'При подтверждённом дефиците, включая цингу, лечение назначает врач.',whatIsNotProven:'Нет надёжных оснований обещать быстрое выздоровление после начала приёма при первых симптомах.',discussWithProfessional:'Можно ли восполнить потребность за счёт питания?',references:[{title:'Vitamin C — Health Professional Fact Sheet',url:'https://ods.od.nih.gov/factsheets/VitaminC-HealthProfessional/',publisher:ODS}],reviewedAt:'2026-12-18',relatedPostUrl:null},
  {
    slug: 'vitamin-d',
    title: 'Витамин D: кости и показания',
    summary:
      'Жирорастворимый витамин, который помогает организму усваивать кальций и поддерживать кости.',
    tags: ['Витамины'],
    foodSources:
      'Жирная рыба (лосось, сельдь, сардины), рыбий жир, яичный желток, продукты, обогащённые витамином D. Также витамин D вырабатывается в коже под действием солнечного света.',
    whereUseful:
      'Может быть полезен при определённых показаниях — например, при подтверждённом дефиците или состояниях, при которых нарушено его усвоение. Такие показания определяет специалист.',
    whatIsNotProven:
      'Чрезмерный вывод: «витамин D в добавках защищает от всех хронических болезней и заменяет лечение». Для таких универсальных обещаний убедительных доказательств нет.',
    discussWithProfessional:
      'Обсудите, есть ли у вас показания к приёму и нужен ли анализ уровня витамина D. Не назначайте себе дозировки самостоятельно.',
    references: [
      {
        title: 'Vitamin D — Health Professional Fact Sheet',
        url: 'https://ods.od.nih.gov/factsheets/VitaminD-HealthProfessional/',
        publisher: ODS,
      },
    ],
    reviewedAt: '2026-12-18',
    relatedPostUrl: null,
  },
  {
    slug: 'iron',
    title: 'Железо: важно понять причину дефицита',
    summary: 'Минерал, необходимый для переноса кислорода в крови.',
    tags: ['Минералы'],
    foodSources:
      'Мясо, птица, рыба, бобовые, тофу, обогащённые злаки. Зелень и орехи содержат железо, но оно усваивается хуже.',
    whereUseful:
      'Может быть полезно при подтверждённом дефиците железа. Важно не только восполнить нехватку, но и выяснить её причину вместе со специалистом.',
    whatIsNotProven:
      'Чрезмерный вывод: «усталость всегда означает нехватку железа, поэтому добавки можно пить на всякий случай». Без подтверждённого дефицита приём железа может навредить.',
    discussWithProfessional:
      'Обсудите возможные причины дефицита и необходимость анализов. Принимать железо без показаний не стоит.',
    references: [
      {
        title: 'Iron — Health Professional Fact Sheet',
        url: 'https://ods.od.nih.gov/factsheets/Iron-HealthProfessional/',
        publisher: ODS,
      },
    ],
    reviewedAt: '2026-12-18',
    relatedPostUrl: null,
  },
  {
    slug: 'b12',
    title: 'B12: кому стоит обсудить обеспеченность',
    summary: 'Витамин, участвующий в работе нервной системы и образовании клеток крови.',
    tags: ['Витамины'],
    foodSources:
      'Продукты животного происхождения: мясо, рыба, яйца, молочные продукты, а также обогащённые растительные продукты.',
    whereUseful:
      'Может быть полезен при определённых показаниях: например, при строгом растительном питании, некоторых заболеваниях желудка или подтверждённом дефиците.',
    whatIsNotProven:
      'Чрезмерный вывод: «B12 в добавках придаёт энергии каждому, даже без дефицита». У людей с нормальным уровнем дополнительная польза не доказана.',
    discussWithProfessional:
      'Обсудите, относитесь ли вы к группе риска и нужен ли контроль уровня B12.',
    references: [
      {
        title: 'Vitamin B12 — Health Professional Fact Sheet',
        url: 'https://ods.od.nih.gov/factsheets/VitaminB12-HealthProfessional/',
        publisher: ODS,
      },
    ],
    reviewedAt: '2026-12-18',
    relatedPostUrl: null,
  },
  {
    slug: 'omega-3',
    title: 'Омега-3: пища, добавки и разные цели',
    summary:
      'Полиненасыщенные жирные кислоты, важные для клеток. Основные формы в рыбе и добавках — EPA и DHA.',
    tags: ['Жирные кислоты'],
    foodSources:
      'Жирная морская рыба (лосось, сельдь, сардины), некоторые водоросли. Растительные источники (лён, грецкие орехи) содержат ALA — другую форму омега-3.',
    whereUseful:
      'Может быть полезен при определённых показаниях и целях, которые обсуждаются со специалистом. Рыба в рационе и добавки — не одно и то же.',
    whatIsNotProven:
      'Чрезмерный вывод: «омега-3 в капсулах гарантированно защищает сердце и заменяет назначенное лечение». Результаты исследований добавок неоднородны и зависят от контекста.',
    discussWithProfessional:
      'Обсудите, достаточно ли рыбы в вашем рационе и есть ли показания к добавкам именно вам.',
    references: [
      {
        title: 'Omega-3 Fatty Acids — Health Professional Fact Sheet',
        url: 'https://ods.od.nih.gov/factsheets/Omega3FattyAcids-HealthProfessional/',
        publisher: ODS,
      },
    ],
    reviewedAt: '2026-12-18',
    relatedPostUrl: null,
  },
  {
    slug: 'magnesium',
    title: 'Магний: для чего он нужен',
    summary: 'Минерал, участвующий в работе мышц, нервов и многих ферментных реакциях.',
    tags: ['Минералы'],
    foodSources: 'Зелёные листовые овощи, орехи, семена, бобовые, цельные злаки.',
    whereUseful:
      'Может быть полезен при определённых показаниях, например при подтверждённой нехватке магния. Большинству людей достаточно поступления с пищей.',
    whatIsNotProven:
      'Чрезмерный вывод: «магний лечит бессонницу и тревогу у всех». Для таких универсальных обещаний убедительных доказательств нет.',
    discussWithProfessional:
      'Обсудите, есть ли у вас признаки нехватки и факторы риска. Не подбирайте дозу самостоятельно.',
    references: [
      {
        title: 'Magnesium — Health Professional Fact Sheet',
        url: 'https://ods.od.nih.gov/factsheets/Magnesium-HealthProfessional/',
        publisher: ODS,
      },
    ],
    reviewedAt: '2026-12-18',
    relatedPostUrl: null,
  },
  {
    slug: 'multivitamins',
    title: 'Поливитамины: зачем их принимают',
    summary: 'Комбинации витаминов и минералов в одной добавке; состав сильно различается.',
    tags: ['Комплексы', 'Витамины', 'Минералы'],
    foodSources:
      'Это не замена пище: витамины и минералы лучше получать из разнообразного рациона — овощей, фруктов, злаков и белковых продуктов.',
    whereUseful:
      'Могут быть полезны при определённых показаниях — например, при ограничительных диетах или состояниях, когда рацион не покрывает потребности. Это решает специалист.',
    whatIsNotProven:
      'Чрезмерный вывод: «поливитамины продлевают жизнь и защищают от хронических болезней у всех здоровых людей». Такие универсальные обещания не подтверждены.',
    discussWithProfessional:
      'Обсудите, нужен ли вам комплекс вообще и какой состав подходит. Избегайте дублирования одних и тех же веществ из разных добавок.',
    references: [
      {
        title: 'Multivitamin/mineral Supplements — Health Professional Fact Sheet',
        url: 'https://ods.od.nih.gov/factsheets/MVMS-HealthProfessional/',
        publisher: ODS,
      },
    ],
    reviewedAt: '2026-12-18',
    relatedPostUrl: null,
  },
 ...additions
];

export const SUPPLEMENT_TAGS: SupplementTag[] = ['Витамины', 'Минералы', 'Жирные кислоты', 'Комплексы'];

export function supplementBySlug(slug: string): SupplementCardData | undefined {
  return SUPPLEMENTS.find((s) => s.slug === slug);
}
