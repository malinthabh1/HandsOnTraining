import { useEffect, useState } from 'react';
import { moduleById } from './course';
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
  const lang = useLang();

  useEffect(() => {
    const tr = (en: string) => (lang === 'si' ? (UI_SI[en] ?? en) : en);
    const m = mod && localize(mod, lang);
    document.title = m?.available
      ? fill(tr('Module {n}: {title} · Excel Practice Lab'), { n: m.num, title: m.title })
      : tr('Excel Basics Practice Lab');
  }, [mod, lang]);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [mod]);

  if (mod?.available) return <ModulePage key={mod.id} mod={mod} progress={progress} update={update} />;
  return <Home progress={progress} setLearner={setLearner} replace={replace} />;
}
