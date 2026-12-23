/**
 * A Word-style ribbon: the tabs and groups learners meet in Word for the web and desktop.
 * Commands this practice supports work; the few that don't sit in their real place and say so.
 */
import { useEffect, useRef, useState } from 'react';
import type React from 'react';
import {
  AccessibilityCheckmarkRegular,
  ArrowNextRegular,
  ArrowPreviousRegular,
  ArrowRedoRegular,
  ArrowSyncRegular,
  ArrowUndoRegular,
  BookOpenRegular,
  CheckmarkRegular,
  ClipboardPasteRegular,
  CommentAddRegular,
  CommentDismissRegular,
  CommentRegular,
  CopyRegular,
  CutRegular,
  DeleteRegular,
  DismissRegular,
  DocumentFooterRegular,
  DocumentHeaderRegular,
  DocumentMarginsRegular,
  DocumentPageBreakRegular,
  DocumentRegular,
  EditRegular,
  EmojiRegular,
  FontDecreaseRegular,
  FontIncreaseRegular,
  HighlightRegular,
  ImageAltTextRegular,
  ImageRegular,
  MicRegular,
  NavigationRegular,
  NumberSymbolRegular,
  OrientationRegular,
  PaintBrushRegular,
  ReadAloudRegular,
  ResizeImageRegular,
  SearchRegular,
  ShareRegular,
  TableDeleteColumnRegular,
  TableDeleteRowRegular,
  TableInsertColumnRegular,
  TableInsertRowRegular,
  TableRegular,
  TextAlignCenterRegular,
  TextAlignJustifyRegular,
  TextAlignLeftRegular,
  TextAlignRightRegular,
  TextBoldRegular,
  TextBulletListLtrRegular,
  TextBulletListSquareRegular,
  TextChangeCaseRegular,
  TextClearFormattingRegular,
  TextColorRegular,
  TextIndentDecreaseRegular,
  TextIndentIncreaseRegular,
  TextItalicRegular,
  TextLineSpacingRegular,
  TextNumberListLtrRegular,
  TextParagraphRegular,
  TextProofingToolsRegular,
  TextUnderlineRegular,
  TextWordCountRegular,
  TextWrapRegular,
  TranslateRegular,
  ZoomInRegular,
  ZoomOutRegular,
  CheckmarkSquareRegular,
  SquareRegular,
  CloudRegular,
} from '@fluentui/react-icons';
import { Btn, ColorBtn, Col, Group, MenuBtn, Row, SplitBig, keepFocus, placeMenu, useOutsideClose } from '../grid/Ribbon';
import type { Align, PageSetup, Style } from './model';

export interface WState {
  bold: boolean;
  italic: boolean;
  underline: boolean;
  style: Style | null;
  align: Align;
  list: 'bullet' | 'number' | null;
  font: string;
  size: number;
  after: number;
  line: number;
  marks: boolean;
  canUndo: boolean;
  canRedo: boolean;
  table: { header: boolean; banded: boolean; tstyle: string; repeat: boolean } | null;
  pic: { wrap: string; w: number } | null;
  track: boolean;
  nav: boolean;
  pane: string | null;
  page: PageSetup;
  zoom: number;
  painter: boolean;
  name: string;
  cloud: boolean;
  autosave: boolean;
  authors: string[];
  hasComments: boolean;
  /** The desktop app's extra state (intermediate course) */
  desktop?: {
    styles: string[];
    current: string;
    theme: string;
    numbered: boolean;
    section: { n: number; of: number; landscape: boolean; first: boolean; link: boolean };
    hf: null | 'header' | 'footer';
    codes: boolean;
    merge: { kind?: string; source: boolean; preview: string | null; at: number; of: number };
    markup: string;
    hideBy: string[];
    parts: string[];
    rec: string | null;
    noBreak: boolean;
    fit: boolean;
    lock: boolean;
    pos?: string;
  };
}

export type Run = (name: string, arg?: string) => void;

const TABS = ['File', 'Home', 'Insert', 'Layout', 'References', 'Review', 'View'] as const;
const DESKTOP_TABS = ['File', 'Home', 'Insert', 'Design', 'Layout', 'References', 'Mailings', 'Review', 'View', 'Developer'] as const;
type Tab = (typeof DESKTOP_TABS)[number] | 'Table Design' | 'Table Layout' | 'Picture Format' | 'Header & Footer';
const CTX_TABS: string[] = ['Table Design', 'Table Layout', 'Picture Format', 'Header & Footer'];

export const FONTS = ['Calibri', 'Aptos', 'Arial', 'Cambria', 'Georgia', 'Segoe UI', 'Times New Roman', 'Courier New', 'Comic Sans MS'];
export const SIZES = [8, 9, 10, 10.5, 11, 12, 14, 16, 18, 20, 24, 26, 28, 36, 48];
const HL = ['#FFFF00', '#00FF00', '#00FFFF', '#FF00FF', '#0000FF', '#FF0000', '#D9D9D9', '#FFC000'];
const FONT_COLORS = ['#C00000', '#FF0000', '#0070C0', '#1E7145', '#7030A0', '#000000', '#7F7F7F', '#ED7D31'];
const STYLES: { name: Style; key: string; cls: string }[] = [
  { name: 'Normal', key: 'Ctrl + Shift + N', cls: 'st-normal' },
  { name: 'Title', key: '', cls: 'st-title' },
  { name: 'Heading 1', key: 'Ctrl + Alt + 1', cls: 'st-h1' },
  { name: 'Heading 2', key: 'Ctrl + Alt + 2', cls: 'st-h2' },
];

/** Commands the Search box knows, with words people type to find them. */
export const SEARCH: { label: string; words: string; cmd: string; arg?: string }[] = [
  { label: 'Word Count', words: 'word count words characters statistics', cmd: 'wordCount' },
  { label: 'Page Numbers', words: 'page numbers numbering footer', cmd: 'pageNumbers' },
  { label: 'Table of Contents', words: 'table of contents toc contents index', cmd: 'tocInsert' },
  { label: 'Update Table', words: 'update table of contents toc', cmd: 'tocUpdate' },
  { label: 'Find', words: 'find search navigation', cmd: 'find' },
  { label: 'Replace', words: 'replace find and replace', cmd: 'replace' },
  { label: 'Read Aloud', words: 'read aloud speak listen', cmd: 'readAloud' },
  { label: 'Track Changes', words: 'track changes reviewing revisions', cmd: 'track' },
  { label: 'Check Accessibility', words: 'check accessibility alt text', cmd: 'accessibility' },
  { label: 'Editor', words: 'editor spelling grammar proofing spell check', cmd: 'editor' },
  { label: 'Navigation Pane', words: 'navigation pane headings', cmd: 'nav' },
  { label: 'Show/Hide ¶', words: 'show hide paragraph marks pilcrow formatting marks', cmd: 'marks' },
  { label: 'Page Break', words: 'page break new page', cmd: 'pageBreak' },
  { label: 'Insert Table', words: 'table insert grid', cmd: 'tablePick' },
  { label: 'Stock Images', words: 'pictures images photos stock insert picture', cmd: 'pictures' },
  { label: 'Icons', words: 'icons symbols', cmd: 'icons' },
  { label: 'Header', words: 'header top of page', cmd: 'header' },
  { label: 'Footer', words: 'footer bottom of page', cmd: 'footer' },
  { label: 'Margins', words: 'margins page setup', cmd: 'tab', arg: 'Layout' },
  { label: 'Size (paper)', words: 'size paper a4 letter page setup', cmd: 'tab', arg: 'Layout' },
  { label: 'Orientation', words: 'orientation landscape portrait', cmd: 'tab', arg: 'Layout' },
  { label: 'New Comment', words: 'comment new comment', cmd: 'comment' },
  { label: 'Share', words: 'share send link', cmd: 'share' },
  { label: 'Download as PDF', words: 'pdf export download save as pdf', cmd: 'pdf' },
  { label: 'Print', words: 'print printer', cmd: 'print' },
  { label: 'Save As', words: 'save as onedrive save copy', cmd: 'file', arg: 'saveas' },
  { label: 'Rename', words: 'rename file name', cmd: 'file', arg: 'rename' },
  { label: 'Version History', words: 'version history restore earlier', cmd: 'versions' },
  { label: 'Clear All Formatting', words: 'clear formatting remove formatting', cmd: 'clearAll' },
  { label: 'Change Case', words: 'change case upper lower capitals', cmd: 'case' },
  { label: 'Format Painter', words: 'format painter copy formatting', cmd: 'painter' },
];

