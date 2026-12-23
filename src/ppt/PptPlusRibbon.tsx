/** The ribbon groups and tabs only the PowerPoint desktop app has (intermediate PowerPoint course). */
import type React from 'react';
import {
  ArrowClockwiseRegular,
  ArrowMinimizeRegular,
  CameraRegular,
  ClosedCaptionRegular,
  CollectionsRegular,
  ColorRegular,
  CropRegular,
  CursorClickRegular,
  CutRegular,
  DataBarVerticalRegular,
  DesktopRegular,
  DismissRegular,
  DocumentFooterRegular,
  EyeRegular,
  ImageOffRegular,
  LinkRegular,
  PaintBrushRegular,
  RecordRegular,
  RenameRegular,
  RulerRegular,
  SettingsRegular,
  ShapeUnionRegular,
  ShieldRegular,
  SlideAddRegular,
  SlideLayoutRegular,
  SlideMultipleRegular,
  TableEditRegular,
  TextFontRegular,
  TimerRegular,
  VideoClipRegular,
  ZoomInRegular,
  ListRegular,
} from '@fluentui/react-icons';
import { Btn, ColorBtn, Col, Group, MenuBtn } from '../grid/Ribbon';
import { COLOR_SETS, FONT_SETS, layoutUsed, MASTER, objName, palette, PH_LABEL } from './plus';
import type { PhType } from './model';
import type { PState, Run } from './PptRibbon';
import { SETUP } from './plusRun';

export const MASTER_TABS = ['File', 'Slide Master', 'Home', 'Insert', 'View'];
/** Contextual tabs for the desktop-app objects. */
export function plusCtx(s: PState): string[] {
  const kinds = new Set(s.sel.map((o) => o.kind));
  return [...(kinds.has('chart') ? ['Chart Design', 'Format'] : []), ...(kinds.has('video') ? ['Playback'] : []), ...(kinds.has('zoom') ? ['Zoom'] : [])];
}

