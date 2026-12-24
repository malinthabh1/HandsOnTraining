import { WORD_EDITOR_MSGS } from './si/word-msgs';
import { PPT_EDITOR_MSGS } from './si/ppt-msgs';
import { PPTI_EDITOR_MSGS } from './si/ppti-msgs';
import { PCI_EDITOR_MSGS } from './si/pci-msgs';
import { PBI_EDITOR_MSGS } from './si/pbi-msgs';
import { PA_EDITOR_MSGS, PA_MSGS } from './si/pa-msgs';
import { FLOW_EDITOR_MSGS, FLOW_MSGS } from './si/flow-msgs';
import { DIALOG_MSGS } from './si/dialog-msgs';
import { PC_EDITOR_MSGS } from './si/pc-msgs';

/**
 * Sinhala for messages shared by all modules: quiz feedback and the grid's tips in the status bar.
 * Keys are the English sentence, or a template where {0}, {1}… stand for the changing parts.
 */
export const MSG_SI: Record<string, string> = {
  // Quiz
  'Answer question {0} first.': 'මුලින්ම ප්‍රශ්නය {0} ට පිළිතුරු දෙන්න.',
  "Question {0} isn't right yet. Read the explanation and try again.": 'ප්‍රශ්නය {0} තවම නිවැරදි නැහැ. පැහැදිලි කිරීම කියවා නැවත උත්සාහ කරන්න.',

  // Typing and formulas
  "There's a problem with this formula: {0}. Press Esc to cancel.": 'මේ formula එකේ ගැටලුවක් තිබේ: {0}. අවලංගු කිරීමට Esc ඔබන්න.',
  'The table grew to include the new column.': 'අලුත් column එකත් ඇතුළත් වන ලෙස table එක විශාල විය.',
  'The table grew to include the new row.': 'අලුත් row එකත් ඇතුළත් වන ලෙස table එක විශාල විය.',
  'Calculated column: the table filled your formula down the whole column.': 'Calculated column: table එක ඔබේ formula එක මුළු column එකටම පහළට පුරවා ඇත.',

  // Clipboard and fill
  'Copy or cut some cells first (Ctrl + C), then paste.': 'මුලින්ම cells කිහිපයක් copy හෝ cut කරන්න (Ctrl + C), ඉන්පසු paste කරන්න.',
  'Pasted values only: the results, without the formulas.': 'Values පමණක් paste කළා: formulas නැතිව ප්‍රතිඵල පමණයි.',
  'Double-click fills down as far as the column next to it has data. Drag the handle instead.':
    'Double-click කළ විට පුරවන්නේ යාබද column එකේ data ඇති තැන දක්වා පමණයි. ඒ වෙනුවට handle එක ඇදගෙන යන්න.',
  'Flash Fill needs data in the column next to this one.': 'Flash Fill සඳහා මේ column එකට යාබද column එකේ data තිබිය යුතුයි.',
  'Type an example of the result you want in the first row, then press Ctrl + E.':
    'ඔබට අවශ්‍ය ප්‍රතිඵලයේ උදාහරණයක් පළමු row එකේ type කර, ඉන්පසු Ctrl + E ඔබන්න.',
  "Flash Fill couldn't spot a pattern. Type one more example, then press Ctrl + E again.":
    'Flash Fill හට රටාවක් හඳුනාගත නොහැකි විය. තවත් එක් උදාහරණයක් type කර, නැවත Ctrl + E ඔබන්න.',
  'Nothing left to fill in this column.': 'මේ column එකේ පුරවන්න තවත් කිසිවක් නැත.',
  'Flash Fill filled {0} cells. Check them — it guesses from your examples.':
    'Flash Fill මගින් cells {0} ක් පිරවූවා. ඒවා පරීක්ෂා කරන්න — එය ඔබේ උදාහරණ අනුව අනුමාන කරයි.',
  'Copy some cells first (Ctrl + C), then use Paste Special.': 'මුලින්ම cells කිහිපයක් copy කරන්න (Ctrl + C), ඉන්පසු Paste Special භාවිත කරන්න.',
  'Format Painter: click or drag over the cells to paint. Esc cancels.':
    'Format Painter: format එක දැමීමට cells මත click කරන්න හෝ ඇදගෙන යන්න. Esc මගින් අවලංගු වේ.',
  '{0} cells selected. Type a value, then press Ctrl + Enter to fill them all.':
    'Cells {0} ක් select කර ඇත. අගයක් type කර, ඒ සියල්ල පිරවීමට Ctrl + Enter ඔබන්න.',
  '{0} cell selected. Type a value, then press Ctrl + Enter to fill them all.':
    'Cell {0} ක් select කර ඇත. අගයක් type කර, ඒ සියල්ල පිරවීමට Ctrl + Enter ඔබන්න.',

  // Sort and filter
  'Click a cell inside your data first, then sort.': 'මුලින්ම ඔබේ data තුළ cell එකක් click කරන්න, ඉන්පසු sort කරන්න.',
  'Excel expanded the selection to the whole table, so each row stays together.':
    'සෑම row එකක්ම එකට තබා ගැනීමට Excel විසින් selection එක මුළු table එකටම විහිදුවා ඇත.',
  'Click a cell inside your data first, then turn on Filter.': 'මුලින්ම ඔබේ data තුළ cell එකක් click කරන්න, ඉන්පසු Filter සක්‍රිය කරන්න.',
  '{0} of {1} records found': 'Records {1} න් {0} ක් හමු විය',

  // Tables, pivots, charts
  'Created {0}. Click inside it to see the Table Design tab.': '{0} සෑදුවා. Table Design tab එක දැකීමට එය තුළ click කරන්න.',
  'PivotTable created. Tick fields in the PivotTable Fields pane, or drag them into the areas.':
    'PivotTable එක සෑදුවා. PivotTable Fields pane එකේ fields tick කරන්න, නැත්නම් ඒවා areas තුළට ඇදගෙන යන්න.',
  'Select the labels and the numbers (with their headers) first, then insert a chart.':
    'මුලින්ම labels සහ numbers (headers සමඟ) select කරන්න, ඉන්පසු chart එකක් insert කරන්න.',
  'Chart inserted. Give it a title that says the point: double-click the title, or use the Chart Design tab.':
    'Chart එක insert කළා. කාරණය කියන title එකක් දෙන්න: title එක double-click කරන්න, නැත්නම් Chart Design tab එක භාවිත කරන්න.',
  'This cell is already in {0}.': 'මේ cell එක දැනටමත් {0} තුළ ඇත.',
  'Table renamed to {0}.': 'Table එකේ නම {0} ලෙස වෙනස් කළා.',
  'Converted to a normal range. The look stays; the table features are gone.':
    'සාමාන්‍ය range එකක් බවට පත් කළා. පෙනුම එලෙසම තිබේ; table විශේෂාංග ඉවත් විය.',
  'Click a cell inside your data first, then insert a PivotTable.': 'මුලින්ම ඔබේ data තුළ cell එකක් click කරන්න, ඉන්පසු PivotTable එකක් insert කරන්න.',
  'PivotTable refreshed from its source data.': 'PivotTable එක එහි මූලාශ්‍ර data වලින් refresh කළා.',

  // Formatting
  'Merging breaks sorting and selecting. Pick Center Across Selection instead: it looks the same.':
    'Merge කිරීම නිසා sort කිරීම සහ select කිරීම අවුල් වේ. ඒ වෙනුවට Center Across Selection තෝරන්න: පෙනුම එකමයි.',
  'Rules cleared.': 'Rules ඉවත් කළා.',
  'Drop-down added. Click a cell in the range and use its arrow (or Alt + Down).':
    'Drop-down එක එක් කළා. Range එකේ cell එකක් click කර එහි ඊතලය (හෝ Alt + Down) භාවිත කරන්න.',

  // Protection and comments
  'Cells unlocked: people can still type here once the sheet is protected.': 'Cells unlock කළා: sheet එක protect කළ පසුවත් අයට මෙහි type කළ හැක.',
  'Cells locked.': 'Cells lock කළා.',
  'Sheet unprotected.': 'Sheet එකේ protection ඉවත් කළා.',
  'Sheet protected. Only unlocked cells can be changed.': 'Sheet එක protect කළා. වෙනස් කළ හැක්කේ unlock කළ cells පමණයි.',
  'There is no comment on this cell.': 'මේ cell එකේ comment එකක් නැත.',
  'Practice only: in Excel, the person you @mentioned would get an email.': 'පුහුණුව පමණයි: Excel හිදී, ඔබ @mention කළ පුද්ගලයාට email එකක් ලැබේ.',

  // Page layout and view
  'Orientation: Landscape. Check it with Ctrl + P.': 'Orientation: Landscape. Ctrl + P මගින් පරීක්ෂා කරන්න.',
  'Orientation: Portrait. Check it with Ctrl + P.': 'Orientation: Portrait. Ctrl + P මගින් පරීක්ෂා කරන්න.',
  'Print area set to {0}.': 'Print area එක {0} ලෙස සැකසුවා.',
  'Print area cleared.': 'Print area එක ඉවත් කළා.',
  'Row 1 will print at the top of every page. Check with Ctrl + P.': 'සෑම පිටුවකම ඉහළින් row 1 print වේ. Ctrl + P මගින් පරීක්ෂා කරන්න.',
  'Rows 1–{0} will print at the top of every page. Check with Ctrl + P.': 'සෑම පිටුවකම ඉහළින් rows 1–{0} print වේ. Ctrl + P මගින් පරීක්ෂා කරන්න.',
  'Print titles cleared.': 'Print titles ඉවත් කළා.',
  'Click a cell below the rows you want to keep visible, then choose Freeze Panes.':
    'පෙනෙන ලෙස තබා ගැනීමට අවශ්‍ය rows වලට පහළින් ඇති cell එකක් click කර, ඉන්පසු Freeze Panes තෝරන්න.',
  'Froze rows 1–{0}. (This practice freezes rows only, not columns.)': 'Rows 1–{0} freeze කළා. (මේ පුහුණුවේදී freeze වන්නේ rows පමණයි, columns නොවේ.)',
  'Rows 1–{0} stay on screen when you scroll down.': 'පහළට scroll කරන විට rows 1–{0} තිරය මත රැඳී තිබේ.',
  'Panes unfrozen.': 'Panes unfreeze කළා.',

  // Other
  "{0} is here in Excel too. It isn't part of this course's practice ({1}).": '{0} Excel හිත් ඇත. නමුත් එය මේ පාඨමාලාවේ පුහුණුවට අයත් නොවේ ({1}).',
  '"{0}" isn\'t a cell on this sheet. Try something like G1 or D2:E5.': '"{0}" මේ sheet එකේ cell එකක් නොවේ. G1 හෝ D2:E5 වැනි දෙයක් උත්සාහ කරන්න.',
  // Advanced: names, combo charts, scripts
  'A name starts with a letter or underscore and has no spaces, e.g. TargetEff.': 'නමක් අකුරකින් හෝ underscore එකකින් ආරම්භ වන අතර හිස්තැන් නැත, උදා: TargetEff.',
  'Combo chart: that series is now drawn as a line over the columns.': 'Combo chart: එම series එක දැන් columns මතින් රේඛාවක් ලෙස අඳිනු ලැබේ.',
  'No names made: select the labels and the values together (e.g. J2:K4), with the labels in the left column.':
    'නම් කිසිවක් සෑදුණේ නැත: labels සහ values එකට select කරන්න (උදා: J2:K4), labels වම් column එකේ තිබිය යුතුයි.',
  'Recording… Do the routine once (sort, format, type the date), then click Stop in the Automate tab.':
    'Record වෙමින්… Routine එක එක් වරක් කරන්න (sort, format, දිනය type කිරීම), ඉන්පසු Automate tab එකේ Stop click කරන්න.',
  "\"{0}\" isn't a cell on this sheet or a valid name. Try something like G1, D2:E5 or TargetEff.": '"{0}" මේ sheet එකේ cell එකක් හෝ වලංගු නමක් නොවේ. G1, D2:E5 හෝ TargetEff වැනි දෙයක් උත්සාහ කරන්න.',
  "{0} ran: {1} step replayed on today's data.": '{0} run විය: අද data මත පියවර {1} ක් නැවත ධාවනය කළා.',
  "{0} ran: {1} steps replayed on today's data.": '{0} run විය: අද data මත පියවර {1} ක් නැවත ධාවනය කළා.',
  "{0} was saved, but no steps were recorded. Record again and do the routine while it's on.":
    '{0} save විය, නමුත් පියවර කිසිවක් record වුණේ නැත. නැවත record කර, එය ක්‍රියාත්මකව ඇති විට routine එක කරන්න.',
  "{0} is not a range (it is ={1}), so there's nothing to go to.": '{0} range එකක් නොවේ (එය ={1}), එබැවින් යාමට තැනක් නැත.',
  'Created {0} name: {1}. See them in Formulas › Name Manager.': 'නම {0} ක් සෑදුවා: {1}. ඒවා Formulas › Name Manager හි බලන්න.',
  'Created {0} names: {1}. See them in Formulas › Name Manager.': 'නම් {0} ක් සෑදුවා: {1}. ඒවා Formulas › Name Manager හි බලන්න.',
  'Name "{0}" now refers to {1}. Use it in formulas, e.g. ={2}*2.': '"{0}" නම දැන් {1} වෙත යොමු වේ. එය formulas වල භාවිත කරන්න, උදා: ={2}*2.',
  ...WORD_EDITOR_MSGS,
  ...PPT_EDITOR_MSGS,
  ...PPTI_EDITOR_MSGS,
  ...DIALOG_MSGS,
  ...PBI_EDITOR_MSGS,
  ...PA_EDITOR_MSGS,
  ...FLOW_EDITOR_MSGS,
  // Power Fx errors and warnings show in the Studio too (formula bar, App checker).
  ...PA_MSGS,
  ...FLOW_MSGS,
  ...PC_EDITOR_MSGS,
  ...PCI_EDITOR_MSGS,
};
