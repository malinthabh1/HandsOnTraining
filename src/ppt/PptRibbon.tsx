/**
 * A PowerPoint-style ribbon: the tabs and groups learners meet in PowerPoint for the web and
 * desktop. Commands this practice supports work; the few that don't sit in their real place and say so.
 */
import { useEffect, useRef, useState } from 'react';
import type React from 'react';
import {
  AccessibilityCheckmarkRegular,
  AlignBottomRegular,
  AlignCenterHorizontalRegular,
  AlignCenterVerticalRegular,
  AlignLeftRegular,
  AlignRightRegular,
  AlignTopRegular,
  ArrowRedoRegular,
  ArrowUndoRegular,
  BookOpenRegular,
  CheckmarkSquareRegular,
  ClipboardPasteRegular,
  CloudRegular,
  ColorFillRegular,
  CommentAddRegular,
  CommentRegular,
  CopyRegular,
  CutRegular,
  DataBarVerticalRegular,
  DesignIdeasRegular,
  EyeOffRegular,
  FlowchartRegular,
  FontDecreaseRegular,
  FontIncreaseRegular,
  GridRegular,
  GroupDismissRegular,
  GroupRegular,
  IconsRegular,
  ImageAltTextRegular,
  ImageRegular,
  LayerRegular,
  MicRegular,
  NotepadRegular,
  PaintBrushRegular,
  PersonVoiceRegular,
  PlayRegular,
  PresenterRegular,
  ShapesRegular,
  ShareRegular,
  SlideAddRegular,
  SlideLayoutRegular,
  SlideMicrophoneRegular,
  SlideSizeRegular,
  SlideTransitionRegular,
  SquareRegular,
  TableDeleteColumnRegular,
  TableDeleteRowRegular,
  TableInsertColumnRegular,
  TableInsertRowRegular,
  TableRegular,
  TextAlignCenterRegular,
  TextAlignLeftRegular,
  TextAlignRightRegular,
  TextBoldRegular,
  TextBulletListLtrRegular,
  TextClearFormattingRegular,
  TextColorRegular,
  TextIndentDecreaseRegular,
  TextIndentIncreaseRegular,
  TextItalicRegular,
  TextProofingToolsRegular,
  TextUnderlineRegular,
  TextboxRegular,
  CursorClickRegular,
} from '@fluentui/react-icons';
import { Btn, ColorBtn, Col, Group, MenuBtn, Row, SplitBig, keepFocus, placeMenu, useOutsideClose } from '../grid/Ribbon';
import { layoutNames, palette } from './plus';
import { MASTER_TABS, PlusGroups, plusCtx } from './PptPlusRibbon';
import { THEMES, variantOf, type Anim, type Deck, type Obj, type Transition } from './model';

export interface PState {
  name: string;
  cloud: boolean;
  autosave: boolean;
  canUndo: boolean;
  canRedo: boolean;
  bold: boolean;
  italic: boolean;
  underline: boolean;
  font: string;
  size: number;
  align: 'left' | 'center' | 'right';
  /** What is selected: drives the contextual tabs */
  sel: Obj[];
  editing: boolean;
  deck: Deck;
  transition: Transition;
  hidden: boolean;
  painter: boolean;
  pane: string | null;
  notes: boolean;
  view: string;
  /** Desktop app: the slide on screen, the chart bar picked, Animation Painter */
  slide?: string;
  point?: string | null;
  animPainter?: boolean;
}

export type Run = (name: string, arg?: string) => void;

const TABS = ['File', 'Home', 'Insert', 'Design', 'Transitions', 'Animations', 'Slide Show', 'Review', 'View'] as const;
const CTX = ['Shape Format', 'Picture Format', 'Graphics Format', 'Table Design', 'Table Layout', 'SmartArt Design'] as const;
type Tab = string;

