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
import pbi1 from './pbi1';
import pbi2 from './pbi2';
import pbi3 from './pbi3';
import pbi4 from './pbi4';
import pbi5 from './pbi5';
import pbi6 from './pbi6';
import pbi7 from './pbi7';
import pa1 from './pa1';
import pa2 from './pa2';
import pa3 from './pa3';
import pa4 from './pa4';
import pa5 from './pa5';
import pa6 from './pa6';
import pa7 from './pa7';
import flow1 from './flow1';
import flow2 from './flow2';
import flow3 from './flow3';
import flow4 from './flow4';
import flow5 from './flow5';
import flow6 from './flow6';
import flow7 from './flow7';
import pc1 from './pc1';
import pc2 from './pc2';
import pc3 from './pc3';
import pc4 from './pc4';
import pc5 from './pc5';
import pc6 from './pc6';
import ppt1 from './ppt1';
import ppt2 from './ppt2';
import ppt3 from './ppt3';
import ppt4 from './ppt4';
import ppt5 from './ppt5';
import ppt6 from './ppt6';
import pi1 from './pi1';
import pi2 from './pi2';
import pi3 from './pi3';
import pi4 from './pi4';
import pi5 from './pi5';
import pi6 from './pi6';
import di1 from './di1';
import di2 from './di2';
import di3 from './di3';
import di4 from './di4';
import di5 from './di5';
import di6 from './di6';
import type { AnyModule, CourseModule, FlowModule, PaModule, PbiModule, PcModule, PptModule, WordModule } from './types';
import word1 from './word1';
import word2 from './word2';
import word3 from './word3';
import word4 from './word4';
import word5 from './word5';
import word6 from './word6';
import wi1 from './wi1';
import wi2 from './wi2';
import wi3 from './wi3';
import wi4 from './wi4';
import wi5 from './wi5';
import wi6 from './wi6';

export const BASICS: CourseModule[] = [module1, module2, module3, module4, module5, module6, module7];
export const ADVANCED: CourseModule[] = [adv1, adv2, adv3, adv4, adv5, adv6];
export const WORD: WordModule[] = [word1, word2, word3, word4, word5, word6];
export const WORDI: WordModule[] = [wi1, wi2, wi3, wi4, wi5, wi6];
export const PPT: PptModule[] = [ppt1, ppt2, ppt3, ppt4, ppt5, ppt6];
export const PPTI: PptModule[] = [pi1, pi2, pi3, pi4, pi5, pi6];
export const PBI: PbiModule[] = [pbi1, pbi2, pbi3, pbi4, pbi5, pbi6, pbi7];
export const PA: PaModule[] = [pa1, pa2, pa3, pa4, pa5, pa6, pa7];
export const FLOW: FlowModule[] = [flow1, flow2, flow3, flow4, flow5, flow6, flow7];
export const PC: PcModule[] = [pc1, pc2, pc3, pc4, pc5, pc6];
export const PCI: PcModule[] = [di1, di2, di3, di4, di5, di6];
export const COURSE: AnyModule[] = [...PC, ...PCI, ...BASICS, ...ADVANCED, ...WORD, ...WORDI, ...PPT, ...PPTI, ...PBI, ...PA, ...FLOW];

export type CourseId = 'pc' | 'pci' | 'basics' | 'advanced' | 'word' | 'wordi' | 'ppt' | 'ppti' | 'pbi' | 'pa' | 'flow';

/** The courses, each with its own page (#/basics, #/advanced, #/word) under the common home page. */
/** The Office app a course practises: sets its colour and icon. */
export type AppId = 'pc' | 'excel' | 'word' | 'ppt' | 'pbi' | 'pa' | 'flow';

export const APPS: { id: AppId; name: string }[] = [
  { id: 'pc', name: 'Windows' },
  { id: 'excel', name: 'Excel' },
  { id: 'word', name: 'Word' },
  { id: 'ppt', name: 'PowerPoint' },
  { id: 'pbi', name: 'Power BI' },
  { id: 'pa', name: 'Power Apps' },
  { id: 'flow', name: 'Power Automate' },
];

export type CategoryId = 'computer' | 'office' | 'power';

