import type { ModuleSi } from '../course';
import { PPTI_MSGS } from './ppti-msgs';

const pi6: ModuleSi = {
  title: 'අවසාන ව්‍යාපෘතිය: මාසික සමාලෝචනය, නිසි ලෙස',
  tagline: 'Template එකක්, පැහැදිලි chart එකක්, Zoom menu එකක්, custom show එකක් සහ recording එකක්',
  learn: [
    {
      title: 'ඔබේ ව්‍යාපෘතිය',
      body: [
        'මේ ගිය මාසයේ සමාලෝචනයයි: template එකක් නැත, නොගැළපෙන font එකක්, වැරදි තැන්වල boxes, සහ තවමත් සංඛ්‍යා ලැයිස්තුවක් වන chart එකක්.',
        'පාඩම් පහේම දේවල් භාවිත කර එය නැවත සාදන්න. පියවර කියන්නේ **කුමක්** කළ යුතුද යන්නයි. **කෙසේද** යන්න ඔබේය.',
        'කොටස් පිළිවෙළින් කරන්න. සෑම එකක්ම කලින් එක භාවිත කරයි.',
      ],
    },
    {
      title: 'හොඳ එකක් පෙනෙන්නේ මෙසේයි',
      table: {
        head: ['කොටස', 'ප්‍රතිඵලය'],
        rows: [
          ['Template', 'සමාගමේ වර්ණ සහ fonts, master එකේ logo, ඔබේම layouts තුනක්'],
          ['Design', 'අදහස කියන මාතෘකාවක්, chart එකේ එක් වර්ණයක්, පේළියක cards'],
          ['Interactive', 'Summary Zoom menu එකක්, සහ සංඛ්‍යාවල සිට විස්තරයට Morph'],
          ['ඉදිරිපත් කිරීම', 'කළමනාකාරිත්වයට කෙටි show එකක්'],
          ['Recording', 'ඔබේ camera එක සමඟ slides දෙකක්, video එකක් ලෙස export කර'],
          ['පරීක්ෂා', 'Accessible, පිරිසිදු, label සහිත, මුල සිට අග දක්වා test කළ'],
        ],
      },
    },
  ],
  tasks: {
    template: {
      title: 'Template එක සාදන්න',
      steps: ['වර්ණ: Accent 1 `#1F4E79`, Accent 2 `#ED7D31`. Fonts: **Georgia** සහ **Calibri**.', '**Master** එකේ කොනක සමාගමේ logo එක.', 'ඔබේම layouts තුනක්: `KPI slide` (text boxes හතරක්), `Chart with takeaway` (chart සහ text), සහ ඔබ කැමති තවත් එකක්.'],
      hints: ['සියල්ල Slide Master tab එකේ ඇත.', 'තුන්වන layout එකට අදහස්: Agenda, Picture left, Closing slide.'],
      success: 'සෑම අලුත් slide එකක්ම සමාගමේ design එකෙන් ආරම්භ වේ.',
    },
    design: {
      title: 'එක්වරම තේරෙන සංඛ්‍යා',
      steps: ['**Output by line** slide එක: L02 සහ 9.5% ගැන අදහස කියන මාතෘකාවක් ලියා, ලැයිස්තුව bar chart එකක් කරන්න. අළු bars, L02 එක් වර්ණයකින්, data labels, gridlines, legend හෝ axis නැතිව.', '**The month in three numbers**: cards තුන **8 × 5 cm**, එක් පේළියක, සමාන පරතර සමඟ.'],
      hints: ['සංඛ්‍යා copy කර, chart එක ඇතුළු කිරීමට පෙර ඒවායේ text box එක මකන්න: chart එක එහි තැන ගනී.', 'සංඛ්‍යා paste කිරීමට පෙර sheet එක clear කරන්න.'],
      success: 'ගැටලුව දැකීමට එක් බැල්මක් ප්‍රමාණවත්.',
    },
    interactive: {
      title: 'Menu එකක් සහ Morph එකක්',
      steps: ['**The month in three numbers** duplicate කර, පිටපතේ **6.5 h** card එක විශාල කර, එයට තමන්ගේම මාතෘකාවක් දී **Morph** යොදන්න (තත්පර 0.5 සිට 1.5).', 'අවම වශයෙන් **sections** තුනක් සාදන්න. ඒවාට **Summary Zoom** එකක් ඇතුළු කර menu එකට මාතෘකාවක් දෙන්න.'],
      hints: ['මුලින්ම Morph, ඉන්පසු sections, ඉන්පසු Zoom.'],
      success: 'ප්‍රේක්ෂකයින්ට තේරිය හැක, විස්තරය සංඛ්‍යාවෙන් මතු වේ.',
    },
    show: {
      title: 'කළමනාකාරිත්වයට show එක',
      steps: ['නමේ **Management** ඇති custom show එකක් සාදන්න. එහි සංඛ්‍යා slide එක, L02 chart එක සහ දෙසැම්බර් සැලැස්ම ඇත.', 'එය එක් වරක් ධාවනය කරන්න.'],
      hints: ['Slide Show › Custom Slide Show › New.'],
      success: 'විනාඩි දහයක්, slides තුනක්, එක් තීරණයක්.',
    },
    record: {
      title: 'Slides දෙකක් record කර export කරන්න',
      steps: ['Slide එකක **Cameo** එකක් ඇතුළු කරන්න.', 'Camera on කර අවම වශයෙන් **slides දෙකක්** record කරන්න.', 'ඔබ record කළ timings සහ narrations සමඟ **1080p** video එකක් export කරන්න.'],
      hints: ['File › Export: Create a Video.'],
      success: 'රැස්වීමට නොපැමිණි අයටද පණිවිඩය ලැබේ.',
    },
    final: {
      title: 'අවසාන පරීක්ෂා',
      steps: ['සෑම slide එකකටම වෙනස් මාතෘකාවක් සමඟ **Check Accessibility** සමත් වන්න.', 'නොගැළපෙන fonts නැත, සෑම slide එකක්ම reset කර ඇත, file එකේ comments හෝ පුද්ගලික තොරතුරු නැත.', '**Internal** label එක යොදා, ඉන්පසු මුළු show එකම මුල සිට අග දක්වා ධාවනය කරන්න.'],
      hints: ['Chart එකටද alt text අවශ්‍යයි.', 'Inspector එකේ notes තබා ගන්න: ඔබට තවමත් ඉදිරිපත් කිරීමට ඇත.'],
      success: 'Template එකක්, පැහැදිලි කතාවක් සහ test කළ show එකක්. ඉතා හොඳයි: ඔබ PowerPoint මධ්‍යම පාඨමාලාව අවසන් කළා!',
    },
  },
  msgs: PPTI_MSGS,
};

export default pi6;
