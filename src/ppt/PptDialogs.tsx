/**
 * PowerPoint's own dialogs and panes: File (backstage), Print with handouts, the picture and icon
 * pickers, Designer, the SmartArt text pane and the Speaker Coach report.
 */
import { useState } from 'react';
import { DismissRegular } from '@fluentui/react-icons';
import { Modal } from '../grid/Dialogs';
import { Msg } from '../i18n/Msg';
import { applyDesign, DESIGNS, ICONS, iconSrc, STOCK, type Deck, type Slide } from './model';
import SlideView from './SlideView';

function PaneHead({ title, onClose }: { title: string; onClose: () => void }) {
  return (
    <div className="wd-pane-head">
      <h3>{title}</h3>
      <button type="button" className="wd-pane-x" aria-label={`Close ${title}`} onClick={onClose}>
        <DismissRegular />
      </button>
    </div>
  );
}

/** File: the backstage view. */
export function PptBackstage({ name, cloud, mb, onClose, run }: { name: string; cloud: boolean; /** File size, in the desktop app */ mb?: number; onClose: () => void; run: (cmd: string, arg?: string) => void }) {
  const item = (label: string, cmd: string, arg?: string, sub?: string) => (
    <button
      type="button"
      className="wd-bs-item"
      onClick={() => {
        onClose();
        run(cmd, arg);
      }}
    >
      <b>{label}</b>
      {sub && <span>{sub}</span>}
    </button>
  );
  return (
    <div className="wd-backstage pp-backstage" role="dialog" aria-label="File" onKeyDown={(e) => e.key === 'Escape' && onClose()}>
      <nav className="wd-bs-nav">
        <button type="button" className="wd-bs-back" onClick={onClose} autoFocus>
          ← Back
        </button>
        <span>File</span>
      </nav>
      <div className="wd-bs-main">
        <h2>{name}</h2>
        <p className="wd-bs-loc">{cloud ? 'Saved to OneDrive – Personal · AutoSave on' : 'Saved in this browser only (not in OneDrive) · AutoSave off'}</p>
        <div className="wd-bs-grid">
          {item('New', 'later', 'New presentation|PowerPoint (File > New > Blank presentation, or a theme or template)', 'Blank presentation, theme or template')}
          {item('Save As', 'saveAs', undefined, 'Save a copy to OneDrive or this PC')}
          {item('Rename', 'rename', undefined, 'Change the file name')}
          {item('Export: Download as PDF', 'pdf', undefined, 'A read-only copy to send or print')}
          {mb !== undefined && item('Export: Create a Video', 'dlg', 'video', 'MP4 with timings, narration and animations')}
          {mb !== undefined && item('Export: Create Handouts', 'dlg', 'handouts', 'Slides and notes in an editable Word document')}
          {mb !== undefined && item('Info: Inspect Document', 'dlg', 'inspect', 'Find comments, notes and personal information')}
          {mb !== undefined && item('Info: Compress Media', 'dlg', 'compress', `The file is about ${mb} MB`)}
          {item('Print', 'print', undefined, 'Full page slides, notes pages or handouts')}
          {item('Share', 'share', undefined, 'Specific people, Can edit or Can view')}
          {item('Info: Version History', 'versions', undefined, 'View or restore earlier versions')}
          {mb === undefined && item('Open in Desktop App', 'later', 'Open in Desktop App|PowerPoint for the web', 'Same file, same place')}
        </div>
      </div>
    </div>
  );
}

export type PrintLayout = 'full' | 'notes' | 'handouts';

/** Print, with a preview of the first page. */
export function PptPrintDialog({ deck, onClose, onPrint }: { deck: Deck; onClose: () => void; onPrint: (layout: PrintLayout, per: number, printer: string) => void }) {
  const [layout, setLayout] = useState<PrintLayout>('full');
  const [per, setPer] = useState(3);
  const [printer, setPrinter] = useState('Office printer');
  const [done, setDone] = useState<string | null>(null);
  const slides = deck.slides.filter((s) => !s.hidden);
  const n = layout === 'handouts' ? per : 1;
  const pages = Math.ceil(slides.length / n);
  const first = slides.slice(0, n);
  return (
    <Modal
      title="Print"
      wide
      okLabel="Print"
      onClose={onClose}
      onSubmit={() => {
        onPrint(layout, layout === 'handouts' ? per : 1, printer);
        setDone(printer.includes('PDF') ? 'Practice only: no PDF was made. In PowerPoint, Print to PDF asks where to save it.' : 'Practice only: nothing was printed.');
      }}
    >
      <div className="pp-print">
        <div className="dlg-grid pp-print-opts">
          <label htmlFor="pp-printer">Printer:</label>
          <select id="pp-printer" value={printer} onChange={(e) => setPrinter(e.target.value)}>
            <option>Office printer</option>
            <option>Microsoft Print to PDF</option>
          </select>
          <label htmlFor="pp-layout">Layout:</label>
          <select id="pp-layout" value={layout} onChange={(e) => setLayout(e.target.value as PrintLayout)}>
            <option value="full">Full Page Slides</option>
            <option value="notes">Notes Pages</option>
            <option value="handouts">Handouts</option>
          </select>
          {layout === 'handouts' && (
            <>
              <label htmlFor="pp-per">Slides per page:</label>
              <select id="pp-per" value={per} onChange={(e) => setPer(Number(e.target.value))}>
                {[1, 2, 3, 4, 6].map((v) => (
                  <option key={v} value={v}>
                    {v} {v === 1 ? 'slide' : 'slides'}
                  </option>
                ))}
              </select>
            </>
          )}
          <span>Pages:</span>
          <span>
            {pages} {pages === 1 ? 'page' : 'pages'}
            {deck.slides.length > slides.length ? ' (hidden slides left out)' : ''}
          </span>
        </div>
        <div className={`pp-paper l-${layout} n-${n}`} aria-label="Print preview">
          {first.map((s) => (
            <div key={s.id} className="pp-paper-item">
              <SlideView deck={deck} slide={s} width={layout === 'handouts' ? (n >= 4 ? 96 : n === 3 ? 110 : 150) : 220} />
              {layout === 'notes' && <p className="pp-paper-notes">{s.notes || ' '}</p>}
              {layout === 'handouts' && n === 3 && (
                <div className="pp-paper-lines" aria-hidden>
                  {Array.from({ length: 5 }, (_, i) => (
                    <i key={i} />
                  ))}
                </div>
              )}
            </div>
          ))}
          <span className="pp-paper-n">Page 1 of {pages}</span>
        </div>
      </div>
      {done && <p className="dlg-note pass"><Msg t={done} /></p>}
    </Modal>
  );
}