const SHOWS = 'Slide Show';
export function PlusGroups({ tab, s, run, big }: { tab: string; s: PState; run: Run; big: boolean }): React.ReactNode {
  const d = s.deck;
  const one = s.sel.length === 1 ? s.sel[0] : null;
  const setup = { ...SETUP, ...d.setup };
  const slide = d.slides.find((x) => x.id === s.slide);
  const B = (label: string, icon: React.ReactNode, tip: string, cmd: string, arg?: string, on?: boolean, disabled?: boolean) => <Btn big={big} showLabel label={label} icon={icon} tip={tip} onClick={() => run(cmd, arg)} on={on} disabled={disabled} />;
  const S = (label: string, icon: React.ReactNode, tip: string, cmd: string, arg?: string, on?: boolean) => <Btn showLabel label={label} icon={icon} tip={tip} onClick={() => run(cmd, arg)} on={on} />;
  const check = (label: string, on: boolean, cmd: string, arg?: string) => (
    <label className="rb-check pq-rbck">
      <input type="checkbox" checked={on} onChange={() => run(cmd, arg)} /> {label}
    </label>
  );
  const num = (label: string, value: number, cmd: string, max = 30, disabled = false) => (
    <label className="pp-field">
      {label}
      <input key={`${label}${value}${one?.id}`} type="number" min={0} max={max} step={0.25} defaultValue={value} disabled={disabled} aria-label={label} onChange={(e) => run(cmd, e.target.value)} />
    </label>
  );
  const colors = (
    <MenuBtn
      icon={<ColorRegular />}
      label="Colors"
      big={big}
      tip={'Colors\nThe theme colours: dark text and six accents.'}
      items={[...COLOR_SETS.map((c) => ({ label: c.name, checked: (d.colors?.name ?? 'Office') === c.name, onClick: () => run('colorSet', c.name) })), ...(d.colors && !COLOR_SETS.some((c) => c.name === d.colors!.name) ? [{ label: d.colors.name, checked: true }] : []), { label: 'Customize Colors…', onClick: () => run('dlg', 'colors') }]}
    />
  );
  const fonts = (
    <MenuBtn
      icon={<TextFontRegular />}
      label="Fonts"
      big={big}
      tip={'Fonts\nOne font for headings, one for body text.'}
      items={[...FONT_SETS.map((c) => ({ label: c.name, checked: (d.fonts?.name ?? 'Office') === c.name, onClick: () => run('fontSet', c.name) })), ...(d.fonts && !FONT_SETS.some((c) => c.name === d.fonts!.name) ? [{ label: d.fonts.name, checked: true }] : []), { label: 'Customize Fonts…', onClick: () => run('dlg', 'fonts') }]}
    />
  );
  const footer = B('Header & Footer', <DocumentFooterRegular />, 'Header & Footer\nDate, slide number and footer text.', 'dlg', 'footer');

  switch (tab) {
    case 'Slide Master': {
      const onMaster = slide?.layout === MASTER;
      return (
        <>
          <Group name="Edit Master">
            {B('Insert Layout', <SlideAddRegular />, 'Insert Layout\nA new slide type for this template.', 'insertLayout')}
            <Col>
              {S('Delete', <DismissRegular />, 'Delete\nDelete the selected layout. Layouts in use stay.', 'deleteSheet')}
              <Btn showLabel label="Rename" icon={<RenameRegular />} tip={'Rename\nGive the layout a name people recognise.'} disabled={onMaster} onClick={() => run('dlg', 'layoutName')} />
            </Col>
          </Group>
          <Group name="Master Layout">
            <MenuBtn icon={<SlideLayoutRegular />} label="Insert Placeholder" big={big} tip={'Insert Placeholder\nA box that people fill on their slides.'} items={(Object.keys(PH_LABEL) as PhType[]).map((k) => ({ label: PH_LABEL[k], disabled: onMaster, onClick: () => run('ph', k) }))} />
            {footer}
          </Group>
          <Group name="Background">
            {colors}
            {fonts}
          </Group>
          <Group name="Close">{B('Close Master View', <DismissRegular />, 'Close Master View\nBack to your slides.', 'closeMaster')}</Group>
        </>
      );
    }
    case 'Home':
      return (
        <>
          {!d.inMaster && (
            <Group name="Desktop app">
              <MenuBtn
                icon={<SlideMultipleRegular />}
                label="Section"
                big={big}
                tip={'Section\nOrganise a long deck.'}
                items={[
                  { label: 'Add Section', onClick: () => run('secAdd') },
                  { label: 'Rename Section', disabled: !slide?.sec, onClick: () => run('dlg', `secName|${slide?.sec}`) },
                  { label: 'Remove Section', disabled: !slide?.sec, onClick: () => run('secRemove', slide?.sec) },
                  { label: 'Collapse All', disabled: !d.sections?.length, onClick: () => run('secAll', 'close') },
                  { label: 'Expand All', disabled: !d.sections?.length, onClick: () => run('secAll', 'open') },
                ]}
              />
              {B('Reuse Slides', <CollectionsRegular />, 'Reuse Slides\nBring in slides from another deck.', 'pane', 'reuse', s.pane === 'reuse')}
            </Group>
          )}
          <Group name="Editing">
            <MenuBtn icon={<ArrowClockwiseRegular />} label="Replace" big={big} tip={'Replace\nSwap a font on every slide at once.'} items={[{ label: 'Replace Fonts…', onClick: () => run('dlg', 'replaceFonts') }]} />
            <MenuBtn icon={<CursorClickRegular />} label="Select" big={big} tip={'Select\nSelect All, or open the Selection Pane.'} items={[{ label: 'Select All', hint: 'Ctrl + A', onClick: () => run('selectAll') }, { label: 'Selection Pane…', hint: 'Alt + F10', onClick: () => run('pane', 'selection') }]} />
          </Group>
        </>
      );
    case 'Insert':
      return (
        <>
          <Group name="Charts">{B('Chart', <DataBarVerticalRegular />, 'Chart\nColumn, bar or line, with its own data sheet.', 'dlg', 'chart')}</Group>
          <Group name="Media">
            <MenuBtn icon={<VideoClipRegular />} label="Video" big={big} tip={'Video\nInsert a short clip.'} items={[{ label: 'Stock Videos…', onClick: () => run('video') }]} />
            {B('Cameo', <CameraRegular />, 'Cameo\nYour live camera inside the slide.', 'cameo')}
          </Group>
          {!d.inMaster && (
            <Group name="Links">
              <MenuBtn
                icon={<ZoomInRegular />}
                label="Zoom"
                big={big}
                tip={'Zoom\nTiles that jump to a section or a slide while you present.'}
                items={[
                  { label: 'Summary Zoom', onClick: () => run('dlg', 'zoom|summary') },
                  { label: 'Section Zoom', onClick: () => run('dlg', 'zoom|section') },
                  { label: 'Slide Zoom', onClick: () => run('dlg', 'zoom|slide') },
                ]}
              />
              {B('Link', <LinkRegular />, 'Link (Ctrl + K)\nA slide, a file or a web page.', 'dlg', 'link')}
              <MenuBtn
                icon={<CursorClickRegular />}
                label="Action Buttons"
                big={big}
                tip={'Action Buttons\nIn PowerPoint they are at the end of Insert › Shapes.'}
                items={[
                  { label: 'Go Back or Previous', onClick: () => run('action', 'prev') },
                  { label: 'Go Forward or Next', onClick: () => run('action', 'next') },
                  { label: 'Go Home', onClick: () => run('action', 'first') },
                ]}
              />
            </Group>
          )}
          <Group name="Header">{footer}</Group>
        </>
      );
    case 'Design':
      return (
        <Group name="Variants ▾">
          {colors}
          {fonts}
          {B('Browse for Themes', <CollectionsRegular />, 'Browse for Themes\nApply a template or another deck’s theme.', 'dlg', 'browse')}
        </Group>
      );
    case 'Transitions':
      return s.transition.effect === 'Morph' ? (
        <Group name="Effect Options">
          <Col>
            {(['objects', 'words', 'chars'] as const).map((k) => (
              <label key={k} className="rb-check pq-rbck">
                <input type="radio" checked={(s.transition.opt ?? 'objects') === k} onChange={() => run('morphOpt', k)} /> {{ objects: 'Objects', words: 'Words', chars: 'Characters' }[k]}
              </label>
            ))}
          </Col>
        </Group>
      ) : null;
    case 'Animations': {
      const a = one?.anim;
      const others = slide?.objs.filter((o) => o.id !== one?.id) ?? [];
      return (
        <>
          <Group name="Advanced Animation">
            {B('Animation Pane', <ListRegular />, 'Animation Pane\nSee, reorder and time every animation.', 'pane', 'anim', s.pane === 'anim')}
            <Col>
              <MenuBtn icon={<CursorClickRegular />} label="Trigger" tip={'Trigger\nStart when an object is clicked.'} items={[{ label: 'On Click of', heading: true }, ...others.map((o) => ({ label: objName(slide!, o), disabled: !a, checked: a?.trigger === o.id, onClick: () => run('trigger', o.id) })), { label: 'No trigger', disabled: !a?.trigger, onClick: () => run('trigger', '') }]} />
              {S('Animation Painter', <PaintBrushRegular />, 'Animation Painter\nCopy this animation, then click another object.', 'animPainter', undefined, s.animPainter)}
            </Col>
          </Group>
          <Group name="Time">
            <Col>
              {num('Duration', a?.dur ?? 0.5, 'animDur', 30, !a)}
              {num('Delay', a?.delay ?? 0, 'animDelay', 30, !a)}
            </Col>
            {one?.chart && (
              <Col>
                {check('By Category', !!a?.byCat, 'byCat', a?.byCat ? 'off' : 'on')}
              </Col>
            )}
          </Group>
        </>
      );
    }
    case SHOWS:
      return (
        <>
          <Group name="Custom">{B('Custom Slide Show', <SlideMultipleRegular />, 'Custom Slide Show\nPick slides for one audience.', 'dlg', 'shows')}</Group>
          <Group name="Set Up Show">
            {B('Set Up Slide Show', <SettingsRegular />, 'Set Up Slide Show\nLoop, kiosk mode and timings.', 'dlg', 'setup')}
            {B('Rehearse Timings', <TimerRegular />, 'Rehearse Timings\nRun the show and keep the time of each slide.', 'rehearse')}
            {check('Use Timings', setup.timings, 'setup', 'timings')}
          </Group>
          <Group name="Monitors">
            <Col>
              <label className="pp-field">
                <DesktopRegular /> Monitor
                <select aria-label="Monitor" value={setup.monitor} onChange={(e) => run('monitor', e.target.value)}>
                  <option>Automatic</option>
                  <option>Primary Monitor (Laptop)</option>
                  <option>Monitor 2 (Projector)</option>
                </select>
              </label>
              {check('Use Presenter View', setup.presenter, 'setup', 'presenter')}
            </Col>
          </Group>
          <Group name="Captions & Subtitles">
            <label className="pp-field">
              <ClosedCaptionRegular /> Subtitles
              <select aria-label="Subtitles" value={setup.subtitles ?? ''} onChange={(e) => run('subLang', e.target.value)}>
                <option value="">Off</option>
                <option>English</option>
                <option>Sinhala</option>
                <option>Tamil</option>
                <option>Arabic</option>
              </select>
            </label>
          </Group>
        </>
      );
    case 'Record':
      return (
        <>
          <Group name="Camera">{B('Cameo', <CameraRegular />, 'Cameo\nYour live camera inside the slide.', 'cameo')}</Group>
          <Group name="Record">
            {B('From Beginning', <RecordRegular />, 'Record from the first slide', 'record', 'beginning')}
            {B('From Current Slide', <RecordRegular />, 'Record from this slide', 'record', 'current')}
          </Group>
          <Group name="Manage">
            <MenuBtn
              icon={<DismissRegular />}
              label="Clear Video"
              big={big}
              tip={'Clear\nDelete a recording so you can do that slide again.'}
              items={[
                { label: 'Clear Recording on Current Slide', disabled: !slide?.rec, onClick: () => run('clearRec', 'slide') },
                { label: 'Clear Recordings on All Slides', disabled: !d.slides.some((x) => x.rec), onClick: () => run('clearRec', 'all') },
              ]}
            />
            <span className="wx-rec">{slide?.rec ? `This slide: ${slide.rec.secs} s recorded${slide.rec.cam ? ', with camera' : ''}` : 'This slide has no recording'}</span>
          </Group>
          <Group name="Export">{B('Export to Video', <VideoClipRegular />, 'Export to Video\nMP4 with your timings and narration.', 'dlg', 'video')}</Group>
        </>
      );
    case 'Review':
      return (
        <Group name="Accessibility and file">
          {B('Reading Order Pane', <ListRegular />, 'Reading Order Pane\nThe order a screen reader follows.', 'pane', 'reading', s.pane === 'reading')}
          <MenuBtn icon={<ShieldRegular />} label="Sensitivity" big={big} tip={'Sensitivity\nIn PowerPoint this is on the Home tab, if your company uses labels.'} items={['General', 'Internal', 'Confidential'].map((l) => ({ label: l, checked: d.label === l, onClick: () => run('label', l) }))} />
        </Group>
      );
    case 'View':
      return (
        <>
          {!d.inMaster && <Group name="Masters">{B('Slide Master', <SlideLayoutRegular />, 'Slide Master\nThe design of every slide, in one place.', 'slideMaster')}</Group>}
          {d.inMaster && <Group name="Masters">{B('Close Master View', <DismissRegular />, 'Back to your slides', 'closeMaster')}</Group>}
          <Group name="Guides">{B('Guides', <RulerRegular />, 'Guides (Alt + F9)\nDrag to move one, Ctrl + drag to add one.', 'guides', undefined, !!d.guides?.on)}</Group>
        </>
      );
    case 'Shape Format':
      return (
        <>
          <Group name="Merge">
            <MenuBtn
              icon={<ShapeUnionRegular />}
              label="Merge Shapes"
              big={big}
              tip={'Merge Shapes\nClick the shape to keep first, then Shift + click the other.'}
              items={['Union', 'Combine', 'Fragment', 'Intersect', 'Subtract'].map((x) => ({ label: x, disabled: s.sel.length < 2, onClick: () => run('merge', x.toLowerCase()) }))}
            />
          </Group>
          <Group name="Size">
            {B('Size & Position', <RulerRegular />, 'Size & Position\nExact numbers in the Format pane.', 'pane', 'format', s.pane === 'format')}
            {B('Selection Pane', <EyeRegular />, 'Selection Pane (Alt + F10)\nName, hide and reorder objects.', 'pane', 'selection', s.pane === 'selection')}
          </Group>
        </>
      );
    case 'Picture Format':
      return (
        <>
          <Group name="Adjust">
            {B('Remove Background', <ImageOffRegular />, 'Remove Background', 'noBg', undefined, !!one?.noBg)}
            {B('Compress Pictures', <ArrowMinimizeRegular />, 'Compress Pictures\nMake a large file smaller.', 'dlg', 'compress')}
          </Group>
          <Group name="Size">
            <MenuBtn
              icon={<CropRegular />}
              label="Crop"
              big={big}
              tip={'Crop\nThe same shape for every picture.'}
              items={[
                { label: 'Crop to Shape', heading: true },
                { label: 'Oval', checked: one?.crop?.shape === 'oval', onClick: () => run('cropShape', 'oval') },
                { label: 'Rounded Rectangle', checked: one?.crop?.shape === 'round', onClick: () => run('cropShape', 'round') },
                { label: 'Rectangle', onClick: () => run('cropShape', 'none') },
                { label: 'Aspect Ratio', heading: true },
                ...['1:1', '4:3', '16:9'].map((r) => ({ label: r, checked: one?.crop?.ratio === r, onClick: () => run('cropRatio', r) })),
              ]}
            />
            {B('Size & Position', <RulerRegular />, 'Size & Position', 'pane', 'format', s.pane === 'format')}
          </Group>
        </>
      );
    case 'Chart Design':
      return one?.chart ? (
        <>
          <Group name="Chart Layouts">
            <Col>
              {check('Chart Title', one.chart.title, 'chartOpt', 'title')}
              {check('Data Labels', one.chart.labels, 'chartOpt', 'labels')}
              {check('Legend', one.chart.legend, 'chartOpt', 'legend')}
            </Col>
            <Col>
              {check('Gridlines', one.chart.gridlines, 'chartOpt', 'gridlines')}
              {check('Value Axis', one.chart.axis, 'chartOpt', 'axis')}
            </Col>
          </Group>
          <Group name="Data">{B('Edit Data', <TableEditRegular />, 'Edit Data\nOpen the chart’s data sheet.', 'dlg', `chartData|${one.id}`)}</Group>
          <Group name="Type">
            <MenuBtn icon={<DataBarVerticalRegular />} label="Change Chart Type" big={big} tip="Change Chart Type" items={([['col', 'Clustered Column'], ['bar', 'Clustered Bar'], ['line', 'Line with Markers']] as const).map(([k, l]) => ({ label: l, checked: one.chart!.type === k, onClick: () => run('chartType', k) }))} />
          </Group>
          <Group name="Accessibility">{B('Alt Text', <EyeRegular />, 'Alt Text', 'alt')}</Group>
        </>
      ) : null;
    case 'Format':
      return one?.chart ? (
        <>
          <Group name="Current Selection">
            <span className="wx-rec">{s.point ? `Bar: ${one.chart.cats[Number(s.point.split(',')[1])]}` : 'All the bars'}</span>
          </Group>
          <Group name="Shape Styles">
            <ColorBtn icon={<ColorRegular />} label="Shape Fill" tip={'Shape Fill\nAll the bars, or the one you clicked.'} colors={[...palette(d), '#BFBFBF', '#A6A6A6', '#C00000']} initial="#BFBFBF" apply={(c) => run('fill', c ?? '')} />
          </Group>
          <Group name="Arrange">
            {B('Size & Position', <RulerRegular />, 'Size & Position\nExact numbers in the Format pane.', 'pane', 'format', s.pane === 'format')}
            {B('Selection Pane', <EyeRegular />, 'Selection Pane (Alt + F10)\nName, hide and reorder objects.', 'pane', 'selection', s.pane === 'selection')}
          </Group>
        </>
      ) : null;
    case 'Playback':
      return one?.video ? (
        <>
          <Group name="Editing">
            {B('Trim Video', <CutRegular />, 'Trim Video\nKeep only the part you need.', 'dlg', 'trim')}
            <Col>
              {num('Fade In', one.video.fadeIn, 'vFadeIn')}
              {num('Fade Out', one.video.fadeOut, 'vFadeOut')}
            </Col>
          </Group>
          <Group name="Video Options">
            <label className="pp-field">
              Start
              <select aria-label="Start" value={one.video.auto ? 'auto' : 'click'} onChange={(e) => run('vAuto', e.target.value)}>
                <option value="click">When Clicked On</option>
                <option value="auto">Automatically</option>
              </select>
            </label>
          </Group>
          <Group name="Caption Options">{B('Insert Captions', <ClosedCaptionRegular />, 'Insert Captions\nFor people who can’t hear the video.', 'vCaptions', undefined, !!one.video.captions)}</Group>
          <Group name="Accessibility">{B('Alt Text', <EyeRegular />, 'Alt Text', 'alt')}</Group>
        </>
      ) : null;
    case 'Zoom':
      return one?.zoom ? <Group name="Zoom Options">{check('Return to Zoom', one.zoom.ret, 'zoomRet')}</Group> : null;
    default:
      return null;
  }
}
export { layoutUsed };
