import { useT } from '../i18n/lang';
import type { Resets } from '../progress';

/** "Progress reset. Undo": shown after a reset until it is undone, dismissed or the page changes. */
export default function ResetNote({ resets, text }: { resets: Resets; text: string }) {
  const t = useT();
  if (!resets.undoable) return null;
  return (
    <div className="reset-note" role="status">
      <span>{t(text)}</span>
      <button type="button" className="ghost sm" onClick={resets.undoReset}>
        {t('Undo')}
      </button>
      <button type="button" className="reset-x" aria-label={t('Dismiss')} onClick={resets.dismissReset}>
        ×
      </button>
    </div>
  );
}
