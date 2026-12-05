import { useRef, useState } from 'react';
import { COURSE } from '../course';
import { localize } from '../i18n/course';
import LangSwitch from '../i18n/LangSwitch';
import { useLang, useT } from '../i18n/lang';
import { exportProgress, mergeProgress, taskKey, type Progress } from '../progress';

interface Props {
  progress: Progress;
  setLearner: (s: string) => void;
  replace: (p: Progress) => void;
}

export default function Home({ progress, setLearner, replace }: Props) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [note, setNote] = useState<string | null>(null);
  const lang = useLang();
  const t = useT();

  const stats = COURSE.map((en) => {
    const m = localize(en, lang);
    const done = m.tasks.filter((t) => progress.tasks[taskKey(m.id, t.id)]?.done).length;
    return { m, done, total: m.tasks.length };
  });
  const allTasks = stats.reduce((s, x) => s + x.total, 0);
  const allDone = stats.reduce((s, x) => s + x.done, 0);

  async function onImport(f: File) {
    try {
      const merged = mergeProgress(progress, JSON.parse(await f.text()));
      replace(merged);
      setNote(t('Progress imported. Tasks done in either copy are now ticked.'));
    } catch (e) {
      setNote(e instanceof Error ? e.message : t('That file could not be read.'));
    }
  }

  return (
    <div className="home">
      <header className="hero">
        <div className="hero-mark" aria-hidden>
          =SUM()
        </div>
        <LangSwitch />
        <h1>{t('Excel Basics Practice Lab')}</h1>
        <p className="lede">
          {t(
            'Hands-on practice for the Excel Basics digital training. Work in a spreadsheet grid right in your browser. Every task checks itself and explains what went wrong.',
          )}
        </p>
        <ol className="how">
          <li>
            <strong>{t('Learn')}</strong>
            <span>{t('Short notes from the course, beside the grid')}</span>
          </li>
          <li>
            <strong>{t('Practise')}</strong>
            <span>{t('Real keyboard shortcuts, fill handle and formulas')}</span>
          </li>
          <li>
            <strong>{t('Check')}</strong>
            <span>{t('Instant feedback, hints when you’re stuck')}</span>
          </li>
        </ol>
      </header>

      <section className="modules" aria-label={t('Modules')}>
        {stats.map(({ m, done, total }) => {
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
                  <div className="bar" aria-hidden>
                    <span style={{ width: `${total ? (done / total) * 100 : 0}%` }} />
                  </div>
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

      <section className="panel">
        <div className="panel-col">
          <h2>{t('Your progress')}</h2>
          <p className="big-stat">
            {allDone}
            <span>{t('/{n} tasks done', { n: allTasks })}</span>
          </p>
          <label className="field">
            <span>{t('Your name (added to exported progress)')}</span>
            <input value={progress.learner} onChange={(e) => setLearner(e.target.value)} placeholder={t('e.g. Kasun Perera')} />
          </label>
        </div>
        <div className="panel-col">
          <h2>{t('Save or move your progress')}</h2>
          <p>
            {t(
              'Progress is saved in this browser only. Export it to continue on another computer, or to send to your trainer. Clearing browser data removes it.',
            )}
          </p>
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
        </div>
      </section>

      <footer className="foot">
        {t(
          'Practice companion to the Excel Basics digital training. Not affiliated with Microsoft; Excel is a trademark of Microsoft Corporation.',
        )}
      </footer>
    </div>
  );
}