/** The groups in the site's top bar, each with its own page (#/computer, #/office, #/power). Every app is in one of them. */
export const CATEGORIES: { id: CategoryId; title: string; blurb: string; apps: AppId[] }[] = [
  { id: 'computer', title: 'Computer skills', blurb: 'Windows, files, the web and staying safe. New to computers? Start here.', apps: ['pc'] },
  { id: 'office', title: 'Office apps', blurb: 'Excel, Word and PowerPoint, from the first steps to advanced work.', apps: ['excel', 'word', 'ppt'] },
  { id: 'power', title: 'Power Platform', blurb: 'Reports, apps and flows for your team, without writing code.', apps: ['pbi', 'pa', 'flow'] },
];
export const categoryOf = (app: AppId) => CATEGORIES.find((c) => c.apps.includes(app))!;

export const COURSES: { id: CourseId; app: AppId; level: 'Beginner' | 'Intermediate'; title: string; blurb: string; mark: string; modules: AnyModule[] }[] = [
  {
    id: 'pc',
    app: 'pc',
    level: 'Beginner',
    title: 'Computer Basics',
    blurb: 'Five modules and a final project: Windows, files and folders, the web, and staying safe online.',
    mark: '⊞',
    modules: PC,
  },
  {
    id: 'pci',
    app: 'pc',
    level: 'Intermediate',
    title: 'Computer Skills Intermediate',
    blurb: 'Five modules and a final project: work faster, files like a pro, Edge power tools, a healthy PC and security.',
    mark: '⧉',
    modules: PCI,
  },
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
    id: 'wordi',
    app: 'word',
    level: 'Intermediate',
    title: 'Word Intermediate',
    blurb: 'Five modules and a final project: custom styles, long documents, fields and forms, mail merge, review and macros.',
    mark: '§',
    modules: WORDI,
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
  {
    id: 'ppti',
    app: 'ppt',
    level: 'Intermediate',
    title: 'PowerPoint Intermediate',
    blurb: 'Five modules and a final project: Slide Master, clear charts, Morph and Zoom, Presenter View, recording and final checks.',
    mark: '◆',
    modules: PPTI,
  },
  {
    id: 'pbi',
    app: 'pbi',
    level: 'Beginner',
    title: 'Power BI Basics',
    blurb: 'Six modules and a final project: get and clean data, model it, write DAX measures, design a report, publish and share.',
    mark: 'Σ',
    modules: PBI,
  },
  {
    id: 'pa',
    app: 'pa',
    level: 'Beginner',
    title: 'Power Apps Basics',
    blurb: 'Six modules and a final project: a SharePoint list, screens and controls, Power Fx, testing, publishing and sharing.',
    mark: 'fx',
    modules: PA,
  },
  {
    id: 'flow',
    app: 'flow',
    level: 'Beginner',
    title: 'Power Automate Basics',
    blurb: 'Six modules and a final project: triggers and actions, conditions and loops, approvals and reminders, fixing failed runs, and sharing.',
    mark: '⚡',
    modules: FLOW,
  },
];

export const courseOf = (m: AnyModule): CourseId => m.course ?? 'basics';

export const moduleById = (id: string) => COURSE.find((m) => m.id === id);

/** The module after this one in the same course. */
export const nextModule = (m: AnyModule) => COURSE.find((x) => x.course === m.course && x.num === m.num + 1);

/** UI label template for a module's number: "Module {n}" in Basics, "Advanced {n}" in Advanced, "Word {n}", "PowerPoint {n}". */
const NUM_LABEL: Record<CourseId, string> = {
  basics: 'Module {n}',
  advanced: 'Advanced {n}',
  word: 'Word {n}',
  wordi: 'Word Intermediate {n}',
  ppt: 'PowerPoint {n}',
  ppti: 'PowerPoint Intermediate {n}',
  pbi: 'Power BI {n}',
  pa: 'Power Apps {n}',
  flow: 'Power Automate {n}',
  pc: 'Computer {n}',
  pci: 'Computer Intermediate {n}',
};
export const numLabel = (m: AnyModule) => NUM_LABEL[courseOf(m)];

/** The app (Excel, Word, PowerPoint, Power BI or Power Apps) a module belongs to. */
export const appOf = (m: AnyModule): AppId => m.app ?? 'excel';
