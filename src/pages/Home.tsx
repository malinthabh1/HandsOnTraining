import { useEffect, useRef, useState } from 'react';
import { APPS, appOf, CATEGORIES, categoryOf, COURSES, courseOf, moduleById, numLabel, type AppId, type CategoryId, type CourseId } from '../course';
import { localize } from '../i18n/course';
import LangSwitch from '../i18n/LangSwitch';
import { useLang, useT } from '../i18n/lang';
import { exportProgress, mergeProgress, taskKey, type Progress, type Resets } from '../progress';
import ResetNote from '../ui/ResetNote';

interface Props {
  progress: Progress;
  setLearner: (s: string) => void;
  replace: (p: Progress) => void;
  resets: Resets;
  /** Show one course's modules. */
  course?: CourseId;
  /** Show one category's courses, or the progress page. With neither this nor a course, it's the home page. */
  view?: CategoryId | 'progress';
}

/** Knowvia's mark: a "K" in a rounded square. */
export function Logo() {
  return (
    <svg className="logo" viewBox="0 0 32 32" aria-hidden>
      <rect width="32" height="32" rx="8" />
      <path d="M10 8v16M10 16l9-8M13.5 13l6.5 11" />
    </svg>
  );
}

/** A plain icon per app: a grid for Excel, lines of text for Word, a screen for PowerPoint, bars for Power BI, a phone for Power Apps, joined steps for Power Automate, a window for Computer Basics. */
export function AppIcon({ app }: { app: AppId }) {
  return (
    <svg className={`app-icon app-${app}`} viewBox="0 0 24 24" aria-hidden>
      <rect x="1" y="1" width="22" height="22" rx="6" />
      {app === 'excel' ? (
        <path d="M6 9h12M6 13h12M6 17h12M10.5 6v13M6 6h12v13H6z" />
      ) : app === 'pc' ? (
        <path d="M5.5 6.5h13v9h-13zM5.5 9h13M9 19h6M12 15.5V19" />
      ) : app === 'pa' ? (
        <path d="M8.5 5h7v14h-7zM11 16.5h2M10.5 8h3M10.5 11h3" />
      ) : app === 'flow' ? (
        <path d="M9 5.5h6v4H9zM5 15h5v3.5H5zM14 15h5v3.5h-5zM12 9.5v3M7.5 15v-2.5h9V15" />
      ) : app === 'pbi' ? (
        <path d="M7.5 18V12M12 18V6.5M16.5 18v-8.5" />
      ) : app === 'ppt' ? (
        <path d="M5.5 7h13v9h-13zM12 16v3M9 19h6M10.5 9.5l3 2-3 2z" />
      ) : (
        <path d="M6 7h12M6 10.5h12M6 14h12M6 17.5h7" />
      )}
    </svg>
  );
}

/** The categories, on every page outside the practice itself. */
function SiteNav({ current }: { current: string }) {
  const lang = useLang();
  const t = useT();
  const nav = useRef<HTMLElement>(null);
  // On a phone the bar scrolls sideways: bring the current page's tab into it.
  useEffect(() => {
    const on = nav.current?.querySelector<HTMLElement>('[aria-current]');
    if (on) nav.current!.scrollLeft = on.offsetLeft - (nav.current!.clientWidth - on.offsetWidth) / 2;
  }, [current, lang]);
  const items = [{ id: '', title: 'Home' }, ...CATEGORIES, { id: 'progress', title: 'My progress' }];
  return (
    <nav className="site-nav" aria-label={t('Main')} ref={nav}>
      {items.map((x) => (
        <a key={x.id} href={`#/${x.id}`} aria-current={x.id === current ? 'page' : undefined}>
          {t(x.title)}
        </a>
      ))}
    </nav>
  );
}

/** "~2 h 15 min" from minutes. */
function duration(min: number, t: ReturnType<typeof useT>) {
  const h = Math.floor(min / 60);
  const m = Math.round((min % 60) / 5) * 5;
  if (!h) return t('~{n} min', { n: min });
  return m ? t('~{h} h {m} min', { h, m }) : t('~{h} h', { h });
}

function Ring({ done, total, label }: { done: number; total: number; label: string }) {
  const r = 15;
  const c = 2 * Math.PI * r;
  const f = total ? done / total : 0;
  return (
    <div className="ring" role="img" aria-label={label}>
      <svg viewBox="0 0 36 36" aria-hidden>
        <circle cx="18" cy="18" r={r} className="ring-bg" />
        {f > 0 && <circle cx="18" cy="18" r={r} className="ring-fg" strokeDasharray={`${f * c} ${c}`} />}
      </svg>
      <span>{Math.round(f * 100)}%</span>
    </div>
  );
}