export const PFONTS = ['Aptos', 'Calibri', 'Arial', 'Century Gothic', 'Segoe UI', 'Trebuchet MS', 'Georgia', 'Times New Roman', 'Comic Sans MS'];
export const PSIZES = [10, 12, 14, 16, 18, 20, 24, 28, 32, 36, 40, 44, 48, 54, 60];
const FONT_COLORS = ['#C00000', '#FF0000', '#0070C0', '#1E7145', '#7030A0', '#000000', '#7F7F7F', '#ED7D31'];
const FILLS = ['#156082', '#E97132', '#196B24', '#0F9ED5', '#A02B93', '#4EA72E', '#7F7F7F', '#000000'];
const EFFECTS: Transition['effect'][] = ['None', 'Fade', 'Push', 'Wipe', 'Morph'];
const ANIMS: (Anim['effect'] | 'None')[] = ['None', 'Appear', 'Fade', 'Fly In', 'Zoom'];
/** Emphasis, exit and a motion path, in the desktop app */
const ANIMS_PLUS: typeof ANIMS = [...ANIMS, 'Pulse', 'Fade Out', 'Lines'];

/** A gallery of big toggle tiles (themes, transitions, animations). */
function Tiles<T extends string>({ items, on, pick, label, render }: { items: T[]; on: (t: T) => boolean; pick: (t: T) => void; label: string; render?: (t: T) => React.ReactNode }) {
  return (
    <div className="pp-tiles" role="listbox" aria-label={label}>
      {items.map((t) => (
        <button key={t} type="button" role="option" aria-selected={on(t)} className={`pp-tile ${on(t) ? 'on' : ''}`} title={t} onMouseDown={keepFocus} onClick={() => pick(t)}>
          {render ? render(t) : <span className="pp-tile-ico">{t === 'None' ? '∅' : '★'}</span>}
          <span className="pp-tile-n">{t}</span>
        </button>
      ))}
    </div>
  );
}

function TableGridBtn({ run, big }: { run: Run; big: boolean }) {
  const [open, setOpen] = useState(false);
  const [hover, setHover] = useState<[number, number]>([0, 0]);
  const ref = useOutsideClose(open, () => setOpen(false));
  return (
    <div className="rb-menu-wrap" ref={ref}>
      <button type="button" className={`rb-btn ${big ? 'big' : 'small'} ${open ? 'on' : ''}`} title={'Table\nPoint at the grid to pick columns × rows.'} aria-label="Table" aria-expanded={open} onMouseDown={keepFocus} onClick={() => setOpen((o) => !o)}>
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
        </div>
      )}
    </div>
  );
}

