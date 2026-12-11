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
import ppt1 from './ppt1';
import ppt2 from './ppt2';
import ppt3 from './ppt3';
import ppt4 from './ppt4';
import ppt5 from './ppt5';
import ppt6 from './ppt6';
import type { AnyModule, CourseModule, PptModule, WordModule } from './types';
import word1 from './word1';
import word2 from './word2';
import word3 from './word3';
import word4 from './word4';
import word5 from './word5';
import word6 from './word6';

export const BASICS: CourseModule[] = [module1, module2, module3, module4, module5, module6, module7];
export const ADVANCED: CourseModule[] = [adv1, adv2, adv3, adv4, adv5, adv6];
export const WORD: WordModule[] = [word1, word2, word3, word4, word5, word6];
export const PPT: PptModule[] = [ppt1, ppt2, ppt3, ppt4, ppt5, ppt6];
export const COURSE: AnyModule[] = [...BASICS, ...ADVANCED, ...WORD, ...PPT];

export type CourseId = 'basics' | 'advanced' | 'word' | 'ppt';

/** The courses, each with its own page (#/basics, #/advanced, #/word) under the common home page. */
/** The Office app a course practises: sets its colour and icon. */
export type AppId = 'excel' | 'word' | 'ppt';

export const APPS: { id: AppId; name: string }[] = [
  { id: 'excel', name: 'Excel' },
  { id: 'word', name: 'Word' },
  { id: 'ppt', name: 'PowerPoint' },
];

export const COURSES: { id: CourseId; app: AppId; level: 'Beginner' | 'Intermediate'; title: string; blurb: string; mark: string; modules: AnyModule[] }[] = [
  { id: 'basics', app: 'excel', level: 'Beginner', title: 'Excel Basics', blurb: 'Seven modules: from moving around the grid to a finished report.', mark: '=SUM()', modules: BASICS },
  {
    id: 'advanced',
    app: 'excel',
    level: 'Intermediate',
    title: 'Excel Advanced',
    blurb: 'Six modules: structured data, dynamic arrays, PivotTables, dashboards and automation.',
    mark: '=LET()',
    modules: ADVANCED,
  },
  {
    id: 'word',
    app: 'word',
    level: 'Beginner',
    title: 'Word Basics',
    blurb: 'Five modules and a final project: typing, styles, tables and pictures, review and sharing.',
    mark: '¶',
    modules: WORD,
  },
  {
    id: 'ppt',
    app: 'ppt',
    level: 'Beginner',
    title: 'PowerPoint Basics',
    blurb: 'Five modules and a final project: slides and layouts, design and visuals, animation, presenting and sharing.',
    mark: '▶',
    modules: PPT,
  },
];

export const courseOf = (m: AnyModule): CourseId => (m.course === 'advanced' ? 'advanced' : m.course === 'word' ? 'word' : m.course === 'ppt' ? 'ppt' : 'basics');

export const moduleById = (id: string) => COURSE.find((m) => m.id === id);

/** The module after this one in the same course. */
export const nextModule = (m: AnyModule) => COURSE.find((x) => x.course === m.course && x.num === m.num + 1);

/** UI label template for a module's number: "Module {n}" in Basics, "Advanced {n}" in Advanced, "Word {n}", "PowerPoint {n}". */
export const numLabel = (m: AnyModule) => (m.course === 'advanced' ? 'Advanced {n}' : m.course === 'word' ? 'Word {n}' : m.course === 'ppt' ? 'PowerPoint {n}' : 'Module {n}');

/** The app (Excel or Word) a module belongs to. */
export const appOf = (m: AnyModule): AppId => (m.course === 'word' ? 'word' : m.course === 'ppt' ? 'ppt' : 'excel');