export default function Home({ progress, setLearner, replace, resets, course, view }: Props) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [note, setNote] = useState<string | null>(null);
  const lang = useLang();
  const t = useT();

  const courses = COURSES.map((c) => {
    const stats = c.modules.map((en) => {
      const m = localize(en, lang);
      const done = m.tasks.filter((t) => progress.tasks[taskKey(m.id, t.id)]?.done).length;
      return { m, done, total: m.tasks.length };
    });
    return {
      ...c,
      stats,
      minutes: c.modules.reduce((s, m) => s + m.minutes, 0),
      done: stats.reduce((s, x) => s + x.done, 0),
      total: stats.reduce((s, x) => s + x.total, 0),
    };
  });
  const allTasks = courses.reduce((s, x) => s + x.total, 0);
  const allDone = courses.reduce((s, x) => s + x.done, 0);
  const one = course ? courses.find((c) => c.id === course) : undefined;

  /** Whether any of these modules (null: any module) has ticks or hint counts to clear. */
  const touched = (ids: string[] | null) => Object.keys(progress.tasks).some((k) => !ids || ids.includes(k.slice(0, k.indexOf('.'))));

  function resetCourse(c: (typeof courses)[number]) {
    if (!confirm(t('Reset your progress in {course}? Ticked tasks, hint counts and practice files in all {n} of its modules are cleared.', { course: t(c.title), n: c.modules.length }))) return;
    setNote(null);
    resets.reset(c.modules.map((m) => m.id));
  }

  function resetAll() {
    if (!confirm(t('Reset all your progress in Knowvia? Every ticked task, hint count and practice file in every course is cleared. Your name and language stay.'))) return;
    setNote(null);
    resets.reset(null);
  }

  // The module to resume: the last one opened, or the first unfinished one in its course.
  const lastEn = progress.last ? moduleById(progress.last) : undefined;
  const last = lastEn?.available ? localize(lastEn, lang) : undefined;
  const lastStats = last && courses.find((c) => c.id === courseOf(last))?.stats.find((s) => s.m.id === last.id);

  async function onImport(f: File) {
    try {
      const merged = mergeProgress(progress, JSON.parse(await f.text()));
      replace(merged);
      setNote(t('Progress imported. Tasks done in either copy are now ticked.'));
    } catch (e) {
      setNote(e instanceof Error ? t(e.message) : t('That file could not be read.'));
    }
  }

  const bar = (done: number, total: number) => (
    <div className="bar" aria-hidden>
      <span style={{ width: `${total ? (done / total) * 100 : 0}%` }} />
    </div>
  );

  const head = (
    <header className="site-head">
      <a className="brand" href="#/">
        <Logo />
        <span>Knowvia</span>
      </a>
      <SiteNav current={one ? categoryOf(one.app).id : (view ?? '')} />
      <LangSwitch className="on-light" />
    </header>
  );

  const footer = (
    <footer className="foot">
      {t('Knowvia is a practice companion to the Computer Basics, Excel, Word, PowerPoint, Power BI, Power Apps and Power Automate digital trainings. Not affiliated with Microsoft; Windows, Excel, Word, PowerPoint, Power BI, Power Apps and Power Automate are trademarks of Microsoft Corporation.')}
    </footer>
  );

  /* ------------------------------------------------------------ one course */
  if (one) {
    return (
      <div className={`home theme-${one.app}`}>
        {head}
        <header className="hero course-hero">
          <nav className="crumbs" aria-label={t('Breadcrumb')}>
            <a href="#/">{t('Home')}</a>
            <span aria-hidden>›</span>
            <a href={`#/${categoryOf(one.app).id}`}>{t(categoryOf(one.app).title)}</a>
            <span aria-hidden>›</span>
            <span>{APPS.find((a) => a.id === one.app)?.name}</span>
          </nav>
          <div className="course-hero-row">
            <AppIcon app={one.app} />
            <div>
              <h1>{t(one.title)}</h1>
              <p className="lede">{t(one.blurb)}</p>
            </div>
          </div>
          <ul className="chips">
            <li>{t(one.level)}</li>
            <li>{t('{n} modules', { n: one.modules.length })}</li>
            <li>{duration(one.minutes, t)}</li>
            <li>{t('{done}/{total} tasks done', { done: one.done, total: one.total })}</li>
          </ul>
        </header>

        <section className={`modules ${one.stats.length === 7 ? 'seven' : ''}`} aria-label={t('Modules')}>
          {one.stats.map(({ m, done, total }) => {
            const started = done > 0;
            const finished = total > 0 && done === total;
            const inner = (
              <>
                <div className="card-top">
                  <span className="card-num">{String(m.num).padStart(2, '0')}</span>
                  <span className="card-min">{t('~{n} min', { n: m.minutes })}</span>
                </div>
                <h2>{m.title}</h2>
                <p>{m.tagline}</p>
                {m.available ? (
                  <div className="card-foot">
                    {bar(done, total)}
                    <span className="card-status">
                      {finished ? t('Complete ✓') : started ? t('{done}/{total} · Continue →', { done, total }) : t('{total} tasks · Start →', { total })}
                    </span>
                  </div>
                ) : (
                  <div className="card-foot">
                    <span className="soon">{t('Coming soon')}</span>
                  </div>
                )}
              </>
            );
            return m.available ? (
              <a key={m.id} className={`card ${finished ? 'finished' : ''}`} href={`#/${m.id}`}>
                {inner}
              </a>
            ) : (
              <div key={m.id} className="card locked" aria-disabled>
                {inner}
              </div>
            );
          })}
        </section>
        <section className="reset-strip" aria-label={t('Start the course again')}>
          <p>{t('Want to practise this course from the start? Resetting clears its ticked tasks, hint counts and practice files.')}</p>
          <button type="button" className="ghost danger" onClick={() => resetCourse(one)} disabled={!touched(one.modules.map((m) => m.id))}>
            {t('Reset course progress')}
          </button>
          <ResetNote resets={resets} text="Your progress in this course was reset." />
        </section>
        {footer}
      </div>
    );
  }

  /* ------------------------------------------------------------ progress */
  if (view === 'progress')
    return (
      <div className="home theme-knowvia">
        {head}
        <h1 className="page-title">{t('My progress')}</h1>
        {last && lastStats && lastStats.done > 0 && lastStats.done < lastStats.total && (
          <a className={`resume theme-${appOf(last)}`} href={`#/${last.id}`}>
            <AppIcon app={appOf(last)} />
            <div className="resume-text">
              <span className="resume-label">{t('Continue where you left off')}</span>
              <strong>
                {t(numLabel(last), { n: last.num })}: {last.title}
              </strong>
              {bar(lastStats.done, lastStats.total)}
            </div>
            <span className="resume-go">{t('{done}/{total} · Continue →', { done: lastStats.done, total: lastStats.total })}</span>
          </a>
        )}
        <section className="panel">
          <div className="panel-col">
            <h2>{t('Your progress')}</h2>
            <p className="big-stat">
              {allDone}
              <span>{t('/{n} tasks done', { n: allTasks })}</span>
            </p>
            <ul className="per-course">
              {courses.map((c) => (
                <li key={c.id} className={`theme-${c.app}`}>
                  <a className="pc-name" href={`#/${c.id}`}>
                    {t(c.title)}
                  </a>
                  {bar(c.done, c.total)}
                  <span className="pc-num">
                    {c.done}/{c.total}
                  </span>
                </li>
              ))}
            </ul>
          </div>
          <div className="panel-col">
            <h2>{t('Save or move your progress')}</h2>
            <p>
              {t('Progress is saved in this browser only. Export it to continue on another computer, or to send to your trainer. Clearing browser data removes it.')}
            </p>
            <label className="field">
              <span>{t('Your name (added to exported progress)')}</span>
              <input value={progress.learner} onChange={(e) => setLearner(e.target.value)} placeholder={t('e.g. Kasun Perera')} />
            </label>
            <div className="row">
              <button className="btn" onClick={() => exportProgress(progress)}>
                {t('Export progress')}
              </button>
              <button className="ghost" onClick={() => fileRef.current?.click()}>
                {t('Import progress…')}
              </button>
              <input
                ref={fileRef}
                type="file"
                accept="application/json,.json"
                hidden
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) void onImport(f);
                  e.target.value = '';
                }}
              />
            </div>
            {note && <p className="note">{note}</p>}
            <div className="reset-all">
              <h3>{t('Start over')}</h3>
              <p>{t('Clear ticked tasks, hint counts and practice files in every course. To reset one course, open it and use Reset course progress at the bottom.')}</p>
              <button type="button" className="ghost danger" onClick={resetAll} disabled={!touched(null)}>
                {t('Reset all progress')}
              </button>
              <ResetNote resets={resets} text="All your progress was reset." />
            </div>
          </div>
        </section>
        {footer}
      </div>
    );

  /* ------------------------------------------------------------ one category */
  const card = (c: (typeof courses)[number], after?: (typeof courses)[number]) => {
    const finished = c.total > 0 && c.done === c.total;
    return (
      <a key={c.id} className={`card course-card ${finished ? 'finished' : ''}`} href={`#/${c.id}`}>
        <div className="card-top">
          <span className="level">{t(c.level)}</span>
          {after && <span className="after">{t('After {course}', { course: t(after.title) })}</span>}
        </div>
        <div className="course-main">
          <div>
            <h3>{t(c.title)}</h3>
            <p>{t(c.blurb)}</p>
          </div>
          <Ring done={c.done} total={c.total} label={t('{done}/{total} tasks done', { done: c.done, total: c.total })} />
        </div>
        <div className="card-foot">
          <span className="meta">
            {t('{n} modules', { n: c.modules.length })} · {duration(c.minutes, t)} · {t('{n} tasks', { n: c.total })}
          </span>
          <span className="card-status">{finished ? t('Complete ✓') : c.done ? t('Continue course →') : t('Open course →')}</span>
        </div>
      </a>
    );
  };
  const category = CATEGORIES.find((c) => c.id === view);
  if (category)
    return (
      <div className="home theme-knowvia">
        {head}
        <h1 className="page-title">{t(category.title)}</h1>
        <p className="page-lede">{t(category.blurb)}</p>
        <section className={`apps ${category.apps.length === 1 ? 'one-app' : ''}`} aria-label={t('Courses')}>
          {category.apps.map((id) => {
            const list = courses.filter((c) => c.app === id);
            return (
              <div key={id} className={`app-group theme-${id}`}>
                <h2 className="app-head">
                  <AppIcon app={id} />
                  {APPS.find((a) => a.id === id)!.name} <span>{t(list.length === 1 ? '1 course' : '{n} courses', { n: list.length })}</span>
                </h2>
                <div className="courses">{list.map((c, i) => card(c, list[i - 1]))}</div>
              </div>
            );
          })}
        </section>
        {footer}
      </div>
    );

  /* ------------------------------------------------------------ home page */
  const first = courses[0];
  return (
    <div className="home theme-knowvia">
      {head}
      <header className="hero home-hero">
        <div className="hero-text">
          <h1>{t('Practise Office skills by doing them.')}</h1>
          <p className="lede">
            {t('Hands-on Windows, Excel, Word, PowerPoint, Power BI, Power Apps and Power Automate practice in your browser, with real ribbons, keyboard shortcuts and dialogs. Every task checks itself and explains what went wrong.')}
          </p>
          <div className="row hero-cta">
            {last ? (
              <a className="btn on-dark" href={`#/${last.id}`}>
                {t('Continue: {module} →', { module: `${t(numLabel(last), { n: last.num })} · ${last.title}` })}
              </a>
            ) : (
              <a className="btn on-dark" href={`#/${first.id}`}>
                {t('Start with {course} →', { course: t(first.title) })}
              </a>
            )}
          </div>
        </div>
        <div className="hero-art" aria-hidden>
          <div className="art-card art-excel">
            <AppIcon app="excel" />
            <div className="art-grid">
              {Array.from({ length: 12 }, (_, i) => (
                <span key={i} className={i === 5 ? 'on' : ''} />
              ))}
            </div>
          </div>
          <div className="art-card art-word">
            <AppIcon app="word" />
            <div className="art-lines">
              <span />
              <span />
              <span />
              <span />
            </div>
          </div>
          <div className="art-tick">✓</div>
        </div>
      </header>

      <section className="cats" aria-label={t('Courses')}>
        {CATEGORIES.map((g) => {
          const list = courses.filter((c) => g.apps.includes(c.app));
          return (
            <div key={g.id} className="cat">
              <h2>
                <a href={`#/${g.id}`}>{t(g.title)}</a>
              </h2>
              <p>{t(g.blurb)}</p>
              <ul>
                {list.map((c) => (
                  <li key={c.id}>
                    <a className={`theme-${c.app}`} href={`#/${c.id}`}>
                      <AppIcon app={c.app} />
                      <span>{t(c.title)}</span>
                      {c.done > 0 && (
                        <b aria-label={t('{done}/{total} tasks done', { done: c.done, total: c.total })}>{c.done === c.total ? '✓' : `${Math.max(1, Math.floor((c.done / c.total) * 100))}%`}</b>
                      )}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </section>

      <section className="how-strip" aria-label={t('How it works')}>
        <h2>{t('How it works')}</h2>
        <ol className="how">
          <li>
            <strong>{t('Learn')}</strong>
            <span>{t('Short notes from the course, beside the practice')}</span>
          </li>
          <li>
            <strong>{t('Practise')}</strong>
            <span>{t('Real keyboard shortcuts, ribbons and dialogs')}</span>
          </li>
          <li>
            <strong>{t('Check')}</strong>
            <span>{t('Instant feedback, hints when you’re stuck')}</span>
          </li>
        </ol>
      </section>

      {footer}
    </div>
  );
}
