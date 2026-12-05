import { setLang, useLang, useT, type Lang } from './lang';

const OPTIONS: [Lang, string, string][] = [
  ['en', 'English', 'English'],
  ['si', 'සිංහල', 'Sinhala'],
];

/** Two-way switch between English and Sinhala. Each label is written in its own language. */
export default function LangSwitch({ className = '' }: { className?: string }) {
  const lang = useLang();
  const t = useT();
  return (
    <div className={`lang-switch ${className}`} role="group" aria-label={t('Language')}>
      {OPTIONS.map(([l, label, en]) => (
        <button key={l} type="button" lang={l} aria-pressed={lang === l} title={en} onClick={() => setLang(l)}>
          {label}
        </button>
      ))}
    </div>
  );
}
