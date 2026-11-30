import test from 'node:test';
import assert from 'node:assert/strict';
import { buildPlanSvg } from '../src/plan-svg';
import { riserArrowPath, riserDirection } from '../src/riser-symbol';
import { baseProject, route, segment, vertex } from './fixtures';

function riserProject() {
  return baseProject({
    routes: [route('r', [segment('riser', vertex('a', 100, 200, 3, 'f1'), vertex('b', 100, 200, 0, 'f2'))])],
  });
}

test('УГО стояка: стрелка направлена к этажу с большей или меньшей отметкой', () => {
  const project = riserProject();
  assert.equal(riserDirection(project, 'f1', 'f2'), 'up');
  assert.equal(riserDirection(project, 'f2', 'f1'), 'down');
});

test('УГО стояка: неизвестные, равные отметки и отсутствующий этаж дают двойную стрелку', () => {
  const project = riserProject();
  project.floors[0].elevation = null;
  assert.equal(riserDirection(project, 'f1', 'f2'), 'both');
  project.floors[0].elevation = 4;
  assert.equal(riserDirection(project, 'f1', 'f2'), 'both');
  assert.equal(riserDirection(project, 'f1', 'missing'), 'both');
  assert.equal(riserDirection(project, 'missing', 'f2'), 'both');
});

test('УГО стояка: путь содержит наконечник сверху, снизу или с обеих сторон', () => {
  const up = riserArrowPath('up', 10);
  const down = riserArrowPath('down', 10);
  const both = riserArrowPath('both', 10);
  assert.ok(up.includes('L 0 -5.8 L 3.6 -2.2'));
  assert.ok(!up.includes('L 0 5.8 L 3.6 2.2'));
  assert.ok(down.includes('L 0 5.8 L 3.6 2.2'));
  assert.ok(!down.includes('L 0 -5.8 L 3.6 -2.2'));
  assert.ok(both.includes('L 0 -5.8 L 3.6 -2.2'));
  assert.ok(both.includes('L 0 5.8 L 3.6 2.2'));
});

test('PDF-план рисует круг со стрелкой на обоих этажах с противоположными направлениями', () => {
  const project = riserProject();
  const first = buildPlanSvg(project, project.floors[0]);
  const second = buildPlanSvg(project, project.floors[1]);
  assert.ok(first.includes('<g data-riser="riser" data-direction="up"'));
  assert.ok(second.includes('<g data-riser="riser" data-direction="down"'));
  for (const svg of [first, second]) {
    const mark = /<g data-riser="riser"[^>]*>.*?<\/g>/.exec(svg)?.[0];
    assert.ok(mark, 'нет группы УГО стояка');
    assert.ok(mark.includes('<circle'), 'в УГО нет круга');
    assert.ok(mark.includes('<path'), 'в УГО нет стрелки');
    assert.ok(!mark.includes('<text'), 'текстовый символ ↕ заменён векторной стрелкой');
  }
});

test('УГО не рисуется для обычного сегмента и на этаже без конца стояка', () => {
  const project = riserProject();
  project.floors.push({ ...project.floors[0], id: 'f3', name: 'Третий', elevation: 8 });
  assert.ok(!buildPlanSvg(project, project.floors[2]).includes('data-riser='));
  project.routes[0].segments[0].b.floorId = 'f1';
  assert.ok(!buildPlanSvg(project, project.floors[0]).includes('data-riser='));
});
