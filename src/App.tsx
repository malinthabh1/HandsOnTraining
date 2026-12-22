import { lazy, Suspense, useEffect, useState } from 'react';
import { loadModulePage, prefetchFor } from './chunks';
import { COURSES, moduleById } from './course';
import { localize } from './i18n/course';
import { fill, useLang } from './i18n/lang';
import { UI_SI } from './i18n/ui-si';
import Home from './pages/Home';
import { useProgress } from './progress';

const ModulePage = lazy(loadModulePage);

/** Hash routing (#/m1) so the static build works on GitHub Pages without 404s on refresh. */
function useRoute() {
  const read = () => window.location.hash.replace(/^#\/?/, '');
  const [route, setRoute] = useState(read);
  useEffect(() => {
    const on = () => setRoute(read());
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);
  return route;
}

export default function App() {
  const route = useRoute();
  const { progress, update, setLearner, replace, visit, resets } = useProgress();
  const mod = moduleById(route);
  const course = COURSES.find((c) => c.id === route);
  const lang = useLang();

  useEffect(() => {
    const tr = (en: string) => (lang === 'si' ? (UI_SI[en] ?? en) : en);
    const m = mod && localize(mod, lang);
    document.title = m?.available
      ? fill(tr(m.course === 'advanced' ? 'Advanced {n}: {title} · Knowvia' : m.course === 'word' ? 'Word {n}: {title} · Knowvia' : m.course === 'ppt' ? 'PowerPoint {n}: {title} · Knowvia' : m.course === 'pbi' ? 'Power BI {n}: {title} · Knowvia' : m.course === 'pa' ? 'Power Apps {n}: {title} · Knowvia' : m.course === 'pc' ? 'Computer {n}: {title} · Knowvia' : 'Module {n}: {title} · Knowvia'), { n: m.num, title: m.title })
      : course
        ? `${tr(course.title)} · Knowvia`
        : `Knowvia · ${tr('Hands-on practice for Microsoft Office')}`;
  }, [mod, course, lang]);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [mod, course]);

  // An undo offer belongs to the page it was made on.
  const { dismissReset } = resets;
  useEffect(() => dismissReset(), [route, dismissReset]);

  useEffect(() => {
    if (mod?.available) visit(mod.id);
  }, [mod, visit]);

  // On the home and course pages, fetch the module page (and its editor) in the background.
  useEffect(() => {
    if (!mod?.available) prefetchFor(course?.id);
  }, [mod, course]);

  if (mod?.available)
    return (
      <Suspense fallback={<Loading text={lang === 'si' ? UI_SI['Loading the practice…'] : 'Loading the practice…'} />}>
        <ModulePage key={`${mod.id}:${resets.epoch}`} mod={mod} progress={progress} update={update} resets={resets} />
      </Suspense>
    );
  return <Home key={course?.id ?? 'home'} progress={progress} setLearner={setLearner} replace={replace} resets={resets} course={course?.id} />;
}

function Loading({ text }: { text: string }) {
  return (
    <div className="page-loading" role="status">
      {text}
    </div>
  );
}
