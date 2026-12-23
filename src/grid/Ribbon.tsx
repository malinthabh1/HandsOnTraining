/**
 * An Excel-style ribbon: same tabs, groups and button positions learners will meet in
 * Excel, drawn with Microsoft's open-source Fluent icons (MIT). Commands this practice
 * supports work; the few that don't are shown in their real place and say so.
 */
import { useEffect, useRef, useState } from 'react';
import type React from 'react';
import {
  AlignBottomRegular,
  CodeRegular,
  FlowRegular,
  RecordRegular,
  RecordStopRegular,
  TagRegular,
  AlignCenterVerticalRegular,
  AlignTopRegular,
  ArrowClockwiseRegular,
  ArrowDownRegular,
  ArrowRedoRegular,
  ArrowRightRegular,
  ArrowSortRegular,
  ArrowUndoRegular,
  AutosumRegular,
  BookOpenRegular,
  BorderAllRegular,
  CalendarLtrRegular,
  ChartMultipleRegular,
  CheckboxCheckedRegular,
  ChevronDownRegular,
  ClipboardPasteRegular,
  CommentAddRegular,
  CommentDismissRegular,
  CopyRegular,
  CutRegular,
  DataBarHorizontalRegular,
  DataBarVerticalRegular,
  DataLineRegular,
  DataPieRegular,
  DecimalArrowLeftRegular,
  DecimalArrowRightRegular,
  DocumentMarginsRegular,
  DocumentPrintRegular,
  EraserRegular,
  FilterDismissRegular,
  FilterRegular,
  FlashRegular,
  FontDecreaseRegular,
  FontIncreaseRegular,
  ImageRegular,
  SaveRegular,
  LinkRegular,
  LockClosedRegular,
  MathFormulaRegular,
  MoneyRegular,
  OrientationRegular,
  PaintBrushRegular,
  PaintBucketRegular,
  PanelRightRegular,
  PrintRegular,
  SearchRegular,
  ShapesRegular,
  ShareRegular,
  ShieldLockRegular,
  TableCellEditRegular,
  TableCellsMergeRegular,
  TableDeleteColumnRegular,
  TableDeleteRowRegular,
  TableFreezeRowRegular,
  TableInsertRowRegular,
  TableLightningRegular,
  TableRegular,
  TableSettingsRegular,
  TextAlignCenterRegular,
  TextAlignLeftRegular,
  TextAlignRightRegular,
  TextBoldRegular,
  TextCaseTitleRegular,
  TextColorRegular,
  TextColumnTwoRegular,
  TextIndentDecreaseRegular,
  TextIndentIncreaseRegular,
  TextItalicRegular,
  TextProofingToolsRegular,
  TextSortAscendingRegular,
  TextSortDescendingRegular,
  TextUnderlineRegular,
  TextWrapRegular,
  ZoomInRegular,
  CheckmarkSquareRegular,
  SquareRegular,
} from '@fluentui/react-icons';
import { fmtLabel } from '../engine/format';
import type { ChartDef, NumFmt } from '../engine/types';
import { FN_GROUPS, FN_HELP } from './fnhelp';

export interface RibbonState {
  bold: boolean;
  italic: boolean;
  underline: boolean;
  align?: string;
  fmt: NumFmt;
  gridlines: boolean;
  canUndo: boolean;
  canRedo: boolean;
  frozen: number;
  filterOn: boolean;
  protected: boolean;
  locked: boolean;
  painter: boolean;
  landscape: boolean;
  fitWidth: boolean;
  hasComment: boolean;
  table: { name: string; totalRow: boolean; banded: boolean; filter: boolean } | null;
  chart: ChartDef | null;
  /** Series names of the selected chart (for Change Series Chart Type) */
  chartSeries: string[];
  pivot: boolean;
  pivotPane: boolean;
  /** Automate › Record Actions is on */
  recording: boolean;
  scripts: string[];
}

export interface RibbonActions {
  undo(): void;
  redo(): void;
  paste(): void;
  cut(): void;
  copy(): void;
  bold(): void;
  italic(): void;
  underline(): void;
  fill(color: string | null): void;
  fontColor(color: string | null): void;
  align(a: 'left' | 'center' | 'right'): void;
  format(f: NumFmt): void;
  autosum(): void;
  fillDown(): void;
  fillRight(): void;
  flashFill(): void;
  clearAll(): void;
  clearFormats(): void;
  clearContents(): void;
  toggleGridlines(): void;
  /** Every other command, by name (see Grid's runCmd) */
  cmd(name: string, arg?: string): void;
  /** A command that exists in Excel but not in this practice */
  later(feature: string, where: string): void;
}

const FILL_COLORS = ['#FFFF00', '#FFC000', '#92D050', '#00B0F0', '#F4B084', '#D9D9D9', '#FCE4D6', '#E2EFDA'];
const FONT_COLORS = ['#C00000', '#FF0000', '#0070C0', '#00B050', '#7030A0', '#000000', '#7F7F7F', '#ED7D31'];

const NOT_COVERED = 'a later version of this practice';

const TABS = ['File', 'Home', 'Insert', 'Page Layout', 'Formulas', 'Data', 'Review', 'View', 'Automate'] as const;
type Tab = (typeof TABS)[number] | 'Table Design' | 'PivotTable Analyze' | 'Chart Design';

/* ------------------------------------------------------------ building blocks */

const keepFocus = (e: React.MouseEvent) => e.preventDefault();

interface BtnProps {
  icon?: React.ReactNode;
  label: string;
  tip: string;
  big?: boolean;
  showLabel?: boolean;
  on?: boolean;
  disabled?: boolean;
  later?: string;
  onClick?: () => void;
  caret?: boolean;
  later_fn?: (f: string, w: string) => void;
  /** The app named in the tooltip of a command this practice doesn't cover */
  app?: string;
}

