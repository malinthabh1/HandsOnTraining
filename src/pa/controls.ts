/** New controls as Power Apps Studio inserts them: default size, properties and names. */
import { CTRL_BASE, newId, nextName, usedNames, type Card, type Ctrl, type CtrlType, type ListCol, type PaApp } from './model';

export const SIZES: Record<CtrlType, [number, number]> = {
  label: [560, 70],
  button: [280, 70],
  textInput: [560, 70],
  dropdown: [320, 70],
  datePicker: [320, 70],
  gallery: [600, 760],
  form: [600, 820],
  icon: [64, 64],
  rect: [200, 100],
};

export const DEFAULT_PROPS: Record<CtrlType, Record<string, string>> = {
  label: { Text: '"Text"', Size: '21', Color: '', Fill: '', FontWeight: 'FontWeight.Normal', Visible: 'true' },
  button: { Text: '"Button"', OnSelect: '', Fill: '', Color: '', DisplayMode: 'DisplayMode.Edit', Visible: 'true' },
  textInput: { Default: '""', Placeholder: '""', OnChange: '', DisplayMode: 'DisplayMode.Edit', Visible: 'true' },
  dropdown: { Items: '["Option 1", "Option 2", "Option 3"]', Default: '', OnChange: '', DisplayMode: 'DisplayMode.Edit', Visible: 'true' },
  datePicker: { DefaultDate: 'Today()', DisplayMode: 'DisplayMode.Edit', Visible: 'true' },
  gallery: { Items: '', OnSelect: '', TemplateSize: '160', Fill: '', Visible: 'true' },
  form: { DataSource: '', Item: '', DefaultMode: 'FormMode.Edit', OnSuccess: '', OnFailure: '', Visible: 'true' },
  icon: { Icon: 'Icon.Add', Color: '', OnSelect: '', AccessibleLabel: '', DisplayMode: 'DisplayMode.Edit', Visible: 'true' },
  rect: { Fill: '', OnSelect: '', Visible: 'true' },
};

/** Properties the formula bar's drop-down lists, the default one first. */
export const PROP_ORDER: Record<CtrlType | 'screen' | 'app', string[]> = {
  label: ['Text', 'Size', 'Color', 'Fill', 'FontWeight', 'Visible', 'OnSelect'],
  button: ['OnSelect', 'Text', 'Fill', 'Color', 'DisplayMode', 'Visible'],
  textInput: ['Default', 'Placeholder', 'OnChange', 'DisplayMode', 'Visible'],
  dropdown: ['Items', 'Default', 'OnChange', 'DisplayMode', 'Visible'],
  datePicker: ['DefaultDate', 'DisplayMode', 'Visible'],
  gallery: ['Items', 'OnSelect', 'TemplateSize', 'Fill', 'Visible'],
  form: ['DataSource', 'Item', 'DefaultMode', 'OnSuccess', 'OnFailure', 'Visible'],
  icon: ['OnSelect', 'Icon', 'Color', 'AccessibleLabel', 'DisplayMode', 'Visible'],
  rect: ['Fill', 'OnSelect', 'Visible'],
  screen: ['Fill', 'OnVisible'],
  app: ['OnStart', 'Formulas'],
};

export const ctrl = (type: CtrlType, name: string, x: number, y: number, props: Record<string, string> = {}, size?: [number, number]): Ctrl => {
  const [w, h] = size ?? SIZES[type];
  return { id: newId('c'), name, type, x, y, w, h, props: { ...DEFAULT_PROPS[type], ...props } };
};

/** The template of a new vertical gallery: title, subtitle, body, an arrow and a separator. */
export function galleryTemplate(names: (base: string) => string, w = 600): Ctrl[] {
  return [
    ctrl('label', names('Title'), 24, 14, { Text: '""', Size: '20', FontWeight: 'FontWeight.Semibold' }, [w - 110, 40]),
    ctrl('label', names('Subtitle'), 24, 58, { Text: '""', Size: '16' }, [w - 110, 34]),
    ctrl('label', names('Body'), 24, 96, { Text: '""', Size: '14', Color: 'Color.Gray' }, [w - 110, 40]),
    ctrl('icon', names('NextArrow'), w - 74, 48, { Icon: 'Icon.ChevronRight', OnSelect: 'Select(Parent)', AccessibleLabel: '"View item details"' }, [52, 52]),
    ctrl('rect', names('Separator'), 0, 156, { Fill: 'Color.LightGray' }, [w, 2]),
  ];
}

/** A unique name for a new control: Label1, Label2… */
export function namer(app: PaApp, extra: Set<string> = new Set()) {
  const used = new Set([...usedNames(app), ...extra]);
  return (base: string) => {
    let i = 1;
    while (used.has(`${base}${i}`)) i++;
    const n = `${base}${i}`;
    used.add(n);
    return n;
  };
}

export function newCtrl(app: PaApp, type: CtrlType, x: number, y: number): Ctrl {
  const name = nextName(app, CTRL_BASE[type]);
  const c = ctrl(type, name, x, y);
  if (type === 'gallery') c.children = galleryTemplate(namer(app, new Set([name])), c.w);
  if (type === 'form') c.cards = [];
  return c;
}

/** Data cards for a form: one per field, named the way Power Apps names them. */
export function makeCards(app: PaApp, fields: ListCol[], keep: Card[] = []): Card[] {
  const name = namer(app);
  return fields.map((c) => keep.find((k) => k.field === c.name) ?? { field: c.name, card: name(`${c.name}_DataCard`), input: name('DataCardValue') });
}

/** Fill an empty gallery template from the list's columns, as Power Apps does when you pick a data source. */
export function mapTemplate(children: Ctrl[], cols: ListCol[]): Ctrl[] {
  const text = cols.filter((c) => c.type === 'text' && c.name !== 'Title');
  const picks: Record<string, string> = {
    Title: cols.some((c) => c.name === 'Title') ? 'ThisItem.Title' : '""',
    Subtitle: text[0] ? `ThisItem.${text[0].name}` : '""',
    Body: text[1] ? `ThisItem.${text[1].name}` : '""',
  };
  return children.map((k) => {
    const base = k.name.replace(/\d+$/, '');
    const cur = k.props.Text?.trim();
    if (k.type === 'label' && base in picks && (!cur || cur === '""')) return { ...k, props: { ...k.props, Text: picks[base] } };
    return k;
  });
}