function SearchBox({ run }: { run: Run }) {
  const [q, setQ] = useState('');
  const [open, setOpen] = useState(false);
  const ref = useOutsideClose(open, () => setOpen(false));
  const words = q.toLowerCase().trim().split(/\s+/).filter(Boolean);
  const hits = words.length ? SEARCH.filter((c) => words.every((w) => c.words.includes(w) || c.label.toLowerCase().includes(w))).slice(0, 6) : [];
  const go = (c: (typeof SEARCH)[number]) => {
    setOpen(false);
    setQ('');
    run('search', c.label);
    run(c.cmd, c.arg);
  };
  return (
    <div className="wd-search" ref={ref}>
      <SearchRegular />
      <input
        value={q}
        placeholder="Search (Alt + Q)"
        aria-label="Search for commands"
        data-wd-search
        onChange={(e) => {
          setQ(e.target.value);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && hits[0]) {
            e.preventDefault();
            go(hits[0]);
          }
          if (e.key === 'Escape') {
            setOpen(false);
            (e.target as HTMLInputElement).blur();
          }
        }}
      />
      {open && words.length > 0 && (
        <div className="rb-menu wd-search-menu" role="menu">
          <div className="rb-menu-head">Actions</div>
          {hits.length ? (
            hits.map((c) => (
              <button key={c.label} type="button" role="menuitem" onMouseDown={keepFocus} onClick={() => go(c)}>
                <span className="rb-ico">
                  <SearchRegular />
                </span>
                <span>{c.label}</span>
              </button>
            ))
          ) : (
            <div className="wd-search-none">No commands match “{q}”. Try other words.</div>
          )}
        </div>
      )}
    </div>
  );
}

/** A style in the gallery, with Word's right-click menu in the desktop practice. */
function StyleBtn({ name, tip, cls, on, desktop, run }: { name: string; tip: string; cls: string; on: boolean; desktop: boolean; run: Run }) {
  const [menu, setMenu] = useState(false);
  const ref = useOutsideClose(menu, () => setMenu(false));
  const pick = (cmd: string, arg: string) => () => {
    setMenu(false);
    run(cmd, arg);
  };
  return (
    <div className="rb-menu-wrap" ref={ref}>
      <button
        type="button"
        role="option"
        aria-selected={on}
        className={`wd-style ${cls} ${on ? 'on' : ''}`}
        title={desktop ? `${tip}\nRight-click: Modify, Update to Match Selection` : tip}
        onMouseDown={keepFocus}
        onClick={() => run('style', name)}
        onContextMenu={(e) => {
          if (!desktop) return;
          e.preventDefault();
          setMenu(true);
        }}
      >
        <span className="wd-style-a">AaBbCc</span>
        <span className="wd-style-n">{name}</span>
      </button>
      {menu && (
        <div className="rb-menu" role="menu" ref={placeMenu}>
          <button type="button" role="menuitem" onMouseDown={keepFocus} onClick={pick('styleMatch', name)}>
            Update {name} to Match Selection
          </button>
          <button type="button" role="menuitem" onMouseDown={keepFocus} onClick={pick('dlg', `style|${name}`)}>
            Modify…
          </button>
        </div>
      )}
    </div>
  );
}

function TableGridBtn({ run, big, desktop }: { run: Run; big: boolean; desktop?: boolean }) {
  const [open, setOpen] = useState(false);
  const [hover, setHover] = useState<[number, number]>([0, 0]);
  const ref = useOutsideClose(open, () => setOpen(false));
  return (
    <div className="rb-menu-wrap" ref={ref}>
      <button
        type="button"
        className={`rb-btn ${big ? 'big' : 'small'} ${open ? 'on' : ''}`}
        title={'Table\nDrag over the grid to pick columns × rows.'}
        aria-label="Table"
        aria-expanded={open}
        data-wd-table
        onMouseDown={keepFocus}
        onClick={() => setOpen((o) => !o)}
      >
        <span className="rb-ico">
          <TableRegular />
        </span>
        <span className="rb-label">Table</span>
      </button>
      {open && (
        <div className="rb-menu wd-tgrid" role="menu" ref={placeMenu}>
          <div className="rb-menu-head">{hover[0] ? `${hover[1]} × ${hover[0]} Table` : 'Insert Table'}</div>
          <div className="wd-tgrid-cells" onMouseLeave={() => setHover([0, 0])}>
            {Array.from({ length: 8 }, (_, r) =>
              Array.from({ length: 10 }, (_, c) => (
                <button
                  key={`${r},${c}`}
                  type="button"
                  aria-label={`${c + 1} × ${r + 1} table`}
                  className={r < hover[0] && c < hover[1] ? 'on' : ''}
                  onMouseEnter={() => setHover([r + 1, c + 1])}
                  onMouseDown={keepFocus}
                  onClick={() => {
                    setOpen(false);
                    run('table', `${r + 1}x${c + 1}`);
                  }}
                />
              )),
            )}
          </div>
          {desktop && (
            <button
              type="button"
              role="menuitem"
              onMouseDown={keepFocus}
              onClick={() => {
                setOpen(false);
                run('textToTable');
              }}
            >
              Convert Text to Table…
            </button>
          )}
        </div>
      )}
    </div>
  );
}