export default function PptRibbon({ s, run, title, tab, setTab }: { s: PState; run: Run; title: string; tab: string; setTab: (t: string) => void }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const [compact, setCompact] = useState(false);
  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setCompact(el.clientWidth < 1280));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const kinds = new Set(s.sel.map((o) => o.kind));
  const one = s.sel.length === 1 ? s.sel[0] : null;
  const ctxTabs: Tab[] = [];
  if ([...kinds].some((k) => k === 'shape' || k === 'text' || k === 'title' || k === 'subtitle' || k === 'body')) ctxTabs.push('Shape Format');
  if (kinds.has('pic')) ctxTabs.push('Picture Format');
  if (kinds.has('icon')) ctxTabs.push('Graphics Format');
  if (one?.kind === 'table') ctxTabs.push('Table Design', 'Table Layout');
  if (one?.kind === 'smart') ctxTabs.push('SmartArt Design');
  const desk = !!s.deck.desktop;
  const inMaster = !!s.deck.inMaster;
  if (desk) ctxTabs.push(...plusCtx(s));
  const tabs: string[] = inMaster ? MASTER_TABS : desk ? TABS.flatMap((t) => (t === 'Review' ? ['Record', t] : [t])) : [...TABS];
  const shown: Tab = tabs.includes(tab) || ctxTabs.includes(tab) || (!desk && !(CTX as readonly string[]).includes(tab)) ? tab : inMaster ? 'Slide Master' : 'Home';

  const later = (f: string, w: string) => run('later', `${f}|${w}`);
  const L = (label: string, icon: React.ReactNode, where = 'the PowerPoint desktop app', big = false) => (
    <Btn label={label} icon={icon} tip={label} big={big && !compact} showLabel={big || compact} later={where} later_fn={later} app="PowerPoint" />
  );
  const B = (label: string, icon: React.ReactNode, tip: string, cmd: string, arg?: string, on?: boolean, disabled?: boolean) => (
    <Btn big={!compact} showLabel label={label} icon={icon} tip={tip} onClick={() => run(cmd, arg)} on={on} disabled={disabled} />
  );
  const S = (label: string, icon: React.ReactNode, tip: string, cmd: string, arg?: string, on?: boolean, showLabel = false) => (
    <Btn label={label} icon={icon} tip={tip} onClick={() => run(cmd, arg)} on={on} showLabel={showLabel} />
  );
  const check = (label: string, on: boolean, cmd: string, arg?: string) => (
    <button type="button" className="rb-check" onMouseDown={keepFocus} onClick={() => run(cmd, arg)} aria-pressed={on} title={label}>
      {on ? <CheckmarkSquareRegular /> : <SquareRegular />} {label}
    </button>
  );

  const layouts = (cmd: string) => layoutNames(s.deck).map((l) => ({ label: l, icon: <SlideLayoutRegular />, onClick: () => run(cmd, l) }));
  const arrange = (
    <MenuBtn
      icon={<LayerRegular />}
      label="Arrange"
      big={!compact}
      tip={'Arrange\nOrder, group and line up the selected objects.'}
      items={[
        { label: 'Order objects', heading: true },
        { label: 'Bring to Front', onClick: () => run('order', 'front') },
        { label: 'Bring Forward', onClick: () => run('order', 'forward') },
        { label: 'Send Backward', onClick: () => run('order', 'backward') },
        { label: 'Send to Back', onClick: () => run('order', 'back') },
        { label: 'Group objects', heading: true },
        { label: 'Group', icon: <GroupRegular />, hint: 'Ctrl + G', onClick: () => run('group') },
        { label: 'Ungroup', icon: <GroupDismissRegular />, hint: 'Ctrl + Shift + G', onClick: () => run('ungroup') },
        { label: 'Align', heading: true },
        { label: 'Align Left', icon: <AlignLeftRegular />, onClick: () => run('align', 'left') },
        { label: 'Align Center', icon: <AlignCenterHorizontalRegular />, onClick: () => run('align', 'center') },
        { label: 'Align Right', icon: <AlignRightRegular />, onClick: () => run('align', 'right') },
        { label: 'Align Top', icon: <AlignTopRegular />, onClick: () => run('align', 'top') },
        { label: 'Align Middle', icon: <AlignCenterVerticalRegular />, onClick: () => run('align', 'middle') },
        { label: 'Align Bottom', icon: <AlignBottomRegular />, onClick: () => run('align', 'bottom') },
        { label: 'Distribute Horizontally', onClick: () => run('distribute', 'h') },
        { label: 'Distribute Vertically', onClick: () => run('distribute', 'v') },
      ]}
    />
  );
  const shapes = (
    <MenuBtn
      icon={<ShapesRegular />}
      label="Shapes"
      big={!compact}
      tip={'Shapes\nHold Shift while resizing for a perfect square or circle.'}
      items={[
        { label: 'Rectangle', onClick: () => run('shape', 'rect') },
        { label: 'Rounded Rectangle', onClick: () => run('shape', 'round') },
        { label: 'Oval', onClick: () => run('shape', 'oval') },
        { label: 'Arrow: Right', onClick: () => run('shape', 'arrow') },
      ]}
    />
  );
  const altBtn = B('Alt Text', <ImageAltTextRegular />, 'Alt Text\nDescribe the picture for people using a screen reader.', 'alt');

  let body: React.ReactNode = null;
  switch (shown) {
    case 'Home':
      body = (
        <>
          <Group name="Clipboard">
            <SplitBig icon={<ClipboardPasteRegular />} label="Paste" tip="Paste (Ctrl + V)" onClick={() => run('paste')} items={[{ label: 'Keep Text Only (T)', icon: <ClipboardPasteRegular />, hint: 'Ctrl + Shift + V', onClick: () => run('paste', 'text') }]} />
            <Col>
              {S('Cut', <CutRegular />, 'Cut (Ctrl + X)', 'cut', undefined, undefined, !compact)}
              {S('Copy', <CopyRegular />, 'Copy (Ctrl + C)', 'copy', undefined, undefined, !compact)}
              {S('Format Painter', <PaintBrushRegular />, 'Format Painter\nClick in text with the look you want, click this, then drag over the text to change.', 'painter', undefined, s.painter, !compact)}
            </Col>
          </Group>
          <Group name="Slides">
            <SplitBig icon={<SlideAddRegular />} label="New Slide" tip={'New Slide (Ctrl + M)\nThe arrow shows all the layouts.'} onClick={() => run('newSlide')} items={layouts('newSlide')} />
            <Col>
              <MenuBtn icon={<SlideLayoutRegular />} label={compact ? '' : 'Layout'} tip={'Layout\nChange the layout of the selected slide. Text in the placeholders moves to the new ones.'} items={layouts('layout')} />
              {S('Reset', <ArrowUndoRegular />, 'Reset\nPut the placeholders back where the layout has them.', 'resetSlide', undefined, undefined, !compact)}
            </Col>
          </Group>
          <Group name="Font">
            <Col>
              <Row>
                <select className="wd-font" aria-label="Font" title="Font" value={PFONTS.includes(s.font) ? s.font : ''} onChange={(e) => run('font', e.target.value)}>
                  {!PFONTS.includes(s.font) && <option value="">{s.font}</option>}
                  {PFONTS.map((f) => (
                    <option key={f} value={f} style={{ fontFamily: f }}>
                      {f}
                    </option>
                  ))}
                </select>
                <select className="wd-size" aria-label="Font Size" title="Font Size" value={String(s.size)} onChange={(e) => run('size', e.target.value)}>
                  {!PSIZES.includes(s.size) && <option value={String(s.size)}>{s.size}</option>}
                  {PSIZES.map((z) => (
                    <option key={z} value={String(z)}>
                      {z}
                    </option>
                  ))}
                </select>
                {S('Increase Font Size', <FontIncreaseRegular />, 'Increase Font Size (Ctrl + Shift + >)', 'grow')}
                {S('Decrease Font Size', <FontDecreaseRegular />, 'Decrease Font Size (Ctrl + Shift + <)', 'shrink')}
                {S('Clear Formatting', <TextClearFormattingRegular />, 'Clear All Formatting (Ctrl + Space)\nBack to the theme font, size and colour.', 'clearFmt')}
              </Row>
              <Row>
                {S('Bold', <TextBoldRegular />, 'Bold (Ctrl + B)', 'bold', undefined, s.bold)}
                {S('Italic', <TextItalicRegular />, 'Italic (Ctrl + I)', 'italic', undefined, s.italic)}
                {S('Underline', <TextUnderlineRegular />, 'Underline (Ctrl + U)', 'underline', undefined, s.underline)}
                <ColorBtn icon={<TextColorRegular />} label="Font Color" tip="Font Color" colors={FONT_COLORS} initial="#C00000" apply={(c) => run('color', c ?? '')} />
              </Row>
            </Col>
          </Group>
          <Group name="Paragraph">
            <Col>
              <Row>
                {S('Bullets', <TextBulletListLtrRegular />, 'Bullets', 'bullets')}
                {S('Decrease List Level', <TextIndentDecreaseRegular />, 'Decrease List Level (Shift + Tab)', 'outdent')}
                {S('Increase List Level', <TextIndentIncreaseRegular />, 'Increase List Level (Tab)', 'indent')}
                <MenuBtn
                  icon={<FlowchartRegular />}
                  label={compact ? '' : 'Convert to SmartArt'}
                  tip={'Convert to SmartArt\nTurn the bullets in the selected box into a diagram.'}
                  items={[
                    { label: 'Basic Process', onClick: () => run('toSmart', 'process') },
                    { label: 'Basic Cycle', onClick: () => run('toSmart', 'cycle') },
                    { label: 'Vertical Bullet List', onClick: () => run('toSmart', 'list') },
                  ]}
                />
              </Row>
              <Row>
                {S('Align Left', <TextAlignLeftRegular />, 'Align Left (Ctrl + L)', 'talign', 'left', s.align === 'left')}
                {S('Center', <TextAlignCenterRegular />, 'Center (Ctrl + E)', 'talign', 'center', s.align === 'center')}
                {S('Align Right', <TextAlignRightRegular />, 'Align Right (Ctrl + R)', 'talign', 'right', s.align === 'right')}
              </Row>
            </Col>
          </Group>
          <Group name="Drawing">
            {shapes}
            {arrange}
          </Group>
          <Group name="Designer">{B('Designer', <DesignIdeasRegular />, 'Designer\nDesign ideas for the selected slide.', 'designer', undefined, s.pane === 'designer')}</Group>
          <Group name="Voice">{L('Dictate', <MicRegular />, 'PowerPoint with a microphone (Home > Dictate)', true)}</Group>
        </>
      );
      break;
    case 'Insert':
      body = (
        <>
          <Group name="Slides">
            <SplitBig icon={<SlideAddRegular />} label="New Slide" tip="New Slide (Ctrl + M)" onClick={() => run('newSlide')} items={layouts('newSlide')} />
          </Group>
          <Group name="Tables">
            <TableGridBtn run={run} big={!compact} />
          </Group>
          <Group name="Images">{B('Pictures', <ImageRegular />, 'Pictures › Stock Images', 'pictures')}</Group>
          <Group name="Illustrations">
            {shapes}
            {B('Icons', <IconsRegular />, 'Icons\nSimple pictures you can recolour.', 'icons')}
            {B('SmartArt', <FlowchartRegular />, 'SmartArt\nA process, cycle or list diagram.', 'smart', 'process')}
            {!desk && L('Chart', <DataBarVerticalRegular />, 'the PowerPoint desktop app (Insert > Chart)', true)}
          </Group>
          <Group name="Text">{B('Text Box', <TextboxRegular />, 'Text Box\nFor extra text. Titles go in the title placeholder.', 'textbox')}</Group>
          <Group name="Comments">{B('Comment', <CommentAddRegular />, 'New Comment (Ctrl + Alt + M)', 'comment')}</Group>
        </>
      );
      break;
    case 'Design':
      body = (
        <>
          <Group name="Themes">
            <Tiles
              label="Themes"
              items={THEMES.map((t) => t.name)}
              on={(n) => THEMES.find((t) => t.name === n)?.id === s.deck.theme}
              pick={(n) => run('theme', THEMES.find((t) => t.name === n)!.id)}
              render={(n) => {
                const t = THEMES.find((x) => x.name === n)!;
                const v = t.variants[0];
                return (
                  <span className={`pp-theme-sw d-${t.deco}`} style={{ background: v.bg, color: v.title, fontFamily: t.head, ['--b' as string]: v.band }}>
                    Aa
                    <i style={{ background: v.accent }} />
                  </span>
                );
              }}
            />
          </Group>
          <Group name="Variants">
            <div className="pp-variants" role="listbox" aria-label="Variants">
              {THEMES.find((t) => t.id === s.deck.theme)!.variants.map((v, i) => (
                <button key={i} type="button" role="option" aria-selected={s.deck.variant === i} aria-label={`Variant ${i + 1}`} title={`Variant ${i + 1}`} className={`pp-variant ${s.deck.variant === i ? 'on' : ''}`} onMouseDown={keepFocus} onClick={() => run('variant', String(i))}>
                  <span style={{ background: v.bg }}>
                    <i style={{ background: v.title }} />
                    <i style={{ background: v.accent }} />
                    <i style={{ background: v.band }} />
                  </span>
                </button>
              ))}
            </div>
          </Group>
          <Group name="Customize">
            <MenuBtn
              icon={<SlideSizeRegular />}
              label="Slide Size"
              big={!compact}
              tip={'Slide Size\nWidescreen (16:9) fits modern screens.'}
              items={[
                { label: 'Standard (4:3)', checked: s.deck.size === '4:3', onClick: () => run('slideSize', '4:3') },
                { label: 'Widescreen (16:9)', checked: s.deck.size === '16:9', onClick: () => run('slideSize', '16:9') },
              ]}
            />
            {L('Format Background', <ColorFillRegular />, 'the PowerPoint desktop app (Design > Format Background)', true)}
          </Group>
          <Group name="Designer">{B('Designer', <DesignIdeasRegular />, 'Designer\nDesign ideas for the selected slide.', 'designer', undefined, s.pane === 'designer')}</Group>
        </>
      );
      break;
    case 'Transitions':
      body = (
        <>
          <Group name="Preview">{B('Preview', <PlayRegular />, 'Preview the transition', 'previewTransition')}</Group>
          <Group name="Transition to This Slide">
            <Tiles label="Transitions" items={EFFECTS} on={(e) => s.transition.effect === e} pick={(e) => run('transition', e)} render={(e) => <span className={`pp-tile-ico fx-${e.toLowerCase()}`} />} />
          </Group>
          <Group name="Timing">
            <Col>
              <label className="pp-field">
                Duration
                <input type="number" min={0.25} max={5} step={0.25} value={s.transition.dur} aria-label="Duration (seconds)" onChange={(e) => run('duration', e.target.value)} />
              </label>
              {S('Apply To All', <SlideTransitionRegular />, 'Apply To All\nThe same transition and duration on every slide.', 'transitionAll', undefined, undefined, true)}
            </Col>
          </Group>
        </>
      );
      break;
    case 'Animations': {
      const a = one?.anim;
      const textish = one && !!one.paras;
      body = (
        <>
          <Group name="Preview">{B('Preview', <PlayRegular />, 'Preview the animations on this slide', 'previewAnim')}</Group>
          <Group name="Animation">
            {s.sel.length ? (
              <Tiles label="Animations" items={desk ? ANIMS_PLUS : ANIMS} on={(e) => (e === 'None' ? !a : a?.effect === e)} pick={(e) => run('anim', e)} render={(e) => <span className={`pp-tile-ico an-${e.replace(' ', '').toLowerCase()}`} />} />
            ) : (
              <p className="pp-hint">Select a placeholder, picture or shape on the slide first.</p>
            )}
            <MenuBtn
              icon={<CursorClickRegular />}
              label="Effect Options"
              big={!compact}
              tip={'Effect Options\nBy Paragraph shows bullets one at a time.'}
              items={one?.chart ? [
                { label: 'Chart Animation', heading: true },
                { label: 'As One Object', checked: !!a && !a.byCat, disabled: !a, onClick: () => run('byCat', 'off') },
                { label: 'By Category', checked: !!a?.byCat, disabled: !a, onClick: () => run('byCat', 'on') },
              ] : [
                { label: 'Sequence', heading: true },
                { label: 'As One Object', checked: !!a && !a.byPara, disabled: !a, onClick: () => run('byPara', 'off') },
                { label: 'By Paragraph', checked: !!a?.byPara, disabled: !a || !textish, onClick: () => run('byPara', 'on') },
              ]}
            />
          </Group>
          <Group name="Timing">
            <label className="pp-field">
              Start
              <select aria-label="Start" value={a?.start ?? 'click'} disabled={!a} onChange={(e) => run('animStart', e.target.value)}>
                <option value="click">On Click</option>
                <option value="with">With Previous</option>
                <option value="after">After Previous</option>
              </select>
            </label>
          </Group>
        </>
      );
      break;
    }
    case 'Slide Show':
      body = (
        <>
          <Group name="Start Slide Show">
            {B('From Beginning', <PlayRegular />, 'From Beginning\nF5 in the desktop app.', 'show', 'beginning')}
            {B('From Current Slide', <PresenterRegular />, 'From Current Slide\nShift + F5 in the desktop app.', 'show', 'current')}
            {L('Present Live', <SlideMicrophoneRegular />, 'PowerPoint for the web with Microsoft 365 (Slide Show > Present Live)', true)}
          </Group>
          <Group name="Rehearse">{B('Rehearse with Coach', <PersonVoiceRegular />, 'Rehearse with Coach\nFeedback on pace, filler words and reading the slides.', 'coach')}</Group>
          <Group name="Set Up">{B('Hide Slide', <EyeOffRegular />, 'Hide Slide\nThe slide stays in the file but is skipped in the show.', 'hide', undefined, s.hidden)}</Group>
        </>
      );
      break;
    case 'Review':
      body = (
        <>
          <Group name="Proofing">{B('Spelling', <TextProofingToolsRegular />, 'Spelling (F7)', 'spelling', undefined, s.pane === 'spelling')}</Group>
          <Group name="Accessibility">{B('Check Accessibility', <AccessibilityCheckmarkRegular />, 'Check Accessibility\nFinds missing titles and alt text.', 'accessibility', undefined, s.pane === 'access')}</Group>
          <Group name="Comments">
            {B('New Comment', <CommentAddRegular />, 'New Comment (Ctrl + Alt + M)', 'comment')}
            {B('Show Comments', <CommentRegular />, 'Show Comments', 'pane', 'comments', s.pane === 'comments')}
          </Group>
        </>
      );
      break;
    case 'View':
      body = (
        <>
          <Group name="Presentation Views">
            {B('Normal', <SlideLayoutRegular />, 'Normal\nWhere you build slides.', 'view', 'normal', s.view === 'normal')}
            {B('Slide Sorter', <GridRegular />, 'Slide Sorter\nAll the slides as tiles. Drag to reorder.', 'view', 'sorter', s.view === 'sorter')}
            {B('Reading View', <BookOpenRegular />, 'Reading View\nClick through the deck in this window.', 'view', 'reading', s.view === 'reading')}
          </Group>
          <Group name="Show">{B('Notes', <NotepadRegular />, 'Notes\nShow or hide the notes pane under the slide.', 'notes', undefined, s.notes)}</Group>
          {!desk && <Group name="Master Views">{L('Slide Master', <SlideLayoutRegular />, 'the PowerPoint desktop app (View > Slide Master)', true)}</Group>}
        </>
      );
      break;
    case 'Shape Format':
      body = (
        <>
          <Group name="Insert Shapes">
            {shapes}
            {B('Text Box', <TextboxRegular />, 'Text Box', 'textbox')}
          </Group>
          <Group name="Shape Styles">
            <ColorBtn text icon={<ColorFillRegular />} label="Shape Fill" tip="Shape Fill" colors={desk ? [...new Set([...palette(s.deck), ...FILLS])] : FILLS} initial="#156082" noneLabel="No Fill" apply={(c) => run('fill', c ?? '')} />
          </Group>
          <Group name="Arrange">
            {arrange}
            {altBtn}
          </Group>
        </>
      );
      break;
    case 'Picture Format':
      body = (
        <>
          <Group name="Accessibility">{altBtn}</Group>
          <Group name="Arrange">{arrange}</Group>
        </>
      );
      break;
    case 'Graphics Format':
      body = (
        <>
          <Group name="Graphics Styles">
            <ColorBtn icon={<ColorFillRegular />} label="Graphics Fill" tip={'Graphics Fill\nRecolour the icon. Theme colours match the deck.'} colors={[variantOf(s.deck).accent, ...FILLS]} initial={variantOf(s.deck).accent} apply={(c) => run('fill', c ?? '')} />
          </Group>
          <Group name="Accessibility">{altBtn}</Group>
          <Group name="Arrange">{arrange}</Group>
        </>
      );
      break;
    case 'Table Design': {
      const t = one?.table;
      body = t ? (
        <>
          <Group name="Table Style Options">
            <Col>
              {check('Header Row', t.header, 'tableOpt', 'header')}
              {check('Banded Rows', t.banded, 'tableOpt', 'banded')}
            </Col>
          </Group>
          <Group name="Table Styles">
            <Tiles
              label="Table Styles"
              items={['medium', 'light', 'dark', 'plain'] as const as unknown as string[]}
              on={(x) => t.style === x}
              pick={(x) => run('tableStyle', x)}
              render={(x) => (
                <span className={`pp-tstyle-sw st-${x}`}>
                  <i />
                  <i />
                  <i />
                </span>
              )}
            />
          </Group>
        </>
      ) : null;
      break;
    }
    case 'Table Layout':
      body = (
        <>
          <Group name="Rows & Columns">
            <Col>
              {S('Insert Below', <TableInsertRowRegular />, 'Insert Row Below', 'row', 'below', undefined, true)}
              {S('Insert Right', <TableInsertColumnRegular />, 'Insert Column Right', 'col', 'right', undefined, true)}
            </Col>
            <Col>
              {S('Delete Row', <TableDeleteRowRegular />, 'Delete Row', 'row', 'delete', undefined, true)}
              {S('Delete Column', <TableDeleteColumnRegular />, 'Delete Column', 'col', 'delete', undefined, true)}
            </Col>
          </Group>
          <Group name="Alignment">
            <Row>
              {S('Align Left', <TextAlignLeftRegular />, 'Align Left (Ctrl + L)', 'talign', 'left')}
              {S('Center', <TextAlignCenterRegular />, 'Center (Ctrl + E)', 'talign', 'center')}
              {S('Align Right', <TextAlignRightRegular />, 'Align Right (Ctrl + R)', 'talign', 'right')}
            </Row>
          </Group>
        </>
      );
      break;
    case 'SmartArt Design':
      body = one?.smart ? (
        <>
          <Group name="Create Graphic">
            {B('Text Pane', <TextboxRegular />, 'Text Pane\nType the SmartArt text as a list.', 'smartText', undefined, s.pane === 'smart')}
            {B('Add Shape', <ShapesRegular />, 'Add Shape', 'smartAdd')}
          </Group>
          <Group name="Layouts">
            <Tiles label="SmartArt layouts" items={['process', 'cycle', 'list']} on={(l) => one.smart!.layout === l} pick={(l) => run('smartLayout', l)} render={(l) => <span className={`pp-tile-ico sm-${l}`} />} />
          </Group>
          <Group name="Accessibility">{altBtn}</Group>
        </>
      ) : null;
      break;
    default:
      body = null;
  }

  return (
    <div className="ribbon wd-ribbon pp-ribbon" role="toolbar" aria-label="Ribbon" ref={rootRef}>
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
          <button type="button" className="rb-btn small" title="Start from Beginning" aria-label="Start from Beginning" onMouseDown={keepFocus} onClick={() => run('show', 'beginning')}>
            <PlayRegular />
          </button>
        </div>
        <button type="button" className="rb-title wd-title" title={`${title}\nClick to rename`} onMouseDown={keepFocus} onClick={() => run('rename')}>
          <b>{s.name}</b>
          <span>{s.cloud ? ' • Saved to OneDrive' : ' - PowerPoint'}</span>
          {s.cloud && <CloudRegular className="wd-cloud" />}
        </button>
        <span className="pp-top-gap" />
        <button type="button" className={`rb-btn small wd-cmt-btn ${s.pane === 'comments' ? 'on' : ''}`} title="Comments" aria-label="Comments" onMouseDown={keepFocus} onClick={() => run('pane', 'comments')}>
          <CommentRegular /> Comments
        </button>
        <button type="button" className="rb-btn small wd-cmt-btn" title="Slide Show from the current slide" aria-label="Present" onMouseDown={keepFocus} onClick={() => run('show', 'current')}>
          <PresenterRegular /> Present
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
      </div>
      <div className="rb-body">
        {body}
        {desk && <PlusGroups tab={shown} s={s} run={run} big={!compact} />}
      </div>
    </div>
  );
}
