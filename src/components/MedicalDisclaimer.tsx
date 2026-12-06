import { Div, Caption } from '@vkontakte/vkui';
import { Icon16InfoOutline } from '@vkontakte/icons';

export function MedicalDisclaimer({ compact = false }: { compact?: boolean }) {
  return (
    <Div className="kl-disclaimer">
      <Caption className="kl-disclaimer-text">
        <Icon16InfoOutline className="kl-disclaimer-icon" />
        {compact
          ? 'Информация образовательная и не заменяет консультацию специалиста.'
          : 'Все материалы приложения носят образовательный характер и не заменяют консультацию специалиста. Приложение не ставит диагнозы и не назначает лечение.'}
      </Caption>
    </Div>
  );
}
