import { useEffect, useState } from 'react';
import { COURSES, moduleById } from './course';
import { localize } from './i18n/course';
import { fill, useLang } from './i18n/lang';
import { UI_SI } from './i18n/ui-si';
import Home from './pages/Home';
import ModulePage from './pages/ModulePage';
import { useProgress } from './progress';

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
  const { progress, update, setLearner, replace } = useProgress();
  const mod = moduleById(route);
  const course = COURSES.find((c) => c.id === route);
  const lang = useLang();

  useEffect(() => {
    const tr = (en: string) => (lang === 'si' ? (UI_SI[en] ?? en) : en);
    const m = mod && localize(mod, lang);
    document.title = m?.available
      ? fill(tr(m.course === 'advanced' ? 'Advanced {n}: {title} · Excel Practice Lab' : m.course === 'word' ? 'Word {n}: {title} · Excel Practice Lab' : 'Module {n}: {title} · Excel Practice Lab'), { n: m.num, title: m.title })
      : course
        ? `${tr(course.title)} · ${tr('Excel Practice Lab')}`
        : tr('Excel Practice Lab');
  }, [mod, course, lang]);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [mod, course]);

  if (mod?.available) return <ModulePage key={mod.id} mod={mod} progress={progress} update={update} />;
  return <Home key={course?.id ?? 'home'} progress={progress} setLearner={setLearner} replace={replace} course={course?.id} />;
}
