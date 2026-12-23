import type { ModuleSi } from '../course';
import { PCI_MSGS } from './pci-msgs';

const di3: ModuleSi = {
  title: 'Edge දක්ෂයෙකු ලෙස',
  tagline: 'Profiles, tab groups, split screen, PDF සටහන්, Immersive Reader, Translate සහ capture',
  learn: [
    {
      title: 'Profiles සහ workspaces',
      body: [
        '**Profile** එකකට එහිම favourites, passwords, history සහ sign-ins ඇත. මාරු වීමට ඉහළ-වමේ ඇති profile නම click කරන්න: අනෙක් profile එක එහිම window එකක විවෘත වේ. ආයතනයේ sites සඳහා work profile එක භාවිත කරන්න.',
        '**Workspace** එකක් යනු එක් ව්‍යාපෘතියක් සඳහා save කළ tabs කට්ටලයකි. පසුව එය විවෘත කිරීමට හෝ සගයන් සමඟ share කිරීමට හැක. සමහර ආයතන workspaces off කර ඇත.',
      ],
    },
    {
      title: 'ඔබේ tabs හීලෑ කර ගන්න',
      table: {
        head: ['මෙවලම', 'කරන්නේ කෙසේද', 'හොඳ වන්නේ'],
        rows: [
          ['Vertical tabs', 'ඉහළ-වමේ Tab actions ▾', 'Tabs බොහොමයක් විවෘත විට සම්පූර්ණ නම් කියවීමට'],
          ['Tab groups', 'Tab එකක් right-click › Add tab to new group', 'එක් වැඩකට එක් නමක් සහ වර්ණයක්'],
          ['Tab එකක් pin කිරීම', 'Right-click › Pin tab', 'දවස පුරා විවෘතව තබන sites'],
          ['Tabs search කිරීම', 'Ctrl + Shift + A', 'විවෘත හෝ දැන් වැසූ tab එකක් සෙවීමට'],
          ['Split screen', '◫ button එක', 'එක් tab එකක pages දෙකක් එක ළඟ එක'],
          ['Sleeping tabs', 'ස්වයංක්‍රීයයි', 'Memory ඉතිරි කිරීමට: tab එකක් අවදි කිරීමට එය click කරන්න'],
        ],
      },
    },
    {
      title: 'Edge හි PDFs',
      body: [
        'Edge, PDFs පෙන්වනවා පමණක් නොවේ. පේළියක් **Highlight** කරන්න, **Add comment** කරන්න, අඳින්න, forms පුරවන්න, නැත්නම් **Read aloud** මගින් සවන් දෙන්න.',
        '[[Ctrl + S]] මගින් save කරන්න, නැත්නම් ඔබේ සටහන් නැති වේ. PDF එකක text එකම වෙනස් කිරීමට එය Word හි විවෘත කරන්න, Word එය document එකක් බවට හරවයි.',
      ],
    },
    {
      title: 'කියවීම, translate කිරීම සහ capture කිරීම',
      keys: ['Immersive Reader: දැන්වීම් හෝ menus නැත, text විශාලයි', 'Read aloud', 'Web capture: කොටසක්, නැත්නම් සම්පූර්ණ page එක', 'Page එකේ සෙවීම: Enter ඊළඟ ගැළපීමට යයි'],
      body: ['වෙනත් භාෂාවක page එකක් **Translate** කිරීමට Edge ඉදිරිපත් වේ. Page එකක් ඔබේ phone එකට යැවීමට එය right-click කර **Create QR code for this page** තෝරන්න.'],
      tip: 'මේ keys වලින් සමහරක් මුලින්ම ඔබේම browser එක අල්ලා ගනු ඇත. තිරයේ keyboard එක මෙහි සැමවිටම ක්‍රියා කරයි.',
    },
  ],
  tasks: {
    profile: {
      title: 'පෞද්ගලික pages සඳහා ඔබේ personal profile එක භාවිත කරන්න',
      steps: ['Edge හි ඉහළ-වමේ **SS Work** click කර **Personal** තෝරන්න. දෙවන window එකක් විවෘත වේ.', 'එහි **Weather** විවෘත කරන්න.', 'Personal window එක වසා වැඩට ආපසු යන්න.'],
      hints: ['Weather, new tab page එකේ tiles වලින් එකකි.', 'Personal window එකේ profile button එක තැඹිලි පාටයි.'],
      success: 'Weather site එක ඔබේ work history එකට කිසිසේත් එකතු වුණේ නැත.',
    },
    tabs: {
      title: 'Vertical tabs on කර intranet එක pin කරන්න',
      steps: ['ඉහළ-වමේ **▾** (Tab actions) click කර **Turn on vertical tabs** තෝරන්න.', '**Factory intranet** tab එක right-click කර **Pin tab** තෝරන්න.'],
      hints: ['Vertical tabs ඕනෑම tab එකක right-click menu එකේත් ඇත.', 'Pin කළ tab එකක් ඉහළටම යන අතර එහි × නැත.'],
      success: 'පැත්තේ සම්පූර්ණ නම්, ඉහළින්ම ඔබට සැමවිටම අවශ්‍ය page එක.',
    },
    group: {
      title: 'මාසය අවසානයේ tabs group කරන්න',
      steps: [
        '**November output** tab එක right-click කර, **Add tab to new group** තෝරා, group එක `Month end` ලෙස නම් කරන්න.',
        '**December targets** tab එක right-click කර **Add tab to group: Month end** තෝරන්න.',
      ],
      hints: ['නම type කර Enter ඔබන්න.', 'Tabs හකුළා ගැනීමට group එකේ නම click කරන්න, නැවත පෙන්වීමට යළි click කරන්න.'],
      success: 'සම්පූර්ණ වැඩයටම එක් label එකක්. වෙනත් දෙයක යෙදී සිටින විට එය හකුළා තබන්න.',
    },
    split: {
      title: 'Pages දෙකක් එක ළඟ එක සසඳන්න',
      steps: ['[[Ctrl + Shift + A]] ඔබා, `output` type කර, **November output** page එකට යාමට [[Enter]] ඔබන්න.', 'Toolbar එකේ **Split screen** (◫) click කරන්න.', 'අනෙක් පැත්තට **December targets** තෝරන්න.'],
      hints: ['Ctrl + Shift + A සඳහා තිරයේ keyboard එක භාවිත කරන්න.', '◫ ඇත්තේ address bar එකට දකුණිනි.'],
      success: 'එක් පැත්තක නොවැම්බර්, අනෙක් පැත්තේ දෙසැම්බර්: දැන් සැසඳීම පහසුයි.',
    },
    pdf: {
      title: 'PDF එකක සටහන් තබා save කරන්න',
      steps: [
        '**November line output.pdf** tab එකට යන්න.',
        '**Highlight** click කර, ඉන්පසු **Line 2** ගැන ඇති පේළිය click කරන්න.',
        '**Add comment** click කර, එම පේළියම click කර, `Confirm this figure` type කර [[Enter]] ඔබන්න.',
        '[[Ctrl + S]] මගින් save කරන්න.',
      ],
      hints: ['Highlight එක ඉවත් කිරීමට highlight කළ පේළිය නැවත click කරන්න.', 'ඔබ save කරන තුරු PDF එකට ඉහළින් ඇති තීරුවේ Not saved ලෙස පෙන්වයි.'],
      success: 'Highlight කර, comment කර, file එක තුළම save කළා.',
    },
    reader: {
      title: 'බාධා නැතිව ලිපියක් කියවන්න',
      steps: ['**Line balancing in five steps** tab එකට යන්න.', 'Immersive Reader සඳහා [[F9]] ඔබන්න.', '**Read aloud** ([[Ctrl + Shift + U]]) අරඹා page එක කියවන අයුරු බලන්න.'],
      hints: ['Toolbar එකේ 📖 ද Immersive Reader විවෘත කරයි.', 'මේ පුහුණු පරිගණකය නිහඬයි: කියවමින් පවතින ඡේදය සලකුණු වේ.'],
      success: 'දැන්වීම් නැත, text විශාලයි, එය ඔබට කියවා දෙන කෙනෙකුත් ඇත.',
    },
    translate: {
      title: 'Page එකක් translate කරන්න',
      steps: ['ජර්මානු ඉඳිකටු නිෂ්පාදකයෙකුගේ **Nadelgrößen** tab එකට යන්න.', '**Translate to English** click කරන්න.'],
      hints: ['Page එකේ ඉහළ තීරුව එය කුමන භාෂාවෙන්දැයි කියයි.', 'Show original මගින් ජර්මානු text එක ආපසු ගෙනෙයි.'],
      success: 'දැන් ඔබ දනී: පැය අටක මැසීමකින් පසු අලුත් ඉඳිකටුවක්.',
    },
    share: {
      title: 'Page එකක් capture කර phone එකකට යවන්න',
      steps: ['**Line balancing** page එකේ [[Ctrl + Shift + S]] ඔබා **Capture full page** තෝරන්න.', 'Page එක right-click කර **Create QR code for this page** තෝරන්න.'],
      hints: ['Immersive Reader on වුවත් off වුවත් කමක් නැත: දෙකම ක්‍රියා කරයි.', 'එහි tab එක නොව page එකම right-click කරන්න.'],
      success: 'Paste කිරීමට සම්පූර්ණ page එකේ පින්තූරයක්, phone එකට code එකක්.',
    },
    quiz: {
      title: 'ඉක්මන් පරීක්ෂාව: Edge',
      steps: ['ප්‍රශ්න තුනට පිළිතුරු දෙන්න.'],
      hints: ['Profiles, PDFs සහ tabs සමඟ ඔබ දැන් කළ දේ ගැන සිතන්න.'],
      success: 'දැන් ඔබේ browser එක ඔබ වෙනුවෙන් වැඩ කරයි.',
      quiz: [
        {
          q: 'Edge හි work profile එකක් සහ personal profile එකක් තබා ගන්නේ ඇයි?',
          options: ['Pages වේගයෙන් load වන නිසා', 'Favourites, passwords සහ history වෙන් වෙන්ව පවතින නිසා', 'රැකියාවේදී පෞද්ගලික pages විවෘත කළ නොහැකි නිසා'],
          why: 'එක් එක් profile එකට එහිම favourites, passwords, history සහ sign-ins ඇත, එබැවින් රැකියාව සහ නිවස කිසිදා මිශ්‍ර නොවේ.',
        },
        {
          q: 'ඔබ Edge හි PDF එකක් highlight කර tab එක වැසුවා. Edge අනතුරු ඇඟවූවත් ඔබ save නොකර ඉවත් වුණා. Highlights වලට කුමක් වූවාද?',
          options: ['ඒවා නැති විය', 'Edge ඒවා තනිවම save කළා', 'ඒවා Downloads folder එකේ ඇත'],
          why: 'Highlights සහ comments, PDF එකේ කොටසක් වන්නේ ඔබ save කළ පසු පමණි: Ctrl + S.',
        },
        {
          q: 'ඔබට tabs 30ක් විවෘතව ඇති අතර එයින් එකක් අවශ්‍යයි. ඉක්මන්ම ක්‍රමය කුමක්ද?',
          options: ['එකින් එක click කරමින් බැලීම', 'සියල්ල වසා මුල සිට ඇරඹීම', 'Ctrl + Shift + A ඔබා එහි නමේ කොටසක් type කිරීම'],
          why: 'Search tabs, විවෘත tabs සහ ඔබ මෑතකදී වැසූ tabs හරහා බලයි.',
        },
      ],
    },
  },
  msgs: PCI_MSGS,
};

export default di3;
