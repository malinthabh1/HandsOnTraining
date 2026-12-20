import type { ModuleSi } from '../course';
import { PC_MSGS } from './pc-msgs';

const d4: ModuleSi = {
  title: 'Web එක browse කිරීම',
  tagline: 'Addresses සහ search, tabs, favourites, downloads, PDFs, InPrivate සහ පෞද්ගලිකත්වය',
  learn: [
    {
      title: 'Addresses සහ search',
      body: [
        'කෙලින්ම එහි යාමට Edge හි address bar එකේ web **address** එකක් (`intranet.factory.example` වැනි) type කර Enter ඔබන්න. වෙනත් ඕනෑම දෙයක් type කළොත් Edge එය **search** කරයි.',
        'Search results වල **Ad** ලෙස සලකුණු කළ results සඳහා මුදල් ගෙවා ඇත. Downloads සඳහා නිල site එකට (නිෂ්පාදකයාගේ, නැත්නම් ඔබේ intranet එකට) මුල් තැන දෙන්න.',
        'Padlock එකෙන් කියන්නේ සම්බන්ධතාවය පෞද්ගලික බවයි. Site එක අවංක බව එයින් ඔප්පු නොවේ: සෑම විටම address එක කියවන්න.',
      ],
      tip: 'මුළු address එකම select කිරීමට address bar එක click කරන්න (නැත්නම් Ctrl + L ඔබන්න), ඉන්පසු ඒ මතින් type කරන්න.',
    },
    {
      title: 'Tabs',
      body: [
        'සෑම **tab** එකක්ම page එකකි. **+** හෝ [[Ctrl + T]] අලුත් tab එකක් විවෘත කරයි; × හෝ [[Ctrl + W]] එකක් වසයි.',
        'වැරදීමකින් එකක් වැසුවාද? [[Ctrl + Shift + T]] එය ආපසු ගෙනෙයි. [[Ctrl + Tab]] ඊළඟ tab එකට යයි.',
      ],
      tip: 'Chrome සහ ඔබ මෙය කියවන browser එක මේ keys සමහරක් තමන් සඳහාම තබා ගනී. තිරයේ keyboard එක භාවිත කරන්න: Ctrl, ඉන්පසු T.',
    },
    {
      title: 'Favourites, downloads සහ PDFs',
      body: [
        'Address bar එකේ ☆ (නැත්නම් [[Ctrl + D]]) මගින් **favourite** එකක් save කරයි. [[Ctrl + Shift + B]] මගින් address bar එකට යටින් **favourites bar** එක පෙන්වන්න.',
        'Downloads යන්නේ **Downloads** folder එකටයි. ↓ (නැත්නම් [[Ctrl + J]]) ඒවා ලැයිස්තුගත කරයි: **Open file**, නැත්නම් File Explorer හි එය සොයා ගැනීමට **Show in folder**.',
        '[[Ctrl + P]] මගින් page එකක් print කරයි, නැත්නම් PDF එකක් ලෙස save කරයි: printer ලෙස **Save as PDF** තෝරන්න.',
      ],
    },
    {
      title: 'InPrivate සහ පෞද්ගලිකත්වය',
      body: [
        '**InPrivate** ([[Ctrl + Shift + N]]) ඔබ එය වසා දැමූ විට history සහ cookies අමතක කරයි. බෙදා ගන්නා පරිගණකයක හොඳයි; එය ඔබව ඔබේ ආයතනයෙන් සඟවන්නේ නැත.',
        '**Clear browsing data** ([[Ctrl + Shift + Delete]]) මගින් history, cookies සහ cache කළ files ඉවත් කරයි.',
        '**Cookies** මගින් sites වලට ඔබව මතක තබා ගැනීමට ඉඩ දෙයි. Cookie banners වල **Necessary only** අවමයෙන් බෙදා ගනී.',
      ],
      keys: ['අලුත් tab එකක්, tab එක වසන්න', 'වසා දැමූ tab එකක් නැවත විවෘත කිරීම', 'Favourite එකක් එක් කිරීම', 'Downloads', 'Print කිරීම, නැත්නම් PDF ලෙස save කිරීම', 'Page එකේ සෙවීම', 'InPrivate window එකක්'],
    },
  ],
  tasks: {
    address: {
      title: 'Address එකෙන් intranet එකට යන්න',
      steps: ['**Microsoft Edge** විවෘත කරන්න.', 'Address bar එක click කර, `intranet.factory.example` type කර [[Enter]] ඔබන්න.'],
      hints: ['Edge ඇත්තේ taskbar එකේ ය.', 'https:// type කිරීමට අවශ්‍ය නැත: Edge එය එක් කරයි.'],
      success: 'Address එකක් අතරමැද search එකක් නැතිව ඔබව කෙලින්ම site එකට ගෙනයයි.',
    },
    search: {
      title: 'Search කර, නිල result එක තෝරන්න',
      steps: ['Address bar එකේ `sewing machine manual` type කර [[Enter]] ඔබන්න.', '**Ad** ලෙස සලකුණු කළ එක නොව, නිෂ්පාදකයාගේම result එක, **StitchMaster support** විවෘත කරන්න.'],
      hints: ['සෑම result title එකකටම යටින් ඇති address එක කියවන්න.', 'Ad එක සියල්ල නොමිලේ පොරොන්දු වන අතර downloader එකක් install කරන්න කියයි.'],
      success: 'Manuals සහ downloads සඳහා ආරක්ෂිත තැන නිල site එකයි.',
    },
    tabs: {
      title: 'Tab එකක් විවෘත කර, වසා, ආපසු ගන්න',
      steps: ['අලුත් tab එකක් විවෘත කරන්න: **+**, නැත්නම් තිරයේ keyboard එකේ Ctrl ඉන්පසු T.', 'එය වසන්න: tab එකේ ×, නැත්නම් [[Ctrl + W]].', '[[Ctrl + Shift + T]] මගින් එය නැවත විවෘත කරන්න.'],
      hints: ['තිරයේ keyboard එකේ Ctrl, Shift, ඉන්පසු T click කරන්න.', 'නැත්නම් tab එකක් right-click කර › Reopen closed tab.'],
      success: 'Ctrl + Shift + T වැරදීමකින් වැසූ tab එකක් බේරා ගනී.',
    },
    fav: {
      title: 'Intranet එක favourite එකක් ලෙස save කරන්න',
      steps: ['Intranet එකට යන්න (`intranet.factory.example`).', 'Address bar එකේ ☆ click කර (නැත්නම් [[Ctrl + D]]), **Favourites bar** තෝරා **Done** click කරන්න.', 'Favourites bar එක පෙන්වන්න: [[Ctrl + Shift + B]], නැත්නම් ⭐ › Show favourites bar.'],
      hints: ['☆ ඇත්තේ address bar එකේ දකුණු කෙළවරේ ය.', 'Favourites bar එක address bar එකට යටින් පෙනේ.'],
      success: 'ඔබ දිනපතා භාවිත කරන pages වෙත එක් click එකකින්.',
    },
    download: {
      title: 'PDF එකක් download කර එය සොයා ගන්න',
      steps: ['Intranet එකේ **Documents and manuals** විවෘත කරන්න.', 'එය download කිරීමට **Safety procedures.pdf** click කරන්න.', 'Downloads list එකේ **Show in folder** click කරන්න.'],
      hints: ['Downloads list එක තනිවම විවෘත වේ; ↓ (Ctrl + J) එය නැවත විවෘත කරයි.', 'Show in folder මගින් file එක select කර File Explorer විවෘත කරයි.'],
      success: 'Downloads, Downloads folder එකට වැටේ. Show in folder ඔබව කෙලින්ම ඒවා වෙත ගෙනයයි.',
    },
    pdf: {
      title: 'Page එකක් PDF එකක් ලෙස save කරන්න',
      steps: ['Intranet හි **Safety rules** page එක විවෘත කරන්න.', '[[Ctrl + P]] ඔබන්න (නැත්නම් ⋯ › Print).', '**Save as PDF** තෝරා, **Save** click කර, **Documents** තබාගෙන, **Save** click කරන්න.'],
      hints: ['Save as PDF ඇත්තේ Printer list එකේ ය.', 'එය save කිරීමට පෙර ඔබ folder එක සහ නම තෝරයි.'],
      success: 'PDF එකක් page එක අද තිබෙන ආකාරයටම offline කියවීමට හෝ යැවීමට තබා ගනී.',
    },
    inprivate: {
      title: 'InPrivate window එකක් විවෘත කරන්න',
      steps: ['[[Ctrl + Shift + N]] ඔබන්න (නැත්නම් ⋯ › New InPrivate window).', 'InPrivate window එක බලා අවසන් වූ විට එය වසන්න.'],
      hints: ['තිරයේ keyboard එකේ: Ctrl, Shift, ඉන්පසු N.', 'InPrivate windows අඳුරු පාටයි.'],
      success: 'ඔබ එය වසා දැමූ විට, ඔබ මේ පරිගණකයේ කළ දේ InPrivate අමතක කරයි.',
    },
    clear: {
      title: 'ඔබේ history සහ cookies clear කරන්න',
      steps: ['[[Ctrl + Shift + Delete]] ඔබන්න (නැත්නම් ⋯ › Clear browsing data).', '**Browsing history** සහ **Cookies** tick කර **Clear now** click කරන්න.'],
      hints: ['තිරයේ keyboard එකේ: Ctrl, Shift, ඉන්පසු Delete.', 'ඉහළින් කාල පරාසය තෝරන්න.'],
      success: 'Clear විය. බෙදා ගන්නා පරිගණකයකින් ඉවත් වීමට පෙර මෙය කරන්න.',
    },
    cookies: {
      title: 'Cookie banner එකකට පිළිතුරු දෙන්න',
      steps: ['`weather` search කර **Colombo weather today** විවෘත කරන්න.', 'Cookie banner එකේ **Necessary only** තෝරන්න.'],
      hints: ['Banner එක ඇත්තේ page එකේ පහළින් ය.', 'Necessary only ඔබ ගැන අවමයෙන් බෙදා ගනී.'],
      success: 'Necessary only: site එක ක්‍රියා කරන අතර, ඔබ ගැන අඩුවෙන් බෙදා ගනී.',
    },
    safe: {
      title: 'ඉක්මන් පරීක්ෂාව: ආරක්ෂිත browsing',
      steps: ['ප්‍රශ්න තුනට පිළිතුරු දෙන්න.'],
      hints: ['Web addresses, domain එකේ අගේ සිට පසුපසට කියවන්න.'],
      success: 'Addresses කියවන්න, downloads සඳහා ads මඟහරින්න, InPrivate කරන දේ සහ නොකරන දේ දැන ගන්න.',
      quiz: [
        {
          q: 'Search results වල කුඩා “Ad” label එකක තේරුම කුමක්ද?',
          options: ['Microsoft එම site එක නිර්දේශ කරයි', 'එය ඉහළට දැමීමට යමෙක් මුදල් ගෙවා ඇත', 'එය නිල site එකයි'],
          why: 'Ads සඳහා මුදල් ගෙවා ඇත. ඒවා බොහෝ විට හොඳයි, නමුත් ව්‍යාජ download sites ද ads මිලදී ගනී: පහළින් ඇති results වල නිල site එකට මුල් තැන දෙන්න.',
        },
        {
          q: 'සැබවින්ම Microsoft ට අයත් address එක කුමක්ද?',
          options: ['microsoft-login.account-verify.co', 'login.microsoftonline.com', 'microsoft.com.secure-login.net'],
          why: 'පළමු තනි / එකට පෙර ඇති domain එක කියවන්න. microsoftonline.com, Microsoft ගේ ය; අනෙක්වායේ ඇත්තේ එම වචනය පමණි.',
        },
        {
          q: 'InPrivate කරන්නේ කුමක්ද?',
          options: ['ඔබ කරන දේ IT සහ websites වලින් සඟවයි', 'ඔබ එය වසා දැමූ පසු මේ පරිගණකයේ history, cookies හෝ form data තබා නොගනී', 'Viruses අවහිර කරයි'],
          why: 'InPrivate අමතක කරන්නේ මේ පරිගණකයේ පමණි. ඔබේ ආයතනයට සහ ඔබ යන sites වලට ඔබ කරන දේ තවමත් දැකිය හැක.',
        },
      ],
    },
  },
  msgs: PC_MSGS,
};

export default d4;