function Btn({ icon, label, tip, big, showLabel = big, on, disabled, later, onClick, caret, later_fn, app = 'Excel' }: BtnProps) {
  const isLater = !!later;
  const title = isLater ? `${label}\nIn ${app} this is here. You'll use it in ${later}.` : tip;
  return (
    <button
      type="button"
      className={`rb-btn ${big ? 'big' : 'small'} ${on ? 'on' : ''} ${isLater ? 'later' : ''}`}
      title={title}
      aria-label={label}
      aria-pressed={on === undefined ? undefined : on}
      disabled={disabled}
      onMouseDown={keepFocus}
      onClick={() => (isLater ? later_fn?.(label, later!) : onClick?.())}
    >
      {icon && <span className="rb-ico">{icon}</span>}
      {showLabel && (
        <span className="rb-label">
          {label}
          {caret && <ChevronDownRegular className="rb-caret" />}
        </span>
      )}
      {!showLabel && caret && <ChevronDownRegular className="rb-caret" />}
    </button>
  );
}

function useOutsideClose(open: boolean, close: () => void) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) close();
    };
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && close();
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open, close]);
  return ref;
}

/** Menus are fixed to the window, so the ribbon's horizontally scrolling body can't clip them. */
function placeMenu(el: HTMLDivElement | null) {
  const wrap = el?.parentElement?.getBoundingClientRect();
  if (!el || !wrap) return;
  el.style.position = 'fixed';
  el.style.top = `${wrap.bottom + 2}px`;
  el.style.left = `${Math.max(4, Math.min(wrap.left, window.innerWidth - el.offsetWidth - 8))}px`;
}

export interface MenuItem {
  label: string;
  icon?: React.ReactNode;
  hint?: string;
  title?: string;
  heading?: boolean;
  checked?: boolean;
  disabled?: boolean;
  onClick?: () => void;
}

function MenuList({ items, close }: { items: MenuItem[]; close: () => void }) {
  return (
    <div className="rb-menu" role="menu" ref={placeMenu}>
      {items.map((it, i) =>
        it.heading ? (
          <div key={`h${i}`} className="rb-menu-head">
            {it.label}
          </div>
        ) : (
          <button
            key={it.label + i}
            role="menuitem"
            type="button"
            title={it.title}
            disabled={it.disabled}
            onMouseDown={keepFocus}
            onClick={() => {
              close();
              it.onClick?.();
            }}
          >
            <span className="rb-ico">{it.checked ? <CheckmarkSquareRegular /> : it.icon}</span>
            <span>{it.label}</span>
            {it.hint && <span className="rb-hint">{it.hint}</span>}
          </button>
        ),
      )}
    </div>
  );
}

