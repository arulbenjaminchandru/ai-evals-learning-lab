import type { Lesson, Module } from '../types';
import { m01 } from './m01'; import { m02 } from './m02'; import { m03 } from './m03'; import { m04 } from './m04';
import { m05 } from './m05'; import { m06 } from './m06'; import { m07 } from './m07'; import { m08 } from './m08';
import { m09 } from './m09'; import { m10 } from './m10'; import { m11 } from './m11'; import { m12 } from './m12';

export const modules: Module[] = [m01, m02, m03, m04, m05, m06, m07, m08, m09, m10, m11, m12];
export const moduleById: Record<string, Module> = Object.fromEntries(modules.map((m) => [m.id, m]));
/** Every lesson in course order. `key` is the stable id used for saved progress. */
export const lessons: { key: string; module: Module; lesson: Lesson; label: string }[] =
  modules.flatMap((m) => m.lessons.map((l, i) => ({ key: `${m.id}/${l.id}`, module: m, lesson: l, label: `${m.n}.${i + 1}` })));
export const lessonByKey = Object.fromEntries(lessons.map((l) => [l.key, l]));
export const totalMinutes = lessons.reduce((a, l) => a + l.lesson.minutes, 0);
export const moduleQuestions = (m: Module) => m.lessons.flatMap((l) => l.check);
