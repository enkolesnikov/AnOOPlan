import type { Project } from './model';

/** Направление от текущего этажа к другому концу межэтажного сегмента. */
export type RiserDirection = 'up' | 'down' | 'both';

/**
 * Направление стрелки УГО определяется только по отметкам этажей, а не по их
 * порядку в списке. При неизвестных или равных отметках направление не выдумываем.
 */
export function riserDirection(project: Project, floorId: string, otherFloorId: string): RiserDirection {
  const floor = project.floors.find(item => item.id === floorId);
  const other = project.floors.find(item => item.id === otherFloorId);
  if (!floor || !other || floor.elevation === null || other.elevation === null || floor.elevation === other.elevation) return 'both';
  return other.elevation > floor.elevation ? 'up' : 'down';
}

const round = (value: number): number => Math.round(value * 1000) / 1000;

/** Вертикальная стрелка внутри круга УГО; both — наконечники на обоих концах. */
export function riserArrowPath(direction: RiserDirection, radius: number): string {
  const top = -radius * 0.58;
  const bottom = radius * 0.58;
  const head = radius * 0.36;
  const shaft = `M 0 ${round(bottom)} L 0 ${round(top)}`;
  const up = ` M ${round(-head)} ${round(top + head)} L 0 ${round(top)} L ${round(head)} ${round(top + head)}`;
  const down = ` M ${round(-head)} ${round(bottom - head)} L 0 ${round(bottom)} L ${round(head)} ${round(bottom - head)}`;
  if (direction === 'up') return shaft + up;
  if (direction === 'down') return shaft + down;
  return shaft + up + down;
}
