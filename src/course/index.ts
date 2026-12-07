import adv1 from './adv1';
import adv2 from './adv2';
import adv3 from './adv3';
import adv4 from './adv4';
import adv5 from './adv5';
import adv6 from './adv6';
import module1 from './module1';
import module2 from './module2';
import module3 from './module3';
import module4 from './module4';
import module5 from './module5';
import module6 from './module6';
import module7 from './module7';
import type { CourseModule } from './types';

export const BASICS: CourseModule[] = [module1, module2, module3, module4, module5, module6, module7];
export const ADVANCED: CourseModule[] = [adv1, adv2, adv3, adv4, adv5, adv6];
export const COURSE: CourseModule[] = [...BASICS, ...ADVANCED];

export type CourseId = 'basics' | 'advanced';

/** The two courses, each with its own page (#/basics, #/advanced) under the common home page. */
export const COURSES: { id: CourseId; title: string; blurb: string; mark: string; modules: CourseModule[] }[] = [
  { id: 'basics', title: 'Excel Basics', blurb: 'Seven modules: from moving around the grid to a finished report.', mark: '=SUM()', modules: BASICS },
  {
    id: 'advanced',
    title: 'Excel Advanced',
    blurb: 'Six modules: structured data, dynamic arrays, PivotTables, dashboards and automation.',
    mark: '=LET()',
    modules: ADVANCED,
  },
];

export const courseOf = (m: CourseModule): CourseId => (m.course === 'advanced' ? 'advanced' : 'basics');

export const moduleById = (id: string) => COURSE.find((m) => m.id === id);

/** The module after this one in the same course. */
export const nextModule = (m: CourseModule) => COURSE.find((x) => x.course === m.course && x.num === m.num + 1);

/** UI label template for a module's number: "Module {n}" in Basics, "Advanced {n}" in Advanced. */
export const numLabel = (m: CourseModule) => (m.course === 'advanced' ? 'Advanced {n}' : 'Module {n}');
