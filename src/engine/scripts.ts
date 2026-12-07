/**
 * Office Scripts, the practice version: Automate › Record Actions writes down the steps
 * (sort, number format, typing, refresh) and Run plays them back on today's data.
 */
import { addr, key, rangeAddr } from './addr';
import { parseInput } from './format';
import { refreshPivot, sortRange } from './data';
import { currentRegion, withCells } from './sheet';
import type { Cell, NumFmt, ScriptDef, ScriptStep, Workbook } from './types';

const FMT_CODE: Record<NumFmt, string> = {
  general: 'General',
  number: '#,##0',
  currency: '$#,##0.00',
  percent: '0%',
  date: 'dd-mmm-yy',
  text: '@',
};

function fmtCode(fmt: NumFmt, dec?: number): string {
  const d = dec ? `.${'0'.repeat(dec)}` : '';
  if (fmt === 'number') return `#,##0${d}`;
  if (fmt === 'percent') return `0${d}%`;
  if (fmt === 'currency') return `$#,##0${d || '.00'}`;
  return FMT_CODE[fmt];
}

/** Play one recorded step on the workbook. */
export function applyStep(wb: Workbook, step: ScriptStep): Workbook {
  const idx = wb.sheets.findIndex((s) => s.name === step.sheet);
  if (idx < 0) return wb;
  let s = wb.sheets[idx];
  switch (step.kind) {
    case 'sort': {
      // The data may have grown since recording: sort the table or block it is in now.
      const t = (s.tables ?? []).find((x) => step.range.r1 >= x.range.r1 && step.range.r1 <= x.range.r2 && step.range.c1 >= x.range.c1 && step.range.c1 <= x.range.c2);
      const g = t ? t.range : currentRegion(s, { r: step.range.r1, c: step.range.c1 });
      s = sortRange(s, g, [{ col: step.col, desc: step.desc }], step.header);
      break;
    }
    case 'format': {
      const ch: [number, number, Cell | null][] = [];
      for (let r = step.range.r1; r <= step.range.r2; r++)
        for (let c = step.range.c1; c <= step.range.c2; c++) {
          const next: Cell = { ...(s.cells[key(r, c)] ?? {}), fmt: step.fmt };
          if (step.dec === undefined) delete next.dec;
          else next.dec = step.dec;
          if (step.fmt === 'general') delete next.fmt;
          ch.push([r, c, next]);
        }
      s = withCells(s, ch);
      break;
    }
    case 'value':
      s = withCells(s, [[step.r, step.c, parseInput(step.text, s.cells[key(step.r, step.c)])]]);
      break;
    case 'refresh': {
      let out = wb;
      out.sheets.forEach((sh, i) => {
        for (const p of sh.pivots ?? []) {
          const src = out.sheets.find((x) => x.name === p.source.sheet);
          if (!src) continue;
          const sheets = out.sheets.slice();
          sheets[i] = refreshPivot(sheets[i], src, (sheets[i].pivots ?? []).find((x) => x.id === p.id) ?? p);
          out = { ...out, sheets };
        }
      });
      return out;
    }
  }
  const sheets = wb.sheets.slice();
  sheets[idx] = s;
  return { ...wb, sheets };
}

export const runScript = (wb: Workbook, def: ScriptDef) => def.steps.reduce(applyStep, wb);

const q = (t: string) => JSON.stringify(t);

/** The TypeScript an Office Script recording shows in the Code Editor. */
export function scriptCode(def: ScriptDef): string {
  const lines = ['function main(workbook: ExcelScript.Workbook) {'];
  let current = '';
  for (const st of def.steps) {
    if (st.kind !== 'refresh' && st.sheet !== current) {
      current = st.sheet;
      lines.push(`  let sheet = workbook.getWorksheet(${q(st.sheet)});`);
    }
    switch (st.kind) {
      case 'sort':
        lines.push(`  // Sort by column ${String.fromCharCode(65 + st.col)}, ${st.desc ? 'largest' : 'smallest'} first`);
        lines.push(`  sheet.getRange(${q(rangeAddr(st.range))}).getSort().apply([{ key: ${st.col - st.range.c1}, ascending: ${!st.desc} }], false, ${st.header});`);
        break;
      case 'format':
        lines.push(`  sheet.getRange(${q(rangeAddr(st.range))}).setNumberFormatLocal(${q(fmtCode(st.fmt, st.dec))});`);
        break;
      case 'value':
        lines.push(
          st.text.startsWith('=')
            ? `  sheet.getRange(${q(addr(st.r, st.c))}).setFormula(${q(st.text)});`
            : `  sheet.getRange(${q(addr(st.r, st.c))}).setValue(${q(st.text)});`,
        );
        break;
      case 'refresh':
        lines.push('  workbook.refreshAllPivotTables();');
        break;
    }
  }
  if (!def.steps.length) lines.push('  // Nothing was recorded.');
  lines.push('}');
  return lines.join('\n');
}
