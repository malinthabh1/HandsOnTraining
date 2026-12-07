export type NumFmt = 'general' | 'number' | 'currency' | 'percent' | 'date' | 'text';

export interface CellStyle {
  bold?: boolean;
  italic?: boolean;
  /** Named fills keep the palette in CSS: header, input (yellow "your cells"), note, total */
  fill?: 'header' | 'input' | 'note' | 'total' | 'title';
  align?: 'left' | 'center' | 'right' | 'centerAcross';
  color?: 'muted' | 'accent';
  underline?: boolean;
  /** Learner-chosen fill and font colours (hex) */
  bg?: string;
  fc?: string;
  wrap?: boolean;
  border?: boolean;
}

export interface Cell {
  /** Stored constant. Strings that look like numbers are "numbers stored as text". */
  v?: number | string | boolean | null;
  /** Formula text without the leading "=" */
  f?: string;
  fmt?: NumFmt;
  /** Decimal places for number / currency / percent formats */
  dec?: number;
  s?: CellStyle;
  /** "Ignore Error" was chosen for the number-stored-as-text warning */
  ign?: boolean;
  /** false = unlocked (editable when the sheet is protected). Cells are locked by default. */
  locked?: boolean;
}

export interface CellError {
  error: '#DIV/0!' | '#NAME?' | '#REF!' | '#VALUE!' | '#N/A' | '#NUM!' | '#SPILL!' | '#CALC!';
}

export type Value = number | string | boolean | null | CellError;

export interface Pt {
  r: number;
  c: number;
}

/** A rectangular range, always normalised so r1<=r2, c1<=c2 */
export interface Rng {
  r1: number;
  c1: number;
  r2: number;
  c2: number;
}

/** Selection: the active cell plus the far corner, plus extra ranges (Ctrl + click, Go To Special). */
export interface Selection {
  active: Pt;
  focus: Pt;
  more?: Rng[];
}

export type CfKind = 'gt' | 'lt' | 'between' | 'eq' | 'text' | 'dup' | 'top' | 'bottom' | 'aboveAvg' | 'dataBar' | 'colorScale' | 'formula';
export type CfStyle = 'red' | 'yellow' | 'green';

export interface CfRule {
  id: string;
  range: Rng;
  kind: CfKind;
  v1?: number | string;
  v2?: number;
  style?: CfStyle;
  /** 'formula' rules: written for the top-left cell of the range, without "=" */
  f?: string;
}

export interface TableDef {
  name: string;
  /** Header row through last body row (the total row, when shown, is r2 + 1) */
  range: Rng;
  totalRow: boolean;
  banded: boolean;
}

export interface FilterDef {
  /** Header row is range.r1 */
  range: Rng;
  /** Per column: allowed display texts, or top-N by value */
  criteria: Record<number, { values?: string[]; top?: number }>;
}

export interface ValidationDef {
  range: Rng;
  list: string[];
  /** A formula source such as $G$2# or $A$2:$A$9 (without "="): the list is read from it */
  source?: string;
}

export type ChartKind = 'column' | 'bar' | 'line' | 'pie';

export interface ChartDef {
  id: string;
  kind: ChartKind;
  range: Rng;
  title: string;
  x: number;
  y: number;
  w: number;
  h: number;
  dataLabels: boolean;
  legend: boolean;
  /** Combo chart: series (by index) drawn as a line over the columns */
  lineSeries?: number[];
}

export type Agg = 'sum' | 'count' | 'average' | 'max' | 'min';

/** Show Values As: how a value field is displayed */
export type ShowAs = 'none' | 'pctTotal' | 'running' | 'rank';

export interface PivotValue {
  field: string;
  agg: Agg;
  showAs?: ShowAs;
}

export interface PivotDef {
  id: string;
  source: { sheet: string; range: Rng };
  at: Pt;
  rows: string[];
  cols: string[];
  values: PivotValue[];
  /** Date field grouped into weeks (7 days from the first date) or months */
  group?: { field: string; by: 'week' | 'month' };
  filter?: { field: string; value: string | null };
  /** A slicer: clickable buttons that filter the pivot by one field */
  slicer?: { field: string; value: string | null; x: number; y: number };
  /** Cells written by the last refresh, so the next refresh can clear them */
  out?: Rng;
}

export interface PageSetup {
  landscape?: boolean;
  fitWidth?: boolean;
  /** Rows to repeat at the top of each page (count from row 1) */
  titleRows?: number;
  area?: Rng;
}

export interface CommentDef {
  text: string;
  author: string;
}

export interface Sheet {
  name: string;
  rows: number;
  cols: number;
  cells: Record<string, Cell>;
  colW?: Record<number, number>;
  sel: Selection;
  tabColor?: string;
  hiddenRows?: Record<number, true>;
  frozenRows?: number;
  cf?: CfRule[];
  tables?: TableDef[];
  filter?: FilterDef;
  validations?: ValidationDef[];
  charts?: ChartDef[];
  pivots?: PivotDef[];
  page?: PageSetup;
  comments?: Record<string, CommentDef>;
  protected?: boolean;
  /** Gridlines turned off (View › Gridlines) */
  noGrid?: boolean;
}

/** A step recorded by Automate › Record Actions */
export type ScriptStep =
  | { kind: 'sort'; sheet: string; range: Rng; col: number; desc: boolean; header: boolean }
  | { kind: 'format'; sheet: string; range: Rng; fmt: NumFmt; dec?: number }
  | { kind: 'value'; sheet: string; r: number; c: number; text: string }
  | { kind: 'refresh'; sheet: string };

export interface ScriptDef {
  name: string;
  steps: ScriptStep[];
}

export interface Workbook {
  sheets: Sheet[];
  active: number;
  /** Defined names: name → what it refers to, as a formula without "=" (e.g. Data!$K$2, or LAMBDA(…)) */
  names?: Record<string, string>;
  /** Office Scripts saved with the workbook */
  scripts?: ScriptDef[];
}

export const isError = (v: unknown): v is CellError =>
  typeof v === 'object' && v !== null && 'error' in v;
