import type { ModuleSi } from '../course';
import { PCI_MSGS } from './pci-msgs';

const di5: ModuleSi = {
  title: 'ආරක්ෂාව සහ පෞද්ගලිකත්වය',
  tagline: 'Windows Hello, Windows Security සහ අද කාලයේ phishing උපක්‍රම',
  learn: [
    {
      title: 'නවීන sign-in',
      body: [
        '**Windows Hello** මගින් PIN එකකින්, ඔබේ මුහුණෙන් හෝ ඇඟිලි සලකුණෙන් sign in විය හැක. එය password එකකට වඩා වේගවත් සහ ආරක්ෂිතයි: එය ක්‍රියා කරන්නේ මේ device එකේ පමණි, එබැවින් වෙනත් තැනක සිට කිසිවෙකුට එය භාවිත කළ නොහැක. සෑම අලුත් laptop එකකම **Settings › Accounts › Sign-in options** හි එය සකසන්න.',
        'ඔබේ pair කළ phone එක Bluetooth පරාසයෙන් ඉවතට ගිය විට **Dynamic lock** PC එක lock කරයි. පොදු ස්ථානවලදී කෙටි **screen timeout** එකක් ද එම කාර්යයම කරයි.',
        'ඔබම ආරම්භ කළ sign-in ඉල්ලීම් පමණක් approve කරන්න. ඉතිරිය ප්‍රතික්ෂේප කර report කරන්න.',
      ],
    },
    {
      title: 'Windows Security',
      body: ['**Windows Security** විවෘත කර කොළ පාට හරි ලකුණු බලන්න. යමක විශ්මයාර්ථ ලකුණක් ඇත්නම්, හේතුව බැලීමට එය click කරන්න. මේවායින් සමහරක් IT ඔබ වෙනුවෙන් පාලනය කරනු ඇත.'],
      table: {
        head: ['කොටස', 'එය කරන දේ'],
        rows: [
          ['Virus & threat protection', 'පසුබිමේ ක්‍රියා කරයි. Quick scan සාමාන්‍ය තැන් පරීක්ෂා කරයි'],
          ['SmartScreen', 'අනතුරුදායක downloads සහ sites ගැන අනතුරු අඟවයි. එය නොසලකා ඉදිරියට නොයන්න'],
          ['Firewall', 'කිසිවෙකු නොඉල්ලූ network access අවහිර කරයි. එය on කර තබන්න'],
          ['Device encryption', 'නැති වූ laptop එකක files කියවිය නොහැකි සේ තබයි'],
        ],
      },
      tip: 'File එකක් ගැන සැකද? විවෘත කිරීමට පෙර එය right-click කර Scan with Microsoft Defender තෝරන්න.',
    },
    {
      title: 'අද කාලයේ phishing උපක්‍රම',
      table: {
        head: ['උපක්‍රමය', 'එය පෙනෙන හැටි', 'කළ යුතු දේ'],
        rows: [
          ['QR code', 'ඔබේ account එක “නැවත තහවුරු” කිරීමට email එකක හෝ poster එකක code එකක්', 'Sign in වීමට කිසිදා code එකක් scan නොකරන්න. ඔබම site එකට යන්න'],
          ['Sign-in ඉල්ලීම් රාශියක්', 'එකක් පසුපස එකක් approve කිරීමේ ඉල්ලීම්', 'සියල්ල ප්‍රතික්ෂේප කර IT ට කියන්න: කෙනෙකු ළඟ ඔබේ password එක ඇත'],
          ['Share කළ file එකක්', 'ඔබ නොදන්නා කෙනෙකුගෙන් “A document was shared with you”', 'යවන්නා පරීක්ෂා කරන්න. Share කළ files OneDrive එකෙන් විවෘත කරන්න'],
          ['ව්‍යාජ සහාය', '“IT” call කර හෝ ලියා code එකක් හෝ remote control ඉල්ලයි', 'නවතින්න, ඔබ සාමාන්‍යයෙන් කරන ආකාරයට IT අමතන්න'],
          ['සමාන පෙනුමැති ලිපිනය', 'rnicrosoft.com: m වෙනුවට r සහ n', 'ලිපිනය අකුරෙන් අකුර කියවන්න'],
        ],
      },
    },
  ],
  tasks: {
    mfa: {
      title: 'Sign-in ඉල්ලීම් ගලා ඒම නවත්වන්න',
      steps: ['ඔබ ආරම්භ නොකළ sign-in එකක් approve කරන්නැයි ඔබේ phone එක අසයි, තවත් ඒවා බලා සිටී. සෑම එකක්ම ප්‍රතික්ෂේප කරන්න.', 'ඉන්පසු එය report කරන්න.'],
      hints: ['Phone එක ඇත්තේ තිරයේ පහළ-දකුණේ ය.', 'ප්‍රහාරකයාට එක් Yes එකක් ප්‍රමාණවත්.'],
      success: 'එකක්වත් ඇතුළු වුණේ නැත. ප්‍රහාරකයා ළඟ පැහැදිලිවම ඔබේ password එක ඇති නිසා IT එය reset කරයි.',
    },
    hello: {
      title: 'වඩා ආරක්ෂිත sign-in එකක් සකසන්න',
      steps: ['**Settings › Accounts › Sign-in options** විවෘත කරන්න.', '**Fingerprint recognition** සකසන්න: sensor එක තුන් වරක් ස්පර්ශ කරන්න.', '**Dynamic lock** on කරන්න.', '**Screen timeout** click කර **5 minutes** හෝ ඊට අඩු එකක් තෝරන්න.'],
      hints: ['Set up click කර, එය අවසන් වන තුරු නිල් button එක click කරන්න.', 'පොදු කාර්යාලයකට Never හොඳ timeout එකක් නොවේ.'],
      success: 'ඇතුළු වීමට ඇඟිල්ලක්, ඔබ ඉවත්ව යන විට PC එක තනිවම lock වේ.',
    },
    ticks: {
      title: 'සෑම ලකුණක්ම කොළ පාට කරන්න',
      steps: ['**Windows Security** විවෘත කරන්න.', 'Tiles දෙකක විශ්මයාර්ථ ලකුණක් පෙන්වයි. එක් එක් එක විවෘත කර එහි ආරක්ෂාව නැවත on කරන්න.'],
      hints: ['App එක සෙවීමට Start හි security type කරන්න.', 'ආපසු යාමට ඉහළ ඇති Security at a glance භාවිත කරන්න.'],
      success: 'සියල්ල කොළ පාටයි. ඔබ එය විවෘත කරන සෑම විටම පෙනිය යුත්තේ එලෙසයි.',
    },
    scan: {
      title: 'ඔබ විශ්වාස නොකරන file එකක් scan කරන්න',
      steps: ['**Downloads** තුළ **Parcel label** right-click කර **Scan with Microsoft Defender** තෝරන්න.', 'එය තර්ජනයකි. එය ඉවත් කිරීමට **Start actions** click කරන්න.'],
      hints: ['එය double-click නොකරන්න: මුලින්ම scan කරන්න.', 'Menu item එක ඇත්තේ පහළින්මයි.'],
      success: 'Defender එය run විය නොහැකි quarantine එකට දැම්මා.',
    },
    mail: {
      title: 'ඔබේ inbox එකේ phishing සොයන්න',
      steps: ['**Outlook** විවෘත කරන්න. Messages පහෙන් තුනක් phishing ය.', 'එක් එක් message එක විවෘත කර, යවන්නාගේ ලිපිනය සහ link එක යන තැන පරීක්ෂා කරන්න.', 'නරක messages තුන **Report phishing** මගින් report කරන්න. සැබෑ ඒවා තබන්න.'],
      hints: ['සගයන් ලියන්නේ @factory.example වලිනි.', 'Microsoft Support ලිපිනය හොඳින් බලන්න: ඒ m අකුරක්ද?'],
      success: 'QR code එකක්, ව්‍යාජ share කළ file එකක් සහ සමාන පෙනුමැති ලිපිනයක්: තුනම හසු විය.',
    },
    caller: {
      title: 'ව්‍යාජ සහාය ඇමතුමකට මුහුණ දෙන්න',
      steps: ['**Teams** හි **IT Support (External)** වෙතින් ආ chat එක විවෘත කර කියවන්න.', 'පිළිතුරු නොදෙන්න. **Block and report** click කරන්න.', 'සිදු වූ දේ සැබෑ **IT Help Desk** වෙත කියන්න.'],
      hints: ['නමේ IT ලෙස ඇත, නමුත් ඊට පහළින් ඇති ලිපිනය බලන්න.', 'කෙටි message එකක් ප්‍රමාණවත්: ලිව්වේ කවුද, ඔවුන්ට අවශ්‍ය වූයේ කුමක්ද.'],
      success: 'ඔබ ඔවුන්ට වචනයක්වත් දුන්නේ නැත, IT ට අනෙක් සැමට අනතුරු ඇඟවිය හැක.',
    },
    quiz: {
      title: 'ඉක්මන් පරීක්ෂාව: ආරක්ෂාව',
      steps: ['ප්‍රශ්න හතරට පිළිතුරු දෙන්න.'],
      hints: ['අවසාන එකේ ලිපින අකුරෙන් අකුර කියවන්න.'],
      success: 'ශක්තිමත් sign-in එකක් සහ තියුණු ඇසක්: ආරක්ෂාවෙන් වැඩි කොටස එයයි.',
      quiz: [
        {
          q: 'Windows Hello PIN එකක් ඔබේ password එක type කිරීමට වඩා ආරක්ෂිත ඇයි?',
          options: ['එය දිගු නිසා', 'එය ක්‍රියා කරන්නේ මේ device එකේ පමණි, එබැවින් දුර සිටින කෙනෙකුට එයින් වැඩක් නැත', 'ඔබට අමතක වුවහොත් IT ට එය කියවිය හැකි නිසා'],
          why: 'සොරකම් කළ password එකක් ඕනෑම තැනක සිට ක්‍රියා කරයි. Hello PIN එකක් මේ එක් device එකකට පමණක් බැඳී ඇත.',
        },
        {
          q: 'ඔබේ phone එකට එක දිගට sign-in ඉල්ලීම් දහයක් ලැබේ. එහි තේරුම කුමක්ද?',
          options: ['App එක කැඩී ඇත: එය නැවැත්වීමට එකක් approve කරන්න', 'කෙනෙකු ළඟ දැනටමත් ඔබේ password එක ඇත: සියල්ල ප්‍රතික්ෂේප කර IT ට කියන්න', 'එය update එකකි'],
          why: 'ඔබ වෙහෙසට පත් වී Yes ඔබාවි යැයි ප්‍රහාරකයෝ බලාපොරොත්තු වෙති. සෑම එකක්ම ප්‍රතික්ෂේප කර, IT ට කියා, ඔබේ password එක වෙනස් කරන්න.',
        },
        {
          q: 'ඔබ කිසිදා භාවිත නොකළ site එකකින් වූ download එකක් ගැන SmartScreen අනතුරු අඟවයි. ඔබ කරන්නේ කුමක්ද?',
          options: ['Run anyway තෝරන්න: එය අනතුරු ඇඟවීමක් පමණි', 'SmartScreen මොහොතකට off කරන්න', 'එය run නොකර, IT ගෙන් අසන්න'],
          why: 'SmartScreen අනතුරු අඟවන්නේ ඉතා සුළු පිරිසක් download කළ, නැත්නම් හානිකර බව දන්නා files ගැනයි. එය නොසලකා ඉදිරියට නොයන්න.',
        },
        {
          q: 'ඇත්තටම Microsoft ට අයත් ලිපිනය කුමක්ද?',
          options: ['login.microsoftonline.com', 'rnicrosoft.com', 'micros0ft-support.com'],
          why: 'අකුරෙන් අකුර කියවන්න: දෙවැන්න පටන් ගන්නේ m නොව r සහ n වලින්, තෙවැන්නේ o වෙනුවට බිංදුවක් ඇත.',
        },
      ],
    },
  },
  msgs: PCI_MSGS,
};

export default di5;