/** A button with a drop-down of commands (Fill ▾, Clear ▾, Conditional Formatting ▾). */
function MenuBtn({
  icon,
  label,
  tip,
  items,
  big,
}: {
  icon: React.ReactNode;
  label: string;
  tip: string;
  items: MenuItem[];
  big?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const ref = useOutsideClose(open, () => setOpen(false));
  return (
    <div className="rb-menu-wrap" ref={ref}>
      <button
        type="button"
        className={`rb-btn ${big ? 'big' : 'small'} ${open ? 'on' : ''}`}
        title={tip}
        aria-label={label || tip}
        aria-haspopup="menu"
        aria-expanded={open}
        onMouseDown={keepFocus}
        onClick={() => setOpen((o) => !o)}
      >
        <span className="rb-ico">{icon}</span>
        <span className="rb-label">
          {label}
          <ChevronDownRegular className="rb-caret" />
        </span>
      </button>
      {open && <MenuList items={items} close={() => setOpen(false)} />}
    </div>
  );
}

/** Split colour button: the main part applies the last colour, the arrow opens a palette. */
function ColorBtn({
  icon,
  label,
  colors,
  initial,
  apply,
  tip,
  noneLabel,
  text,
}: {
  icon: React.ReactNode;
  label: string;
  /** Show the label beside the icon */
  text?: boolean;
  colors: string[];
  initial: string;
  apply: (c: string | null) => void;
  tip?: string;
  noneLabel?: string;
}) {
  const [color, setColor] = useState(initial);
  const [open, setOpen] = useState(false);
  const ref = useOutsideClose(open, () => setOpen(false));
  return (
    <div className="rb-menu-wrap rb-split" ref={ref}>
      <button
        type="button"
        className="rb-btn small"
        title={tip ?? `${label}\nColour the selected cells.`}
        aria-label={label}
        onMouseDown={keepFocus}
        onClick={() => apply(color)}
      >
        <span className="rb-ico rb-color">
          {icon}
          <span className="rb-swatch" style={{ background: color }} />
        </span>
        {text && <span>{label}</span>}
      </button>
      <button
        type="button"
        className="rb-btn small rb-arrow"
        aria-label={`${label} colours`}
        aria-expanded={open}
        onMouseDown={keepFocus}
        onClick={() => setOpen((o) => !o)}
      >
        <ChevronDownRegular className="rb-caret" />
      </button>
      {open && (
        <div className="rb-menu rb-palette" role="menu" ref={placeMenu}>
          <div className="rb-swatches">
            {colors.map((c) => (
              <button
                key={c}
                type="button"
                title={c}
                aria-label={c}
                style={{ background: c }}
                onMouseDown={keepFocus}
                onClick={() => {
                  setColor(c);
                  setOpen(false);
                  apply(c);
                }}
              />
            ))}
          </div>
          <button
            type="button"
            role="menuitem"
            onMouseDown={keepFocus}
            onClick={() => {
              setOpen(false);
              apply(null);
            }}
          >
            {noneLabel ?? (label === 'Fill Color' ? 'No Fill' : 'Automatic')}
          </button>
        </div>
      )}
    </div>
  );
}

function Group({ name, children }: { name: string; children: React.ReactNode }) {
  return (
    <div className="rb-group" role="group" aria-label={name}>
      <div className="rb-group-body">{children}</div>
      <div className="rb-group-name">{name}</div>
    </div>
  );
}

const Col = ({ children }: { children: React.ReactNode }) => <div className="rb-col">{children}</div>;
const Wrap = ({ compact, children }: { compact: boolean; children: React.ReactNode }) =>
  compact ? <div className="rb-col">{children}</div> : <>{children}</>;
const Row = ({ children }: { children: React.ReactNode }) => <div className="rb-row">{children}</div>;

/* --------------------------------------------------------------------- ribbon */

export default function Ribbon({ title, s, a }: { title: string; s: RibbonState; a: RibbonActions }) {
  const [tab, setTab] = useState<Tab>('Home');
  const [fileOpen, setFileOpen] = useState(false);
  // Like Excel, squeeze some groups into small buttons when the window is narrow.
  const rootRef = useRef<HTMLDivElement>(null);
  const [compact, setCompact] = useState(false);
  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setCompact(el.clientWidth < 1560));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  // Contextual tabs come and go with what is selected.
  const ctxTabs: Tab[] = [...(s.table ? (['Table Design'] as Tab[]) : []), ...(s.pivot ? (['PivotTable Analyze'] as Tab[]) : []), ...(s.chart ? (['Chart Design'] as Tab[]) : [])];
  const prevChart = useRef<string | null>(null);
  useEffect(() => {
    // Like Excel, a newly selected chart opens the Chart Design tab.
    const id = s.chart?.id ?? null;
    if (id && id !== prevChart.current) setTab('Chart Design');
    prevChart.current = id;
  }, [s.chart?.id]); // eslint-disable-line react-hooks/exhaustive-deps
  const shownTab: Tab = (['Table Design', 'PivotTable Analyze', 'Chart Design'] as Tab[]).includes(tab) && !ctxTabs.includes(tab) ? 'Home' : tab;

  const later = a.later;
  const c = a.cmd;
  /** A button for a command that isn't in this practice */
  const L = (label: string, icon: React.ReactNode, where: string, big = false, caret = false) => (
    <Btn label={label} icon={icon} tip={label} big={big} showLabel={big} later={where} later_fn={later} caret={caret} />
  );
  const Ls = (label: string, icon: React.ReactNode, where: string) => (
    <Btn label={label} icon={icon} tip={label} showLabel later={where} later_fn={later} />
  );
  /** A working big button (small with label in compact mode) */
  const B = (label: string, icon: React.ReactNode, tip: string, onClick: () => void, on?: boolean) => (
    <Btn big={!compact} showLabel label={label} icon={icon} tip={tip} onClick={onClick} on={on} />
  );

  const check = (label: string, on: boolean, onClick: () => void, tip = label) => (
    <button type="button" className="rb-check" onMouseDown={keepFocus} onClick={onClick} aria-pressed={on} title={tip}>
      {on ? <CheckmarkSquareRegular /> : <SquareRegular />} {label}
    </button>
  );
  const gridlines = check('Gridlines', s.gridlines, a.toggleGridlines, "Gridlines\nShow or hide the lines between cells. They don't print.");

  const fnMenu = (name: string, icon: React.ReactNode) => (
    <MenuBtn
      big={!compact}
      icon={icon}
      label={name}
      tip={`${name} functions\nPick one to start it in the active cell.`}
      items={FN_GROUPS[name].map((f) => ({ label: f, hint: FN_HELP[f]?.split('(')[0] === f ? undefined : undefined, title: FN_HELP[f], onClick: () => c('insertFn', f) }))}
    />
  );

  const cfItems = [
    { label: 'Highlight Cells Rules', heading: true },
    { label: 'Greater Than…', onClick: () => c('cf', 'gt') },
    { label: 'Less Than…', onClick: () => c('cf', 'lt') },
    { label: 'Between…', onClick: () => c('cf', 'between') },
    { label: 'Equal To…', onClick: () => c('cf', 'eq') },
    { label: 'Text that Contains…', onClick: () => c('cf', 'text') },
    { label: 'Duplicate Values…', onClick: () => c('cf', 'dup') },
    { label: 'Top/Bottom Rules', heading: true },
    { label: 'Top 10 Items…', onClick: () => c('cf', 'top') },
    { label: 'Bottom 10 Items…', onClick: () => c('cf', 'bottom') },
    { label: 'Above Average…', onClick: () => c('cf', 'aboveAvg') },
    { label: 'Data Bars', heading: true },
    { label: 'Data Bars (green)', icon: <DataBarHorizontalRegular />, onClick: () => c('cf', 'dataBar') },
    { label: 'Color Scales (green–yellow–red)', icon: <PaintBucketRegular />, onClick: () => c('cf', 'colorScale') },
    { label: 'New Rule', heading: true },
    { label: 'New Rule… (use a formula)', onClick: () => c('cfFormula') },
    { label: 'Clear Rules', heading: true },
    { label: 'Clear Rules from Selected Cells', onClick: () => c('cfClear', 'sel') },
    { label: 'Clear Rules from Entire Sheet', onClick: () => c('cfClear', 'sheet') },
    { label: 'Manage Rules…', onClick: () => c('cfManage') },
  ];

  let body: React.ReactNode = null;
  switch (shownTab) {
    case 'Home':
      body = (
        <>
          <Group name="Clipboard">
            <SplitBig
              icon={<ClipboardPasteRegular />}
              label="Paste"
              tip={'Paste (Ctrl + V)\nPaste what you copied.'}
              onClick={a.paste}
              items={[
                { label: 'Paste', hint: 'Ctrl + V', onClick: a.paste },
                { label: 'Paste Values', hint: 'Ctrl + Shift + V', onClick: () => c('pasteValues') },
                { label: 'Paste Formulas', onClick: () => c('pasteFormulas') },
                { label: 'Paste Formatting', onClick: () => c('pasteFormats') },
                { label: 'Paste Special…', hint: 'Ctrl + Alt + V', onClick: () => c('pasteSpecial') },
              ]}
            />
            <Col>
              <Btn showLabel icon={<CutRegular />} label="Cut" tip={'Cut (Ctrl + X)\nMove the selection.'} onClick={a.cut} />
              <Btn showLabel icon={<CopyRegular />} label="Copy" tip={'Copy (Ctrl + C)\nCopy the selection.'} onClick={a.copy} />
              <Btn showLabel icon={<PaintBrushRegular />} label="Format Painter" tip={'Format Painter\nCopy the look of the active cell, then click or drag over other cells.'} on={s.painter} onClick={() => c('painter')} />
            </Col>
          </Group>
          <Group name="Font">
            <Col>
              <Row>
                <select className="rb-select wide" title="Font" aria-label="Font" defaultValue="Calibri" onMouseDown={(e) => { e.preventDefault(); later('Font', NOT_COVERED); }}>
                  <option>Calibri</option>
                </select>
                <select className="rb-select" title="Font Size" aria-label="Font Size" defaultValue="11" onMouseDown={(e) => { e.preventDefault(); later('Font Size', NOT_COVERED); }}>
                  <option>11</option>
                </select>
                {L('Increase Font Size', <FontIncreaseRegular />, NOT_COVERED)}
                {L('Decrease Font Size', <FontDecreaseRegular />, NOT_COVERED)}
              </Row>
              <Row>
                <Btn icon={<TextBoldRegular />} label="Bold" tip={'Bold (Ctrl + B)'} on={s.bold} onClick={a.bold} />
                <Btn icon={<TextItalicRegular />} label="Italic" tip={'Italic (Ctrl + I)'} on={s.italic} onClick={a.italic} />
                <Btn icon={<TextUnderlineRegular />} label="Underline" tip={'Underline (Ctrl + U)'} on={s.underline} onClick={a.underline} />
                <span className="rb-sep" />
                <MenuBtn
                  icon={<BorderAllRegular />}
                  label=""
                  tip="Borders"
                  items={[
                    { label: 'All Borders', icon: <BorderAllRegular />, onClick: () => c('border', 'all') },
                    { label: 'No Border', onClick: () => c('border', 'none') },
                  ]}
                />
                <span className="rb-sep" />
                <ColorBtn icon={<PaintBucketRegular />} label="Fill Color" colors={FILL_COLORS} initial="#FFFF00" apply={a.fill} />
                <ColorBtn icon={<TextColorRegular />} label="Font Color" colors={FONT_COLORS} initial="#C00000" apply={a.fontColor} />
              </Row>
            </Col>
          </Group>
          <Group name="Alignment">
            <Col>
              <Row>
                {L('Top Align', <AlignTopRegular />, NOT_COVERED)}
                {L('Middle Align', <AlignCenterVerticalRegular />, NOT_COVERED)}
                {L('Bottom Align', <AlignBottomRegular />, NOT_COVERED)}
                <span className="rb-sep" />
                <Btn showLabel={!compact} label="Wrap Text" icon={<TextWrapRegular />} tip="Wrap Text" later={NOT_COVERED} later_fn={later} />
              </Row>
              <Row>
                <Btn icon={<TextAlignLeftRegular />} label="Align Left" tip="Align Left" on={s.align === 'left'} onClick={() => a.align('left')} />
                <Btn icon={<TextAlignCenterRegular />} label="Center" tip="Center" on={s.align === 'center'} onClick={() => a.align('center')} />
                <Btn icon={<TextAlignRightRegular />} label="Align Right" tip="Align Right" on={s.align === 'right'} onClick={() => a.align('right')} />
                <span className="rb-sep" />
                {L('Decrease Indent', <TextIndentDecreaseRegular />, NOT_COVERED)}
                {L('Increase Indent', <TextIndentIncreaseRegular />, NOT_COVERED)}
                <Btn showLabel={!compact} label="Merge & Center" icon={<TableCellsMergeRegular />} tip={'Merge & Center\nBetter: Center Across Selection (Ctrl + 1 › Alignment).'} onClick={() => c('merge')} />
              </Row>
            </Col>
          </Group>
          <Group name="Number">
            <Col>
              <Row>
                <select
                  className="rb-select fmt"
                  aria-label="Number Format"
                  title={'Number Format\nChoose how values look: number, currency, percentage, date or text.'}
                  value={s.fmt}
                  onChange={(e) => a.format(e.target.value as NumFmt)}
                >
                  {(Object.keys(fmtLabel) as NumFmt[]).map((f) => (
                    <option key={f} value={f}>
                      {fmtLabel[f]}
                    </option>
                  ))}
                </select>
              </Row>
              <Row>
                <Btn label="Accounting Number Format" tip={'Currency\nShow as money: $1,250.00.'} icon={<MoneyRegular />} onClick={() => c('numfmt', 'currency')} />
                <Btn label="Percent Style" tip={'Percent Style (Ctrl + Shift + %)\nShow as a percentage, no decimals.'} icon={<span className="rb-glyph">%</span>} onClick={() => c('numfmt', 'percent')} />
                <Btn label="Comma Style" tip={'Comma Style\nThousands separators and 2 decimals: 1,250.00.'} icon={<span className="rb-glyph">,</span>} onClick={() => c('numfmt', 'comma')} />
                <span className="rb-sep" />
                <Btn label="Increase Decimal" tip={'Increase Decimal\nShow one more decimal place.'} icon={<DecimalArrowRightRegular />} onClick={() => c('dec', '1')} />
                <Btn label="Decrease Decimal" tip={'Decrease Decimal\nShow one fewer decimal place.'} icon={<DecimalArrowLeftRegular />} onClick={() => c('dec', '-1')} />
              </Row>
            </Col>
          </Group>
          <Group name="Styles">
            <Wrap compact={compact}>
              <MenuBtn big={!compact} icon={<DataBarHorizontalRegular />} label="Conditional Formatting" tip={'Conditional Formatting\nColour cells automatically by their value.'} items={cfItems} />
              {B('Format as Table', <TableRegular />, 'Format as Table (Ctrl + T)', () => c('table'))}
              <MenuBtn
                big={!compact}
                icon={<TableCellEditRegular />}
                label="Cell Styles"
                tip="Cell Styles"
                items={[
                  { label: 'Good, Bad and Neutral', heading: true },
                  { label: 'Good', onClick: () => c('cellStyle', 'good') },
                  { label: 'Bad', onClick: () => c('cellStyle', 'bad') },
                  { label: 'Neutral', onClick: () => c('cellStyle', 'neutral') },
                  { label: 'Data and Model', heading: true },
                  { label: 'Input', onClick: () => c('cellStyle', 'input') },
                  { label: 'Note', onClick: () => c('cellStyle', 'note') },
                  { label: 'Titles and Headings', heading: true },
                  { label: 'Heading', onClick: () => c('cellStyle', 'header') },
                  { label: 'Total', onClick: () => c('cellStyle', 'total') },
                  { label: 'Normal', onClick: () => c('cellStyle', 'normal') },
                ]}
              />
            </Wrap>
          </Group>
          <Group name="Cells">
            <Wrap compact={compact}>
              {compact ? Ls('Insert', <TableInsertRowRegular />, NOT_COVERED) : L('Insert', <TableInsertRowRegular />, NOT_COVERED, true, true)}
              {compact ? Ls('Delete', <TableDeleteRowRegular />, NOT_COVERED) : L('Delete', <TableDeleteRowRegular />, NOT_COVERED, true, true)}
              <MenuBtn
                big={!compact}
                icon={<TableSettingsRegular />}
                label="Format"
                tip="Format"
                items={[
                  { label: 'Protection', heading: true },
                  { label: s.protected ? 'Unprotect Sheet…' : 'Protect Sheet…', icon: <ShieldLockRegular />, onClick: () => c('protect') },
                  { label: 'Lock Cell', icon: <LockClosedRegular />, checked: s.locked, onClick: () => c('lockCell') },
                  { label: 'Format Cells…', hint: 'Ctrl + 1', onClick: () => c('formatCells') },
                ]}
              />
            </Wrap>
          </Group>
          <Group name="Editing">
            <Col>
              <Btn showLabel icon={<AutosumRegular />} label="AutoSum" tip={'AutoSum (Alt + =)\nAdds up the numbers above. Press Enter to confirm.'} onClick={a.autosum} />
              <MenuBtn
                icon={<ArrowDownRegular />}
                label="Fill"
                tip="Fill"
                items={[
                  { label: 'Down', icon: <ArrowDownRegular />, hint: 'Ctrl + D', onClick: a.fillDown },
                  { label: 'Right', icon: <ArrowRightRegular />, hint: 'Ctrl + R', onClick: a.fillRight },
                  { label: 'Flash Fill', icon: <FlashRegular />, hint: 'Ctrl + E', onClick: a.flashFill },
                ]}
              />
              <MenuBtn
                icon={<EraserRegular />}
                label="Clear"
                tip="Clear"
                items={[
                  { label: 'Clear All', onClick: a.clearAll },
                  { label: 'Clear Formats', onClick: a.clearFormats },
                  { label: 'Clear Contents', hint: 'Delete', onClick: a.clearContents },
                  { label: 'Delete Comment', onClick: () => c('deleteComment') },
                ]}
              />
            </Col>
            <MenuBtn
              big={!compact}
              icon={<ArrowSortRegular />}
              label="Sort & Filter"
              tip="Sort & Filter"
              items={[
                { label: 'Sort A to Z', icon: <TextSortAscendingRegular />, onClick: () => c('sort', 'asc') },
                { label: 'Sort Z to A', icon: <TextSortDescendingRegular />, onClick: () => c('sort', 'desc') },
                { label: 'Custom Sort…', icon: <ArrowSortRegular />, onClick: () => c('sortDialog') },
                { label: 'Filter', icon: <FilterRegular />, hint: 'Ctrl + Shift + L', checked: s.filterOn, onClick: () => c('filter') },
                { label: 'Clear', icon: <FilterDismissRegular />, onClick: () => c('clearFilter') },
              ]}
            />
            <MenuBtn
              big={!compact}
              icon={<SearchRegular />}
              label="Find & Select"
              tip="Find & Select"
              items={[
                { label: 'Find…', hint: 'Ctrl + F', onClick: () => c('find') },
                { label: 'Replace…', hint: 'Ctrl + H', onClick: () => c('replace') },
                { label: 'Go To…', hint: 'Ctrl + G', onClick: () => c('goto') },
                { label: 'Go To Special…', onClick: () => c('gotoSpecial') },
              ]}
            />
          </Group>
        </>
      );
      break;
    case 'Insert':
      body = (
        <>
          <Group name="Tables">
            {B('PivotTable', <TableLightningRegular />, 'PivotTable\nSummarize data with drag and drop.', () => c('pivot'))}
            {B('Table', <TableRegular />, 'Table (Ctrl + T)', () => c('table'))}
          </Group>
          <Group name="Illustrations">
            {L('Pictures', <ImageRegular />, NOT_COVERED, !compact, true)}
            {L('Shapes', <ShapesRegular />, NOT_COVERED, !compact, true)}
          </Group>
          <Group name="Charts">
            {B('Recommended Charts', <ChartMultipleRegular />, 'Recommended Charts\nA clustered column chart of the selected data.', () => c('chart', 'column'))}
            <Col>
              <Btn showLabel icon={<DataBarVerticalRegular />} label="Column" tip="Insert Column Chart" onClick={() => c('chart', 'column')} />
              <Btn showLabel icon={<DataBarHorizontalRegular />} label="Bar" tip="Insert Bar Chart" onClick={() => c('chart', 'bar')} />
            </Col>
            <Col>
              <Btn showLabel icon={<DataLineRegular />} label="Line" tip="Insert Line Chart" onClick={() => c('chart', 'line')} />
              <Btn showLabel icon={<DataPieRegular />} label="Pie" tip="Insert Pie Chart" onClick={() => c('chart', 'pie')} />
            </Col>
          </Group>
          <Group name="Links">{L('Link', <LinkRegular />, NOT_COVERED, !compact)}</Group>
          <Group name="Comments">{B('Comment', <CommentAddRegular />, 'New Comment (Shift + F2)', () => c('comment'))}</Group>
        </>
      );
      break;
    case 'Page Layout':
      body = (
        <>
          <Group name="Page Setup">
            {L('Margins', <DocumentMarginsRegular />, NOT_COVERED, !compact, true)}
            <MenuBtn
              big={!compact}
              icon={<OrientationRegular />}
              label="Orientation"
              tip="Orientation"
              items={[
                { label: 'Portrait', checked: !s.landscape, onClick: () => c('orientation', 'portrait') },
                { label: 'Landscape', checked: s.landscape, onClick: () => c('orientation', 'landscape') },
              ]}
            />
            <MenuBtn
              big={!compact}
              icon={<PrintRegular />}
              label="Print Area"
              tip="Print Area"
              items={[
                { label: 'Set Print Area', onClick: () => c('printArea', 'set') },
                { label: 'Clear Print Area', onClick: () => c('printArea', 'clear') },
              ]}
            />
            {B('Print Titles', <TableFreezeRowRegular />, 'Print Titles\nRepeat the header row on every page.', () => c('printTitles'))}
          </Group>
          <Group name="Scale to Fit">
            <Col>
              <label className="rb-field">
                Width:
                <select aria-label="Width" value={s.fitWidth ? '1' : 'auto'} onChange={(e) => c('fitWidth', e.target.value)}>
                  <option value="auto">Automatic</option>
                  <option value="1">1 page</option>
                </select>
              </label>
              <label className="rb-field">
                Height:
                <select aria-label="Height" value="auto" onChange={() => {}}>
                  <option value="auto">Automatic</option>
                </select>
              </label>
            </Col>
            {B('Print Preview', <DocumentPrintRegular />, 'Print Preview (Ctrl + P)', () => c('preview'))}
          </Group>
          <Group name="Sheet Options">
            <Col>
              <span className="rb-caption">Gridlines</span>
              {gridlines}
            </Col>
          </Group>
        </>
      );
      break;
    case 'Formulas':
      body = (
        <>
        <Group name="Function Library">
          {B('Insert Function', <MathFormulaRegular />, 'Insert Function\nStart a formula in the active cell.', () => c('insertFn', ''))}
          <MenuBtn
            big={!compact}
            icon={<AutosumRegular />}
            label="AutoSum"
            tip={'AutoSum (Alt + =)'}
            items={[
              { label: 'Sum', onClick: a.autosum },
              { label: 'Average', onClick: () => c('autoFn', 'AVERAGE') },
              { label: 'Count Numbers', onClick: () => c('autoFn', 'COUNT') },
              { label: 'Max', onClick: () => c('autoFn', 'MAX') },
              { label: 'Min', onClick: () => c('autoFn', 'MIN') },
            ]}
          />
          {fnMenu('Logical', <BookOpenRegular />)}
          {fnMenu('Text', <TextCaseTitleRegular />)}
          {fnMenu('Date & Time', <CalendarLtrRegular />)}
          {fnMenu('Lookup & Reference', <SearchRegular />)}
          {fnMenu('Math & Trig', <MathFormulaRegular />)}
          {fnMenu('More Functions', <ChevronDownRegular />)}
        </Group>
        <Group name="Defined Names">
          {B('Name Manager', <TagRegular />, 'Name Manager\nCreate, edit and delete names for cells, constants and LAMBDA functions.', () => c('nameManager'))}
          <Col>
            <Btn showLabel icon={<TagRegular />} label="Define Name" tip={'Define Name\nGive the selected cells a name (or type one in the Name Box).'} onClick={() => c('nameManager')} />
            <Btn showLabel icon={<TableRegular />} label="Create from Selection" tip={'Create from Selection\nMake names from the labels next to your values.'} onClick={() => c('createNames')} />
          </Col>
        </Group>
        </>
      );
      break;
    case 'Automate':
      body = (
        <>
          <Group name="Office Scripts">
            {s.recording
              ? B('Stop', <RecordStopRegular />, 'Stop recording\nSave the steps as a script.', () => c('recordStop'), true)
              : B('Record Actions', <RecordRegular />, 'Record Actions\nExcel writes down what you do, so you can replay it with one click.', () => c('record'))}
            <MenuBtn
              big={!compact}
              icon={<CodeRegular />}
              label="All Scripts"
              tip="All Scripts\nOpen a script in the Code Editor, or run it."
              items={
                s.scripts.length
                  ? s.scripts.flatMap((n) => [
                      { label: `▶ Run ${n}`, onClick: () => c('runScript', n) },
                      { label: `${n}: open in Code Editor`, onClick: () => c('scriptOpen', n) },
                    ])
                  : [{ label: 'No scripts yet: click Record Actions', disabled: true, onClick: () => {} }]
              }
            />
          </Group>
          <Group name="Flows">{L('Automate Work', <FlowRegular />, 'Power Automate, outside this practice', !compact)}</Group>
        </>
      );
      break;
    case 'Data':
      body = (
        <>
          <Group name="Sort & Filter">
            <Col>
              <Btn icon={<TextSortAscendingRegular />} label="Sort A to Z" tip={'Sort A to Z\nSort by the column of the active cell, lowest first.'} onClick={() => c('sort', 'asc')} />
              <Btn icon={<TextSortDescendingRegular />} label="Sort Z to A" tip={'Sort Z to A\nSort by the column of the active cell, highest first.'} onClick={() => c('sort', 'desc')} />
            </Col>
            {B('Sort', <ArrowSortRegular />, 'Sort\nSort by several columns (Add Level).', () => c('sortDialog'))}
            {B('Filter', <FilterRegular />, 'Filter (Ctrl + Shift + L)', () => c('filter'), s.filterOn)}
            <Col>
              <Btn showLabel icon={<FilterDismissRegular />} label="Clear" tip="Clear all filters" onClick={() => c('clearFilter')} />
            </Col>
          </Group>
          <Group name="Data Tools">
            {L('Text to Columns', <TextColumnTwoRegular />, NOT_COVERED, !compact)}
            <Btn big={!compact} showLabel icon={<FlashRegular />} label="Flash Fill" tip={'Flash Fill (Ctrl + E)\nFill the column from your examples.'} onClick={a.flashFill} />
            {B('Remove Duplicates', <TableDeleteColumnRegular />, 'Remove Duplicates\nDelete repeated rows.', () => c('dups'))}
            {B('Data Validation', <CheckboxCheckedRegular />, 'Data Validation\nMake a drop-down list of allowed entries.', () => c('validation'))}
          </Group>
        </>
      );
      break;
    case 'Review':
      body = (
        <>
          <Group name="Proofing">{L('Spelling', <TextProofingToolsRegular />, NOT_COVERED, !compact)}</Group>
          <Group name="Comments">
            {B('New Comment', <CommentAddRegular />, 'New Comment (Shift + F2)', () => c('comment'))}
            {B('Delete', <CommentDismissRegular />, 'Delete Comment', () => c('deleteComment'))}
          </Group>
          <Group name="Protect">
            {B(s.protected ? 'Unprotect Sheet' : 'Protect Sheet', <ShieldLockRegular />, 'Protect Sheet\nStop changes to locked cells.', () => c('protect'), s.protected)}
          </Group>
        </>
      );
      break;
    case 'View':
      body = (
        <>
          <Group name="Show">
            <Col>{gridlines}</Col>
          </Group>
          <Group name="Zoom">{L('Zoom', <ZoomInRegular />, NOT_COVERED, !compact)}</Group>
          <Group name="Window">
            <MenuBtn
              big={!compact}
              icon={<TableFreezeRowRegular />}
              label="Freeze Panes"
              tip="Freeze Panes"
              items={[
                { label: 'Freeze Panes', hint: 'rows above the active cell', onClick: () => c('freeze', 'panes') },
                { label: 'Freeze Top Row', onClick: () => c('freeze', 'top') },
                { label: 'Unfreeze Panes', disabled: !s.frozen, onClick: () => c('freeze', 'none') },
              ]}
            />
          </Group>
        </>
      );
      break;
    case 'Table Design':
      body = s.table && (
        <>
          <Group name="Properties">
            <Col>
              <span className="rb-caption">Table Name:</span>
              <input
                className="rb-input"
                aria-label="Table Name"
                defaultValue={s.table.name}
                key={s.table.name}
                onKeyDown={(e) => {
                  e.stopPropagation();
                  if (e.key === 'Enter') c('tableName', (e.target as HTMLInputElement).value);
                }}
                onBlur={(e) => e.target.value !== s.table!.name && c('tableName', e.target.value)}
              />
            </Col>
          </Group>
          <Group name="Tools">
            {B('Summarize with PivotTable', <TableLightningRegular />, 'Summarize with PivotTable', () => c('pivot'))}
            {B('Convert to Range', <TableSettingsRegular />, 'Convert to Range\nKeep the look, remove the table.', () => c('tableConvert'))}
          </Group>
          <Group name="Table Style Options">
            <Col>
              {check('Header Row', true, () => {})}
              {check('Total Row', s.table.totalRow, () => c('tableTotal'))}
              {check('Banded Rows', s.table.banded, () => c('tableBanded'))}
            </Col>
            <Col>{check('Filter Button', s.table.filter, () => c('filter'))}</Col>
          </Group>
        </>
      );
      break;
    case 'PivotTable Analyze':
      body = (
        <>
          <Group name="Data">{B('Refresh', <ArrowClockwiseRegular />, 'Refresh\nUpdate the PivotTable from its source data.', () => c('pivotRefresh'))}</Group>
          <Group name="Filter">{B('Insert Slicer', <FilterRegular />, 'Insert Slicer\nClickable buttons to filter the PivotTable.', () => c('slicer'))}</Group>
          <Group name="Show">{B('Field List', <PanelRightRegular />, 'Field List', () => c('pivotPane'), s.pivotPane)}</Group>
          <Group name="Tools">{B('PivotChart', <ChartMultipleRegular />, 'PivotChart\nA column chart of the PivotTable.', () => c('chart', 'column'))}</Group>
        </>
      );
      break;
    case 'Chart Design':
      body = s.chart && (
        <>
          <Group name="Chart Layouts">
            <MenuBtn
              big={!compact}
              icon={<ChartMultipleRegular />}
              label="Add Chart Element"
              tip="Add Chart Element"
              items={[
                { label: 'Chart Title', checked: !!s.chart.title, onClick: () => c('chartEl', 'title') },
                { label: 'Data Labels', checked: s.chart.dataLabels, onClick: () => c('chartEl', 'labels') },
                { label: 'Legend', checked: s.chart.legend, onClick: () => c('chartEl', 'legend') },
              ]}
            />
          </Group>
          <Group name="Title">
            <Col>
              <span className="rb-caption">Chart title (say the point):</span>
              <input
                className="rb-input wide"
                aria-label="Chart title"
                defaultValue={s.chart.title}
                key={s.chart.id + s.chart.title}
                onKeyDown={(e) => {
                  e.stopPropagation();
                  if (e.key === 'Enter') c('chartTitle', (e.target as HTMLInputElement).value);
                }}
                onBlur={(e) => e.target.value !== s.chart!.title && c('chartTitle', e.target.value)}
              />
            </Col>
          </Group>
          <Group name="Type">
            <MenuBtn
              big={!compact}
              icon={<DataBarVerticalRegular />}
              label="Change Chart Type"
              tip="Change Chart Type"
              items={(['column', 'bar', 'line', 'pie'] as const).map((k) => ({
                label: k[0].toUpperCase() + k.slice(1),
                checked: s.chart!.kind === k,
                onClick: () => c('chartType', k),
              }))}
            />
            <MenuBtn
              big={!compact}
              icon={<DataLineRegular />}
              label="Series Chart Type"
              tip={'Change Series Chart Type\nDraw one series (e.g. Target) as a line over the columns: a combo chart.'}
              items={s.chartSeries.map((n, i) => ({ label: `Show “${n}” as a line`, checked: (s.chart!.lineSeries ?? []).includes(i), onClick: () => c('chartSeriesLine', String(i)) }))}
            />
            {B('Delete Chart', <EraserRegular />, 'Delete the chart (Delete)', () => c('chartDelete'))}
          </Group>
        </>
      );
      break;
    default:
      body = null;
  }

  return (
    <div className="ribbon" role="toolbar" aria-label="Ribbon" ref={rootRef}>
      <div className="rb-top">
        <div className="rb-qat" aria-label="Quick Access Toolbar">
          <button type="button" className="rb-btn small" title="Undo (Ctrl + Z)" aria-label="Undo" disabled={!s.canUndo} onMouseDown={keepFocus} onClick={a.undo}>
            <ArrowUndoRegular />
          </button>
          <button type="button" className="rb-btn small" title="Redo (Ctrl + Y)" aria-label="Redo" disabled={!s.canRedo} onMouseDown={keepFocus} onClick={a.redo}>
            <ArrowRedoRegular />
          </button>
        </div>
        <div className="rb-title">{title}</div>
        <div className="rb-saved" title="Your practice work is saved in this browser as you go.">
          <SaveRegular /> Saved in this browser
        </div>
        <button type="button" className="rb-share" onMouseDown={keepFocus} onClick={() => c('share')} title="Share (practice: nothing is sent)">
          <ShareRegular /> Share
        </button>
      </div>
      <div className="rb-tabs" role="tablist">
        {[...TABS, ...ctxTabs].map((t) => (
          <button
            key={t}
            type="button"
            role="tab"
            aria-selected={shownTab === t && t !== 'File'}
            className={`rb-tab ${t === 'File' ? 'file' : ''} ${ctxTabs.includes(t) ? 'ctx' : ''} ${shownTab === t && t !== 'File' ? 'on' : ''}`}
            onMouseDown={keepFocus}
            onClick={() => (t === 'File' ? setFileOpen((o) => !o) : setTab(t))}
          >
            {t}
          </button>
        ))}
      </div>
      {fileOpen && (
        <div className="rb-file" role="dialog" aria-label="File">
          <strong>File</strong>
          <p>
            In Excel, <b>File</b> is where you find New, Open, Save As, Print and Share. Here your practice work is
            saved automatically in this browser.
          </p>
          <div className="rb-file-btns">
            <button type="button" className="btn" onClick={() => { setFileOpen(false); c('preview'); }}>
              <PrintRegular /> Print (Ctrl + P)
            </button>
            <button type="button" className="ghost" onClick={() => { setFileOpen(false); c('share'); }}>
              <ShareRegular /> Share
            </button>
            <button type="button" className="ghost" onClick={() => setFileOpen(false)}>
              Back to the sheet
            </button>
          </div>
        </div>
      )}
      <div className="rb-body">{body}</div>
    </div>
  );
}

/** Paste-style button: the top runs the command, the bottom opens the options. */
function SplitBig({
  icon,
  label,
  tip,
  onClick,
  items,
}: {
  icon: React.ReactNode;
  label: string;
  tip: string;
  onClick: () => void;
  items: MenuItem[];
}) {
  const [open, setOpen] = useState(false);
  const ref = useOutsideClose(open, () => setOpen(false));
  return (
    <div className="rb-menu-wrap rb-splitbig" ref={ref}>
      <button type="button" className="rb-btn big top" title={tip} aria-label={label} onMouseDown={keepFocus} onClick={onClick}>
        <span className="rb-ico">{icon}</span>
      </button>
      <button type="button" className="rb-btn big bottom" aria-label={`${label} options`} aria-expanded={open} onMouseDown={keepFocus} onClick={() => setOpen((o) => !o)}>
        <span className="rb-label">
          {label}
          <ChevronDownRegular className="rb-caret" />
        </span>
      </button>
      {open && <MenuList items={items} close={() => setOpen(false)} />}
    </div>
  );
}


export { Btn, ColorBtn, Col, Group, MenuBtn, MenuList, Row, SplitBig, keepFocus, placeMenu, useOutsideClose };
