export interface BreathCircleProps {
  animated: boolean;
}

// Фазы — мягкая подсказка, а не обязательный ритм: текст и круг живут в CSS,
// отдельных JS-таймеров нет, при reduced motion анимация отключается.
export function BreathCircle({ animated }: BreathCircleProps) {
  return (
    <div
      className={animated ? 'kl-breath kl-breath--on' : 'kl-breath'}
      aria-hidden="true"
    >
      <div className="kl-breath-circle" />
      {animated && (
        <div className="kl-breath-labels">
          <span className="kl-breath-in">Вдох…</span>
          <span className="kl-breath-out">Выдох…</span>
        </div>
      )}
    </div>
  );
}