export default function WordRibbon({ s, run, title, tab, setTab }: { s: WState; run: Run; title: string; tab: string; setTab: (t: string) => void }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const [compact, setCompact] = useState(false);
  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setCompact(el.clientWidth < 1280));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const dt = s.desktop;
  const tabs = dt ? DESKTOP_TABS : TABS;
  const ctxTabs: Tab[] = [...(dt?.hf ? (['Header & Footer'] as Tab[]) : []), ...(s.table ? (['Table Design', 'Table Layout'] as Tab[]) : []), ...(s.pic ? (['Picture Format'] as Tab[]) : [])];
  const shown: Tab = CTX_TABS.includes(tab) && !ctxTabs.includes(tab as Tab) ? 'Home' : (tab as Tab);

  const later = (f: string, w: string) => run('later', `${f}|${w}`);
  const L = (label: string, icon: React.ReactNode, where = 'the desktop app', big = false) => (
    <Btn label={label} icon={icon} tip={label} big={big && !compact} showLabel={big || compact} later={where} later_fn={later} app="Word" />
  );
  const B = (label: string, icon: React.ReactNode, tip: string, cmd: string, arg?: string, on?: boolean) => (
    <Btn big={!compact} showLabel label={label} icon={icon} tip={tip} onClick={() => run(cmd, arg)} on={on} />
  );
  const S = (label: string, icon: React.ReactNode, tip: string, cmd: string, arg?: string, on?: boolean, showLabel = false) => (
    <Btn label={label} icon={icon} tip={tip} onClick={() => run(cmd, arg)} on={on} showLabel={showLabel} />
  );
  const check = (label: string, on: boolean, cmd: string, tip = label) => (
    <button type="button" className="rb-check" onMouseDown={keepFocus} onClick={() => run(cmd)} aria-pressed={on} title={tip}>
      {on ? <CheckmarkSquareRegular /> : <SquareRegular />} {label}
    </button>
  );

  const quickParts = () => (
    <MenuBtn
      big={!compact}
      icon={<TextBulletListSquareRegular />}
      label="Quick Parts"
      tip={'Quick Parts\nFields and saved pieces of text.'}
      items={[
        { label: 'Field', heading: true },
        { label: 'Date', hint: '{ DATE }', onClick: () => run('field', 'date') },
        { label: 'FileName', hint: '{ FILENAME }', onClick: () => run('field', 'filename') },
        { label: 'StyleRef: Heading 1', hint: '{ STYLEREF }', onClick: () => run('field', 'styleref') },
        { label: 'Page', hint: '{ PAGE }', onClick: () => run('field', 'page') },
        { label: 'NumPages', hint: '{ NUMPAGES }', onClick: () => run('field', 'pages') },
        { label: 'Gallery', heading: true },
        ...(s.desktop?.parts ?? []).map((n) => ({ label: n, onClick: () => run('qpInsert', n) })),
        { label: 'Save Selection to Quick Part Gallery…', onClick: () => run('dlg', 'quickPart') },
      ]}
    />
  );

  let body: React.ReactNode = null;
  switch (shown) {
    case 'Home':
      body = (
        <>
          <Group name="Clipboard">
            <SplitBig
              icon={<ClipboardPasteRegular />}
              label="Paste"
              tip={'Paste (Ctrl + V)\nAfter pasting, pick how the text should look.'}
              onClick={() => run('paste')}
              items={[
                { label: 'Keep Source Formatting (K)', icon: <ClipboardPasteRegular />, onClick: () => run('paste', 'keep') },
                { label: 'Merge Formatting (M)', icon: <ClipboardPasteRegular />, onClick: () => run('paste', 'merge') },
                { label: 'Keep Text Only (T)', icon: <ClipboardPasteRegular />, hint: 'Ctrl + Shift + V', onClick: () => run('paste', 'text') },
              ]}
            />
            <Col>
              {S('Cut', <CutRegular />, 'Cut (Ctrl + X)', 'cut', undefined, undefined, !compact)}
              {S('Copy', <CopyRegular />, 'Copy (Ctrl + C)', 'copy', undefined, undefined, !compact)}
              {S('Format Painter', <PaintBrushRegular />, 'Format Painter\nCopies a look, not text. Click once to paint once; double-click to keep painting; Esc to stop.', 'painter', undefined, s.painter, !compact)}
            </Col>
          </Group>
          <Group name="Font">
            <Col>
              <Row>
                <select
                  className="wd-font"
                  aria-label="Font"
                  title="Font"
                  value={FONTS.includes(s.font) ? s.font : ''}
                  onChange={(e) => run('font', e.target.value)}
                >
                  {!FONTS.includes(s.font) && <option value="">{s.font}</option>}
                  {FONTS.map((f) => (
                    <option key={f} value={f} style={{ fontFamily: f }}>
                      {f}
                    </option>
                  ))}
                </select>
                <select className="wd-size" aria-label="Font Size" title="Font Size" value={String(s.size)} onChange={(e) => run('size', e.target.value)}>
                  {!SIZES.includes(s.size) && <option value={String(s.size)}>{s.size}</option>}
                  {SIZES.map((z) => (
                    <option key={z} value={String(z)}>
                      {z}
                    </option>
                  ))}
                </select>
                {S('Grow Font', <FontIncreaseRegular />, 'Increase Font Size (Ctrl + ])', 'grow')}
                {S('Shrink Font', <FontDecreaseRegular />, 'Decrease Font Size (Ctrl + [)', 'shrink')}
                <MenuBtn
                  icon={<TextChangeCaseRegular />}
                  label=""
                  tip={'Change Case (Shift + F3)'}
                  items={[
                    { label: 'Sentence case.', onClick: () => run('case', 'sentence') },
                    { label: 'lowercase', onClick: () => run('case', 'lower') },
                    { label: 'UPPERCASE', onClick: () => run('case', 'upper') },
                    { label: 'Capitalize Each Word', onClick: () => run('case', 'title') },
                  ]}
                />
                {S('Clear All Formatting', <TextClearFormattingRegular />, 'Clear All Formatting\nBack to plain Normal text. For text only: Ctrl + Space.', 'clearAll')}
              </Row>
              <Row>
                {S('Bold', <TextBoldRegular />, 'Bold (Ctrl + B)', 'bold', undefined, s.bold)}
                {S('Italic', <TextItalicRegular />, 'Italic (Ctrl + I)', 'italic', undefined, s.italic)}
                {S('Underline', <TextUnderlineRegular />, 'Underline (Ctrl + U)', 'underline', undefined, s.underline)}
                <ColorBtn icon={<HighlightRegular />} label="Text Highlight Color" tip={'Text Highlight Color\nMark draft notes. Remove before sending.'} noneLabel="No Color" colors={HL} initial="#FFFF00" apply={(c) => run('highlight', c ?? '')} />
                <ColorBtn icon={<TextColorRegular />} label="Font Color" tip="Font Color" colors={FONT_COLORS} initial="#C00000" apply={(c) => run('color', c ?? '')} />
              </Row>
            </Col>
          </Group>
          <Group name="Paragraph">
            <Col>
              <Row>
                {S('Bullets', <TextBulletListLtrRegular />, 'Bullets\nOr type - and a space at the start of a line.', 'list', 'bullet', s.list === 'bullet')}
                {S('Numbering', <TextNumberListLtrRegular />, 'Numbering\nOr type 1. and a space at the start of a line.', 'list', 'number', s.list === 'number')}
                {dt && (
                  <MenuBtn
                    icon={<TextNumberListLtrRegular />}
                    label="1.1"
                    tip="Multilevel List"
                    items={[
                      { label: '1 Heading 1, 1.1 Heading 2', checked: dt.numbered, onClick: () => run('numbering') },
                      { label: 'Define New Multilevel List…', onClick: () => run('later', 'Define New Multilevel List|Word (Home > Multilevel List)') },
                    ]}
                  />
                )}
                {S('Decrease Indent', <TextIndentDecreaseRegular />, 'Decrease Indent (Shift + Tab in a list)', 'outdent')}
                {S('Increase Indent', <TextIndentIncreaseRegular />, 'Increase Indent (Tab in a list)', 'indent')}
                {S('Show/Hide ¶', <TextParagraphRegular />, 'Show/Hide ¶ (Ctrl + Shift + 8)\nShows paragraph marks and spaces.', 'marks', undefined, s.marks)}
              </Row>
              <Row>
                {S('Align Left', <TextAlignLeftRegular />, 'Align Left (Ctrl + L)', 'align', 'left', s.align === 'left')}
                {S('Center', <TextAlignCenterRegular />, 'Center (Ctrl + E)', 'align', 'center', s.align === 'center')}
                {S('Align Right', <TextAlignRightRegular />, 'Align Right (Ctrl + R)', 'align', 'right', s.align === 'right')}
                {S('Justify', <TextAlignJustifyRegular />, 'Justify (Ctrl + J)', 'align', 'justify', s.align === 'justify')}
                <MenuBtn
                  icon={<TextLineSpacingRegular />}
                  label=""
                  tip={'Line and Paragraph Spacing'}
                  items={[
                    ...['1.0', '1.15', '1.5', '2.0'].map((v) => ({ label: v, checked: Math.abs(s.line - Number(v)) < 0.01, onClick: () => run('line', v) })),
                    { label: 'Spacing after', heading: true },
                    { label: 'Add Space After Paragraph (6 pt)', checked: s.after === 6, onClick: () => run('after', '6') },
                    { label: 'Remove Space After Paragraph', checked: !s.after, onClick: () => run('after', '0') },
                  ]}
                />
              </Row>
            </Col>
          </Group>
          <Group name="Styles">
            <div className="wd-styles" role="listbox" aria-label="Styles">
              {STYLES.map((st) => (
                <StyleBtn key={st.name} name={st.name} cls={st.cls} tip={`${st.name}${st.key ? ` (${st.key})` : ''}`} on={(dt?.current ?? s.style) === st.name} desktop={!!dt} run={run} />
              ))}
              {dt?.styles.map((n) => <StyleBtn key={n} name={n} cls="st-normal" tip={n} on={dt.current === n} desktop run={run} />)}
            </div>
            {dt && S('Styles Pane', <TextParagraphRegular />, 'Styles pane (Ctrl + Alt + Shift + S)\nModify styles and make new ones.', 'pane', 'styles', s.pane === 'styles', true)}
          </Group>
          <Group name="Editing">
            <Col>
              {S('Find', <SearchRegular />, 'Find (Ctrl + F)', 'find', undefined, undefined, true)}
              {S('Replace', <ArrowSyncRegular />, 'Replace (Ctrl + H)', 'replace', undefined, undefined, true)}
              {S('Select All', <CheckmarkRegular />, 'Select All (Ctrl + A)', 'selectAll', undefined, undefined, true)}
            </Col>
          </Group>
          <Group name="Voice">{L('Dictate', <MicRegular />, 'Word with a microphone (Home > Dictate)', true)}</Group>
          <Group name="Editor">{B('Editor', <TextProofingToolsRegular />, 'Editor\nChecks spelling and grammar in the whole document.', 'editor', undefined, s.pane === 'editor')}</Group>
        </>
      );
      break;
    case 'Insert':
      body = (
        <>
          <Group name="Pages">
            {L('Cover Page', <DocumentRegular />, 'the desktop app', true)}
            {B('Page Break', <DocumentPageBreakRegular />, 'Page Break (Ctrl + Enter)\nStart a new page cleanly.', 'pageBreak')}
          </Group>
          <Group name="Tables">
            <TableGridBtn run={run} big={!compact} desktop={!!dt} />
          </Group>
          <Group name="Illustrations">
            <MenuBtn
              big={!compact}
              icon={<ImageRegular />}
              label="Pictures"
              tip="Pictures"
              items={[
                { label: 'This Device…', title: 'Not in this practice: use Stock Images.', onClick: () => run('later', 'Pictures from This Device|Word (practice: use Stock Images)') },
                { label: 'Stock Images…', onClick: () => run('pictures') },
                { label: 'Online Pictures…', onClick: () => run('later', 'Online Pictures|Word (practice: use Stock Images)') },
              ]}
            />
            {B('Icons', <EmojiRegular />, 'Icons\nSimple pictures that scale without blurring.', 'icons')}
            {L('SmartArt', <TextBulletListSquareRegular />, 'the desktop app', true)}
          </Group>
          <Group name="Comments">{B('Comment', <CommentAddRegular />, 'New Comment (Ctrl + Alt + M)', 'comment')}</Group>
          <Group name="Header & Footer">
            {B('Header', <DocumentHeaderRegular />, 'Header\nOr double-click the top margin.', 'header')}
            {B('Footer', <DocumentFooterRegular />, 'Footer\nOr double-click the bottom margin.', 'footer')}
            <MenuBtn
              big={!compact}
              icon={<NumberSymbolRegular />}
              label="Page Number"
              tip="Page Numbers"
              items={[
                { label: 'Bottom of Page', heading: true },
                { label: 'Page X of Y (Bottom)', onClick: () => run('pageNumbers', 'xofy') },
                { label: 'Plain Number (Bottom)', onClick: () => run('pageNumbers', 'plain') },
                { label: 'Remove Page Numbers', onClick: () => run('pageNumbers', 'remove') },
                ...(dt ? [{ label: 'Format Page Numbers…', onClick: () => run('dlg', 'pageFmt') }] : []),
              ]}
            />
          </Group>
          {dt && <Group name="Text">{quickParts()}</Group>}
        </>
      );
      break;
    case 'Layout':
      body = (
        <>
          <Group name="Page Setup">
            <MenuBtn
              big={!compact}
              icon={<DocumentMarginsRegular />}
              label="Margins"
              tip="Margins"
              items={[
                { label: 'Normal', hint: '2.54 cm all round', checked: s.page.margins === 'normal', onClick: () => run('margins', 'normal') },
                { label: 'Narrow', hint: '1.27 cm', checked: s.page.margins === 'narrow', onClick: () => run('margins', 'narrow') },
                { label: 'Wide', hint: '5.08 cm left and right', checked: s.page.margins === 'wide', onClick: () => run('margins', 'wide') },
              ]}
            />
            <MenuBtn
              big={!compact}
              icon={<OrientationRegular />}
              label="Orientation"
              tip="Orientation"
              items={[
                { label: 'Portrait', checked: !(dt ? dt.section.landscape : s.page.landscape), onClick: () => run(dt ? 'secLandscape' : 'orientation', 'portrait') },
                { label: 'Landscape', checked: dt ? dt.section.landscape : s.page.landscape, onClick: () => run(dt ? 'secLandscape' : 'orientation', 'landscape') },
              ]}
            />
            <MenuBtn
              big={!compact}
              icon={<DocumentRegular />}
              label="Size"
              tip="Size"
              items={[
                { label: 'Letter', hint: '21.59 cm × 27.94 cm', checked: s.page.size === 'Letter', onClick: () => run('pageSize', 'Letter') },
                { label: 'A4', hint: '21 cm × 29.7 cm', checked: s.page.size === 'A4', onClick: () => run('pageSize', 'A4') },
              ]}
            />
            <MenuBtn
              big={!compact}
              icon={<DocumentPageBreakRegular />}
              label="Breaks"
              tip="Breaks"
              items={[
                { label: 'Page', hint: 'Ctrl + Enter', onClick: () => run('pageBreak') },
                ...(dt
                  ? [
                      { label: 'Column', hint: 'Ctrl + Shift + Enter', onClick: () => run('secBreak', 'col') },
                      { label: 'Section Breaks', heading: true },
                      { label: 'Next Page', hint: 'New section on a new page', onClick: () => run('secBreak', 'next') },
                      { label: 'Continuous', hint: 'New section on the same page', onClick: () => run('secBreak', 'cont') },
                    ]
                  : [{ label: 'Section Breaks (desktop app)', onClick: () => run('later', 'Section Breaks|the desktop app') }]),
              ]}
            />
          </Group>
          <Group name="Paragraph">
            <div className="wd-spacing">
              <label>
                <span>Indent left</span>
                <input type="number" min={0} max={10} step={1} value={0} readOnly aria-label="Indent left (use Increase Indent)" onClick={() => run('indent')} title="Use Increase / Decrease Indent" />
              </label>
              <label>
                <span>Spacing after</span>
                <select aria-label="Spacing after (pt)" value={String(s.after)} onChange={(e) => run('after', e.target.value)}>
                  {[0, 6, 8, 10, 12, 18, 24].map((v) => (
                    <option key={v} value={String(v)}>
                      {v} pt
                    </option>
                  ))}
                  {![0, 6, 8, 10, 12, 18, 24].includes(s.after) && <option value={String(s.after)}>{s.after} pt</option>}
                </select>
              </label>
            </div>
          </Group>
          <Group name="Arrange">
            <MenuBtn
              big={!compact}
              icon={<TextWrapRegular />}
              label="Wrap Text"
              tip={'Wrap Text\nSelect a picture first.'}
              items={[
                { label: 'In Line with Text', checked: s.pic?.wrap === 'inline', disabled: !s.pic, onClick: () => run('wrap', 'inline') },
                { label: 'Square', checked: s.pic?.wrap === 'square', disabled: !s.pic, onClick: () => run('wrap', 'square') },
                { label: 'Top and Bottom', checked: s.pic?.wrap === 'topBottom', disabled: !s.pic, onClick: () => run('wrap', 'topBottom') },
              ]}
            />
          </Group>
        </>
      );
      break;
    case 'References':
      body = (
        <>
          <Group name="Table of Contents">
            <MenuBtn
              big={!compact}
              icon={<BookOpenRegular />}
              label="Table of Contents"
              tip={'Table of Contents\nBuilt from your Heading styles.'}
              items={[
                { label: 'Automatic Table', onClick: () => run('tocInsert') },
                ...(dt ? [{ label: 'Custom Table of Contents…', onClick: () => run('dlg', 'toc') }] : []),
                { label: 'Remove Table of Contents', onClick: () => run('tocRemove') },
              ]}
            />
            {S('Update Table', <ArrowSyncRegular />, 'Update Table\nBring the contents up to date after you change headings.', 'tocUpdate', undefined, undefined, true)}
          </Group>
          {dt && (
            <>
              <Group name="Footnotes">{B('Insert Footnote', <NumberSymbolRegular />, 'Insert Footnote (Ctrl + Alt + F)\nNumbered for you, and moves with its text.', 'dlg', 'footnote')}</Group>
              <Group name="Captions">
                {B('Insert Caption', <ImageAltTextRegular />, 'Insert Caption\nNumbers tables and figures for you.', 'dlg', 'caption')}
                <Col>
                  <MenuBtn
                    icon={<TextBulletListLtrRegular />}
                    label="Insert Table of Figures"
                    tip={'Insert Table of Figures\nA list of every table or figure caption.'}
                    items={[
                      { label: 'List of Tables', onClick: () => run('tocInsert', 'Table') },
                      { label: 'List of Figures', onClick: () => run('tocInsert', 'Figure') },
                    ]}
                  />
                  {S('Cross-reference', <ArrowNextRegular />, 'Cross-reference\nPoint to a caption by its number.', 'dlg', 'xref', undefined, true)}
                  {S('Update All Fields', <ArrowSyncRegular />, 'Update All Fields\nThe same as Ctrl + A, then F9.', 'updateFields', 'all', undefined, true)}
                </Col>
              </Group>
              <Group name="Citations & Bibliography">{L('Insert Citation', <BookOpenRegular />, 'Word (References > Insert Citation)', true)}</Group>
            </>
          )}
          {!dt && <Group name="Footnotes">{L('Insert Footnote', <NumberSymbolRegular />, 'a later version of this practice', true)}</Group>}
          {!dt && <Group name="Citations & Bibliography">{L('Insert Citation', <BookOpenRegular />, 'a later version of this practice', true)}</Group>}
        </>
      );
      break;
    case 'Review':
      body = (
        <>
          <Group name="Proofing">
            {B('Editor', <TextProofingToolsRegular />, 'Editor\nSpelling and grammar for the whole document.', 'editor', undefined, s.pane === 'editor')}
            <Col>
              {S('Thesaurus', <BookOpenRegular />, 'Thesaurus (Shift + F7)', 'later', 'Thesaurus|Word (right-click a word > Synonyms)', undefined, true)}
              {S('Word Count', <TextWordCountRegular />, 'Word Count', 'wordCount', undefined, undefined, true)}
            </Col>
          </Group>
          <Group name="Speech">{B('Read Aloud', <ReadAloudRegular />, 'Read Aloud\nHear your text: the easiest way to catch mistakes.', 'readAloud')}</Group>
          <Group name="Accessibility">{B('Check Accessibility', <AccessibilityCheckmarkRegular />, 'Check Accessibility\nFinds missing alt text and other problems.', 'accessibility', undefined, s.pane === 'access')}</Group>
          <Group name="Language">{L('Translate', <TranslateRegular />, 'Word (Review > Translate)', true)}</Group>
          <Group name="Comments">
            {B('New Comment', <CommentAddRegular />, 'New Comment (Ctrl + Alt + M)', 'comment')}
            <Col>
              {S('Delete', <CommentDismissRegular />, 'Delete Comment', 'commentDelete', undefined, undefined, true)}
              {S('Previous', <ArrowPreviousRegular />, 'Previous Comment', 'commentNav', 'prev', undefined, true)}
              {S('Next', <ArrowNextRegular />, 'Next Comment', 'commentNav', 'next', undefined, true)}
            </Col>
            {B('Show Comments', <CommentRegular />, 'Show Comments', 'pane', 'comments', s.pane === 'comments')}
          </Group>
          <Group name="Tracking">{B('Track Changes', <EditRegular />, 'Track Changes\nEvery edit is marked so the author can accept or reject it.', 'track', undefined, s.track)}
            {dt && (
              <Col>
                <MenuBtn
                  icon={<ReadAloudRegular />}
                  label={dt.markup === 'all' ? 'All Markup' : dt.markup === 'simple' ? 'Simple Markup' : 'No Markup'}
                  tip="Display for Review"
                  items={[
                    { label: 'Simple Markup', checked: dt.markup === 'simple', onClick: () => run('markup', 'simple') },
                    { label: 'All Markup', checked: dt.markup === 'all', onClick: () => run('markup', 'all') },
                    { label: 'No Markup', checked: dt.markup === 'none', onClick: () => run('markup', 'none') },
                  ]}
                />
                <MenuBtn
                  icon={<CommentRegular />}
                  label="Show Markup"
                  tip={'Show Markup\nPick whose changes you see.'}
                  items={[
                    { label: 'Specific People', heading: true },
                    { label: 'All Reviewers', checked: !dt.hideBy.length, onClick: () => run('markupBy', 'all') },
                    ...s.authors.map((a) => ({ label: a, checked: !dt.hideBy.includes(a), onClick: () => run('markupBy', a) })),
                  ]}
                />
              </Col>
            )}
          </Group>
          <Group name="Changes">
            <MenuBtn
              big={!compact}
              icon={<CheckmarkRegular />}
              label="Accept"
              tip="Accept"
              items={[
                { label: 'Accept This Change', onClick: () => run('accept', 'one') },
                { label: 'Accept All Changes', onClick: () => run('accept', 'all') },
                { label: 'Accept All Changes and Stop Tracking', onClick: () => run('accept', 'allStop') },
                ...(dt ? [{ label: 'Accept All Changes Shown', onClick: () => run('accept', 'shown') }] : s.authors).map((a) => typeof a !== 'string' ? a : ({ label: `Accept All Changes by ${a}`, onClick: () => run('accept', `by:${a}`) })),
              ]}
            />
            <MenuBtn
              big={!compact}
              icon={<DismissRegular />}
              label="Reject"
              tip="Reject"
              items={[
                { label: 'Reject This Change', onClick: () => run('reject', 'one') },
                { label: 'Reject All Changes', onClick: () => run('reject', 'all') },
                ...(dt ? [{ label: 'Reject All Changes Shown', onClick: () => run('reject', 'shown') }] : s.authors).map((a) => typeof a !== 'string' ? a : ({ label: `Reject All Changes by ${a}`, onClick: () => run('reject', `by:${a}`) })),
              ]}
            />
            <Col>
              {S('Previous', <ArrowPreviousRegular />, 'Previous Change', 'changeNav', 'prev', undefined, true)}
              {S('Next', <ArrowNextRegular />, 'Next Change', 'changeNav', 'next', undefined, true)}
            </Col>
          </Group>
          {dt && <Group name="Compare">{B('Compare', <DocumentRegular />, 'Compare\nMark every difference between two versions.', 'dlg', 'compare')}</Group>}
          {dt && <Group name="Protect">{B('Restrict Editing', <SquareRegular />, 'Restrict Editing\nChoose what other people may change.', 'pane', 'protect', s.pane === 'protect')}</Group>}
        </>
      );
      break;
    case 'View':
      body = (
        <>
          <Group name="Views">
            {L('Read Mode', <BookOpenRegular />, 'Word', true)}
            {B('Print Layout', <DocumentRegular />, 'Print Layout', 'noop', undefined, true)}
            {L('Web Layout', <DocumentRegular />, 'Word', true)}
          </Group>
          <Group name="Show">
            <Col>
              {check('Navigation Pane', s.nav, 'nav', 'Navigation Pane\nEvery heading, to jump to or drag to move its section.')}
              {check('Ruler', false, 'ruler', 'Ruler (not in this practice)')}
            </Col>
          </Group>
          <Group name="Zoom">
            {S('Zoom Out', <ZoomOutRegular />, 'Zoom Out', 'zoom', 'out', undefined, !compact)}
            {S('Zoom In', <ZoomInRegular />, 'Zoom In', 'zoom', 'in', undefined, !compact)}
            {B('100%', <SearchRegular />, 'Zoom to 100%', 'zoom', '100')}
            {B('Page Width', <ResizeImageRegular />, 'Zoom to the page width', 'zoom', 'fit')}
          </Group>
          {dt && (
            <Group name="Macros">
              <MenuBtn
                big={!compact}
                icon={<ArrowSyncRegular />}
                label="Macros"
                tip={'Macros\nRecord steps once, then replay them.'}
                items={[
                  { label: 'View Macros', onClick: () => run('dlg', 'macros') },
                  dt.rec ? { label: 'Stop Recording', onClick: () => run('macroStop') } : { label: 'Record Macro…', onClick: () => run('dlg', 'record') },
                ]}
              />
            </Group>
          )}
          <Group name="Immersive">{L('Immersive Reader', <ReadAloudRegular />, 'Word (View > Immersive Reader)', true)}</Group>
        </>
      );
      break;
    case 'Table Design':
      body = s.table && (
        <>
          <Group name="Table Style Options">
            <Col>
              {check('Header Row', s.table.header, 'tHeader', 'Header Row\nFormats the first row differently, and screen readers read it as headings.')}
              {check('Banded Rows', s.table.banded, 'tBanded', 'Banded Rows\nShade every other row.')}
            </Col>
          </Group>
          <Group name="Table Styles">
            <div className="wd-tstyles">
              {(['grid', 'plain', 'accent'] as const).map((k) => (
                <button key={k} type="button" className={`wd-tstyle t-${k} ${s.table!.tstyle === k ? 'on' : ''}`} title={`${k === 'grid' ? 'Grid Table' : k === 'plain' ? 'Plain Table' : 'Accent Table'}`} onMouseDown={keepFocus} onClick={() => run('tStyle', k)}>
                  {Array.from({ length: 12 }, (_, i) => (
                    <i key={i} />
                  ))}
                </button>
              ))}
            </div>
          </Group>
        </>
      );
      break;
    case 'Table Layout':
      body = s.table && (
        <>
          <Group name="Rows & Columns">
            <MenuBtn
              big={!compact}
              icon={<DeleteRegular />}
              label="Delete"
              tip="Delete"
              items={[
                { label: 'Delete Columns', icon: <TableDeleteColumnRegular />, onClick: () => run('tDelCol') },
                { label: 'Delete Rows', icon: <TableDeleteRowRegular />, onClick: () => run('tDelRow') },
                { label: 'Delete Table', icon: <TableRegular />, onClick: () => run('tDelTable') },
              ]}
            />
            <Col>
              {S('Insert Above', <TableInsertRowRegular />, 'Insert Above', 'tRow', 'above', undefined, true)}
              {S('Insert Below', <TableInsertRowRegular />, 'Insert Below (or Tab in the last cell)', 'tRow', 'below', undefined, true)}
            </Col>
            <Col>
              {S('Insert Left', <TableInsertColumnRegular />, 'Insert Left', 'tCol', 'left', undefined, true)}
              {S('Insert Right', <TableInsertColumnRegular />, 'Insert Right', 'tCol', 'right', undefined, true)}
            </Col>
          </Group>
          <Group name="Alignment">
            <Row>
              {S('Align Left', <TextAlignLeftRegular />, 'Align Left', 'align', 'left', s.align === 'left')}
              {S('Align Center', <TextAlignCenterRegular />, 'Align Center', 'align', 'center', s.align === 'center')}
              {S('Align Right', <TextAlignRightRegular />, 'Align Right\nNumbers line up when they are right-aligned.', 'align', 'right', s.align === 'right')}
            </Row>
          </Group>
          <Group name="Data">{B('Repeat Header Rows', <TableRegular />, 'Repeat Header Rows\nShow the header row again at the top of each page.', 'tRepeat', undefined, s.table.repeat)}
            {dt && (
              <Col>
                {S('Sort', <ArrowSyncRegular />, 'Sort\nPut the rows in order of one column.', 'dlg', 'sort', undefined, true)}
                {S('Formula', <NumberSymbolRegular />, 'Formula\n=SUM(ABOVE) adds the numbers above.', 'dlg', 'formula', undefined, true)}
              </Col>
            )}
          </Group>
          {dt && (
            <Group name="Table">
              <Col>
                {check('Allow row to break across pages', !dt.noBreak, 'tNoBreak', 'Table Properties > Row\nUntick it so a row never splits over two pages.')}
                {check('AutoFit to Window', dt.fit, 'tFit', 'AutoFit to Window\nThe table fills the page width.')}
              </Col>
            </Group>
          )}
        </>
      );
      break;
    case 'Picture Format':
      body = s.pic && (
        <>
          <Group name="Accessibility">{B('Alt Text', <ImageAltTextRegular />, 'Alt Text\nDescribe the picture for people who use screen readers.', 'altText')}</Group>
          <Group name="Arrange">
            <MenuBtn
              big={!compact}
              icon={<TextWrapRegular />}
              label="Wrap Text"
              tip="Wrap Text"
              items={[
                { label: 'In Line with Text', checked: s.pic.wrap === 'inline', onClick: () => run('wrap', 'inline') },
                { label: 'Square', checked: s.pic.wrap === 'square', onClick: () => run('wrap', 'square') },
                { label: 'Top and Bottom', checked: s.pic.wrap === 'topBottom', onClick: () => run('wrap', 'topBottom') },
              ]}
            />
            {dt && (
              <>
                <MenuBtn
                  big={!compact}
                  icon={<TextAlignCenterRegular />}
                  label="Position"
                  tip={'Position\nPlace a floating picture on the page.'}
                  items={(['left', 'center', 'right'] as const).map((p) => ({ label: `Horizontal: ${p === 'center' ? 'Centered' : p[0].toUpperCase() + p.slice(1)} relative to margin`, checked: dt.pos === p, onClick: () => run('picPos', p) }))}
                />
                {check('Lock anchor', dt.lock, 'picLock', 'Lock anchor\nKeep the picture tied to its paragraph.')}
              </>
            )}
          </Group>
          <Group name="Size">
            <Col>
              {S('Smaller', <ZoomOutRegular />, 'Make the picture smaller', 'picSize', '-10', undefined, true)}
              {S('Larger', <ZoomInRegular />, 'Make the picture larger', 'picSize', '10', undefined, true)}
            </Col>
            <div className="wd-picw">{s.pic.w}%</div>
          </Group>
          <Group name="Delete">{B('Delete', <DeleteRegular />, 'Delete the picture (Delete)', 'picDelete')}</Group>
        </>
      );
      break;
    case 'Design':
      body = dt && (
        <Group name="Document Formatting">
          <MenuBtn
            big={!compact}
            icon={<TextColorRegular />}
            label="Themes"
            tip={'Themes\nColours and fonts for every style at once.'}
            items={['Office', 'Facet', 'Slate', 'Company'].map((n) => ({ label: n, hint: n === 'Company' ? 'Your company’s colours and fonts' : undefined, checked: dt.theme === n, onClick: () => run('theme', n) }))}
          />
          {L('Set as Default', <CheckmarkRegular />, 'Word (Design > Set as Default)', true)}
          {L('Watermark', <DocumentRegular />, 'Word (Design > Watermark)', true)}
        </Group>
      );
      break;
    case 'Mailings':
      body = dt && (
        <>
          <Group name="Start Mail Merge">
            <MenuBtn
              big={!compact}
              icon={<DocumentRegular />}
              label="Start Mail Merge"
              tip="Start Mail Merge"
              items={[
                { label: 'Letters', checked: dt.merge.kind === 'letters', onClick: () => run('mergeKind', 'letters') },
                { label: 'E-mail Messages', checked: dt.merge.kind === 'email', onClick: () => run('mergeKind', 'email') },
                { label: 'Labels…', onClick: () => run('later', 'Labels|Word (Mailings > Start Mail Merge > Labels)') },
              ]}
            />
            <MenuBtn
              big={!compact}
              icon={<TableRegular />}
              label="Select Recipients"
              tip="Select Recipients"
              items={[
                { label: 'Type a New List…', onClick: () => run('later', 'Type a New List|Word (practice: use the existing list)') },
                { label: 'Use an Existing List…', onClick: () => run('dlg', 'source') },
              ]}
            />
            {B('Edit Recipient List', <EditRegular />, 'Edit Recipient List\nLeave people out, or sort the list.', 'dlg', 'recipients')}
          </Group>
          <Group name="Write & Insert Fields">
            <MenuBtn
              big={!compact}
              icon={<TextProofingToolsRegular />}
              label="Insert Merge Field"
              tip="Insert Merge Field"
              items={['FirstName', 'Email', 'Line', 'Output', 'Target', 'ReviewDate', 'Status'].map((f) => ({ label: f, disabled: !dt.merge.source, onClick: () => run('mergeField', f) }))}
            />
            <MenuBtn
              big={!compact}
              icon={<TextBulletListSquareRegular />}
              label="Rules"
              tip={'Rules\nText that depends on the data.'}
              items={[{ label: 'If…Then…Else…', onClick: () => run('dlg', 'rule') }, { label: 'Skip Record If…', onClick: () => run('later', 'Skip Record If|Word (Mailings > Rules)') }]}
            />
          </Group>
          <Group name="Preview Results">
            {B('Preview Results', <SearchRegular />, 'Preview Results\nSee real data in place of the fields.', 'preview', 'toggle', dt.merge.preview !== null)}
            <Col>
              {S('Previous Record', <ArrowPreviousRegular />, 'Previous Record', 'preview', 'prev')}
              {S('Next Record', <ArrowNextRegular />, 'Next Record', 'preview', 'next')}
            </Col>
            <span className="wx-rec">{dt.merge.preview ? `${dt.merge.at} of ${dt.merge.of}: ${dt.merge.preview}` : ''}</span>
          </Group>
          <Group name="Finish">
            <MenuBtn
              big={!compact}
              icon={<CheckmarkSquareRegular />}
              label="Finish & Merge"
              tip="Finish & Merge"
              items={[
                {
                  label: 'Edit Individual Documents…',
                  onClick: () => {
                    run('dlg', 'merged');
                    run('finishMerge', 'edit');
                  },
                },
                { label: 'Print Documents…', onClick: () => run('later', 'Print Documents|Word (check the individual documents first)') },
                { label: 'Send Email Messages…', onClick: () => run('later', 'Send Email Messages|Word with Outlook') },
              ]}
            />
          </Group>
        </>
      );
      break;
    case 'Developer':
      body = dt && (
        <>
          <Group name="Code">
            {B('Macros', <ArrowSyncRegular />, 'Macros', 'dlg', 'macros')}
            {dt.rec ? B('Stop Recording', <SquareRegular />, 'Stop Recording', 'macroStop') : B('Record Macro', <CheckmarkSquareRegular />, 'Record Macro', 'dlg', 'record')}
          </Group>
          <Group name="Controls">
            {B('Plain Text', <TextProofingToolsRegular />, 'Plain Text Content Control', 'cc', 'text')}
            {B('Drop-Down List', <TextBulletListSquareRegular />, 'Drop-Down List Content Control', 'cc', 'list')}
            {B('Date Picker', <NumberSymbolRegular />, 'Date Picker Content Control', 'cc', 'date')}
            {B('Check Box', <CheckmarkSquareRegular />, 'Check Box Content Control', 'cc', 'check')}
            {B('Properties', <EditRegular />, 'Properties\nTitle, list items and date format of the control you clicked last.', 'dlg', 'ccProps')}
          </Group>
          <Group name="Protect">{B('Restrict Editing', <SquareRegular />, 'Restrict Editing', 'pane', 'protect', s.pane === 'protect')}</Group>
        </>
      );
      break;
    case 'Header & Footer':
      body = dt?.hf && (
        <>
          <Group name="Header & Footer">
            <MenuBtn
              big={!compact}
              icon={<NumberSymbolRegular />}
              label="Page Number"
              tip="Page Number"
              items={[
                { label: 'Current Position: Page X', onClick: () => run('field', 'page') },
                { label: 'Current Position: number of pages', onClick: () => run('field', 'pages') },
                { label: 'Format Page Numbers…', onClick: () => run('dlg', 'pageFmt') },
              ]}
            />
          </Group>
          <Group name="Insert">{quickParts()}</Group>
          <Group name="Options">
            <Col>
              {check('Different First Page', dt.section.first, 'hfFirst', 'Different First Page\nNo header or footer on the first page of this section.')}
              {check('Link to Previous', dt.section.link, 'hfLink', 'Link to Previous\nUntick it to give this section its own header and footer.')}
            </Col>
            <span className="wx-rec">
              Section {dt.section.n} of {dt.section.of}
            </span>
          </Group>
          <Group name="Navigation">{dt.hf === 'header' ? B('Go to Footer', <DocumentFooterRegular />, 'Go to Footer', 'footer') : B('Go to Header', <DocumentHeaderRegular />, 'Go to Header', 'header')}</Group>
          <Group name="Close">{B('Close Header and Footer', <DismissRegular />, 'Close Header and Footer (Esc)', 'closeHf')}</Group>
        </>
      );
      break;
    default:
      body = null;
  }

  return (
    <div className="ribbon wd-ribbon" role="toolbar" aria-label="Ribbon" ref={rootRef}>
      <div className="rb-top wd-top">
        <div className="rb-qat" aria-label="Quick Access Toolbar">
          <button type="button" className={`wd-autosave ${s.autosave ? 'on' : ''}`} title={s.cloud ? 'AutoSave\nEvery change is saved to OneDrive.' : 'AutoSave\nSave the file to OneDrive first.'} aria-pressed={s.autosave} onMouseDown={keepFocus} onClick={() => run('autosave')}>
            <span className="wd-autosave-l">AutoSave</span>
            <span className="wd-switch" aria-hidden>
              <i />
            </span>
            <span className="wd-autosave-s">{s.autosave ? 'On' : 'Off'}</span>
          </button>
          <button type="button" className="rb-btn small" title="Undo (Ctrl + Z)" aria-label="Undo" disabled={!s.canUndo} onMouseDown={keepFocus} onClick={() => run('undo')}>
            <ArrowUndoRegular />
          </button>
          <button type="button" className="rb-btn small" title="Redo (Ctrl + Y)" aria-label="Redo" disabled={!s.canRedo} onMouseDown={keepFocus} onClick={() => run('redo')}>
            <ArrowRedoRegular />
          </button>
        </div>
        <button type="button" className="rb-title wd-title" title={`${title}\nClick to rename`} onMouseDown={keepFocus} onClick={() => run('file', 'rename')}>
          <b>{s.name}</b>
          <span>{s.cloud ? ' • Saved to OneDrive' : ' - Word'}</span>
          {s.cloud && <CloudRegular className="wd-cloud" />}
        </button>
        <SearchBox run={run} />
        <div className="wd-mode">
          <select aria-label="Editing mode" title={'Editing or Reviewing\nReviewing turns on Track Changes.'} value={s.track ? 'review' : 'edit'} onChange={(e) => run('track', e.target.value === 'review' ? 'on' : 'off')}>
            <option value="edit">Editing</option>
            <option value="review">Reviewing</option>
          </select>
        </div>
        <button type="button" className={`rb-btn small wd-cmt-btn ${s.pane === 'comments' ? 'on' : ''}`} title="Comments" aria-label="Comments" onMouseDown={keepFocus} onClick={() => run('pane', 'comments')}>
          <CommentRegular /> Comments
        </button>
        <button type="button" className="rb-share" onMouseDown={keepFocus} onClick={() => run('share')} title="Share (practice: nothing is sent)">
          <ShareRegular /> Share
        </button>
      </div>
      <div className="rb-tabs" role="tablist">
        {[...tabs, ...ctxTabs].map((t) => (
          <button
            key={t}
            type="button"
            role="tab"
            aria-selected={shown === t && t !== 'File'}
            className={`rb-tab ${t === 'File' ? 'file' : ''} ${ctxTabs.includes(t) ? 'ctx' : ''} ${shown === t && t !== 'File' ? 'on' : ''}`}
            onMouseDown={keepFocus}
            onClick={() => (t === 'File' ? run('file') : setTab(t))}
          >
            {t}
          </button>
        ))}
        <button type="button" className={`rb-tab wd-navtab ${s.nav ? 'on' : ''}`} onMouseDown={keepFocus} onClick={() => run('nav')} title="Navigation Pane">
          <NavigationRegular />
        </button>
      </div>
      <div className="rb-body">{body}</div>
    </div>
  );
}
