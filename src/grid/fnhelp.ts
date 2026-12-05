/** The argument hints Excel shows under a formula while you type it. */
export const FN_HELP: Record<string, string> = {
  SUM: 'SUM(number1, [number2], …)',
  AVERAGE: 'AVERAGE(number1, [number2], …)',
  MIN: 'MIN(number1, [number2], …)',
  MAX: 'MAX(number1, [number2], …)',
  COUNT: 'COUNT(value1, [value2], …) — counts numbers',
  COUNTA: 'COUNTA(value1, [value2], …) — counts non-empty cells',
  COUNTBLANK: 'COUNTBLANK(range)',
  ROUND: 'ROUND(number, num_digits)',
  ABS: 'ABS(number)',
  INT: 'INT(number)',
  IF: 'IF(logical_test, [value_if_true], [value_if_false])',
  IFS: 'IFS(logical_test1, value_if_true1, [logical_test2, value_if_true2], …)',
  IFERROR: 'IFERROR(value, value_if_error)',
  IFNA: 'IFNA(value, value_if_na)',
  AND: 'AND(logical1, [logical2], …)',
  OR: 'OR(logical1, [logical2], …)',
  NOT: 'NOT(logical)',
  XLOOKUP: 'XLOOKUP(lookup_value, lookup_array, return_array, [if_not_found], [match_mode])',
  VLOOKUP: 'VLOOKUP(lookup_value, table_array, col_index_num, [range_lookup]) — use FALSE for exact',
  SUMIF: 'SUMIF(range, criteria, [sum_range])',
  COUNTIF: 'COUNTIF(range, criteria)',
  AVERAGEIF: 'AVERAGEIF(range, criteria, [average_range])',
  SUMIFS: 'SUMIFS(sum_range, criteria_range1, criteria1, [criteria_range2, criteria2], …)',
  COUNTIFS: 'COUNTIFS(criteria_range1, criteria1, [criteria_range2, criteria2], …)',
  AVERAGEIFS: 'AVERAGEIFS(average_range, criteria_range1, criteria1, …)',
  LEN: 'LEN(text)',
  UPPER: 'UPPER(text)',
  LOWER: 'LOWER(text)',
  PROPER: 'PROPER(text)',
  TRIM: 'TRIM(text)',
  LEFT: 'LEFT(text, [num_chars])',
  RIGHT: 'RIGHT(text, [num_chars])',
  MID: 'MID(text, start_num, num_chars)',
  CONCAT: 'CONCAT(text1, [text2], …)',
  SUBSTITUTE: 'SUBSTITUTE(text, old_text, new_text)',
  VALUE: 'VALUE(text)',
  TEXT: 'TEXT(value, format_text) — e.g. "mmm-yyyy", "0.0%"',
  DATE: 'DATE(year, month, day)',
  TODAY: 'TODAY()',
  YEAR: 'YEAR(serial_number)',
  MONTH: 'MONTH(serial_number)',
  DAY: 'DAY(serial_number)',
  WEEKDAY: 'WEEKDAY(serial_number)',
  EOMONTH: 'EOMONTH(start_date, months)',
  NETWORKDAYS: 'NETWORKDAYS(start_date, end_date, [holidays])',
  'NETWORKDAYS.INTL': 'NETWORKDAYS.INTL(start_date, end_date, [weekend], [holidays]) — weekend 7 = Fri–Sat',
  SUBTOTAL: 'SUBTOTAL(function_num, ref1, …) — 109 = SUM of visible rows',
  ISBLANK: 'ISBLANK(value)',
  ISNUMBER: 'ISNUMBER(value)',
  ISTEXT: 'ISTEXT(value)',
};

/** Function groups for the Formulas tab, like Excel's Function Library. */
export const FN_GROUPS: Record<string, string[]> = {
  Logical: ['IF', 'IFS', 'IFERROR', 'AND', 'OR', 'NOT'],
  Text: ['TRIM', 'PROPER', 'UPPER', 'LOWER', 'LEFT', 'RIGHT', 'MID', 'LEN', 'CONCAT', 'TEXT', 'SUBSTITUTE', 'VALUE'],
  'Date & Time': ['TODAY', 'DATE', 'YEAR', 'MONTH', 'DAY', 'WEEKDAY', 'EOMONTH', 'NETWORKDAYS', 'NETWORKDAYS.INTL'],
  'Lookup & Reference': ['XLOOKUP', 'VLOOKUP'],
  'Math & Trig': ['SUM', 'SUMIF', 'SUMIFS', 'ROUND', 'ABS', 'INT', 'SUBTOTAL'],
  'More Functions': ['AVERAGE', 'AVERAGEIF', 'AVERAGEIFS', 'COUNT', 'COUNTA', 'COUNTBLANK', 'COUNTIF', 'COUNTIFS', 'MAX', 'MIN'],
};

/** Name of the function whose brackets the caret is inside, e.g. "=IF(B2>=C2," → IF */
export function fnAtCaret(text: string, caret: number): string | null {
  let depth = 0;
  let inStr = false;
  for (let i = caret - 1; i >= 0; i--) {
    const ch = text[i];
    if (ch === '"') inStr = !inStr;
    if (inStr) continue;
    if (ch === ')') depth++;
    else if (ch === '(') {
      if (depth === 0) {
        const m = /([A-Za-z][A-Za-z0-9.]*)\s*$/.exec(text.slice(0, i));
        return m ? m[1].toUpperCase() : null;
      }
      depth--;
    }
  }
  return null;
}