/** Insert › Pictures (stock images) or Insert › Icons. */
export function PickDialog({ kind, logo, onClose, onInsert }: { kind: 'stock' | 'icon'; logo?: boolean; onClose: () => void; onInsert: (ids: string[]) => void }) {
  const items = kind === 'stock' ? Object.entries(STOCK).filter(([id]) => logo || !id.startsWith('logo')).map(([id, p]) => [id, p.label, p.src] as const) : Object.entries(ICONS).map(([id, p]) => [id, p.label, iconSrc(id)] as const);
  const [pick, setPick] = useState<string[]>([]);
  const toggle = (id: string) => setPick((p) => (p.includes(id) ? p.filter((x) => x !== id) : kind === 'stock' ? [id] : [...p, id]));
  return (
    <Modal
      title={kind === 'stock' ? 'Stock Images' : 'Icons'}
      wide
      onClose={onClose}
      okLabel={pick.length > 1 ? `Insert (${pick.length})` : 'Insert'}
      onSubmit={() => {
        if (!pick.length) return;
        onInsert(pick);
        onClose();
      }}
    >
      {kind === 'icon' && <p className="dlg-text">Pick one or more icons, then Insert.</p>}
      <div className={`wd-pics ${kind === 'icon' ? 'pp-icons' : ''}`} role="listbox" aria-multiselectable={kind === 'icon'} aria-label={kind === 'stock' ? 'Stock images' : 'Icons'}>
        {items.map(([id, label, src]) => (
          <button key={id} type="button" role="option" aria-selected={pick.includes(id)} className={pick.includes(id) ? 'on' : ''} onClick={() => toggle(id)} onDoubleClick={() => (onInsert([id]), onClose())}>
            <img src={src} alt="" />
            <span>{label}</span>
          </button>
        ))}
      </div>
    </Modal>
  );
}

/** Designer: layout ideas for the current slide. */
export function DesignerPane({ deck, slide, onPick, onClose }: { deck: Deck; slide: Slide; onPick: (id: string) => void; onClose: () => void }) {
  const fits = slide.layout === 'Title Slide' || slide.layout === 'Section Header';
  return (
    <aside className="wd-pane pp-designer" aria-label="Designer">
      <PaneHead title="Designer" onClose={onClose} />
      {fits ? (
        <>
          <p className="wd-pane-note">Click an idea to use it on this slide. Your text stays the same.</p>
          <div className="pp-ideas">
            {DESIGNS.map((d) => (
              <button key={d.id} type="button" className={`pp-idea ${slide.design === d.id ? 'on' : ''}`} aria-label={`Design idea: ${d.label}`} title={d.label} onClick={() => onPick(d.id)}>
                <SlideView deck={deck} slide={applyDesign(slide, d.id)} width={220} />
              </button>
            ))}
          </div>
        </>
      ) : (
        <p className="wd-pane-note">In this practice Designer has ideas for the title slide. Select slide 1 to see them. In PowerPoint, Designer also suggests layouts for slides with pictures, lists and dates.</p>
      )}
    </aside>
  );
}

/** The SmartArt text pane: one line per shape. */
export function SmartTextPane({ items, onChange, onClose }: { items: string[]; onChange: (items: string[]) => void; onClose: () => void }) {
  return (
    <aside className="wd-pane pp-smartpane" aria-label="SmartArt text">
      <PaneHead title="Type your text here" onClose={onClose} />
      <p className="wd-pane-note">One line for each shape. Enter adds a shape.</p>
      <textarea aria-label="SmartArt text" rows={8} value={items.join('\n')} onChange={(e) => onChange(e.target.value.split('\n'))} autoFocus />
    </aside>
  );
}

/** Speaker Coach's report after a rehearsal (a sample: nothing is recorded). */
export function CoachReport({ slides, secs, onClose }: { slides: number; secs: number; onClose: () => void }) {
  const mm = `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}`;
  return (
    <Modal title="Rehearsal Report" onClose={onClose} onSubmit={onClose} noCancel okLabel="Close">
      <p className="dlg-note practice">Practice: nothing was recorded. This is a sample report to show what Speaker Coach looks at.</p>
      <ul className="pp-coach-report">
        <li>
          <b>Time spent</b> {mm} on {slides} {slides === 1 ? 'slide' : 'slides'}
        </li>
        <li>
          <b>Pace</b> 168 words per minute. <span>A little fast: aim for 100–165.</span>
        </li>
        <li>
          <b>Filler words</b> “um” ×3, “basically” ×2. <span>Pause instead.</span>
        </li>
        <li>
          <b>Originality</b> You read the slide text on 1 slide. <span>Talk about the point; the slide is a prompt.</span>
        </li>
        <li>
          <b>Repetitive language</b> “So we” ×4.
        </li>
      </ul>
      <p className="dlg-text">Fix one thing, then rehearse again.</p>
    </Modal>
  );
}
