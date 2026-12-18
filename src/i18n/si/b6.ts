import type { ModuleSi } from '../course';
import { PBI_MSGS } from './pbi-msgs';

const b6: ModuleSi = {
  title: 'Publish කර බෙදා ගැනීම',
  tagline: 'Workspaces, refresh, බෙදා ගැනීම සහ ආරක්ෂාව',
  learn: [
    {
      title: 'Workspace එකකට publish කරන්න',
      body: [
        '1. .pbix එක ඔබේ laptop එකේ නොව SharePoint හෝ OneDrive හි save කරන්න. 2. My workspace නොව **team workspace** එකකට **Home › Publish**. 3. එය service එකේ (app.powerbi.com) විවෘත කර සෑම page එකක්ම සහ slicer එකක්ම පරීක්ෂා කරන්න. 4. එය **app** එකක් ලෙස සකසන්න.',
        'Publish කිරීමෙන් report එක සහ එහි **semantic model** එක (data සහ measures) workspace එකට යවයි.',
      ],
      table: {
        head: ['Workspace role', 'කළ හැකි දේ'],
        rows: [
          ['Admin', 'Access ඇතුළුව සියල්ල'],
          ['Member', 'Publish, edit, share'],
          ['Contributor', 'Content publish කිරීම සහ edit කිරීම'],
          ['Viewer', 'බැලීම සහ interact කිරීම පමණි'],
        ],
      },
    },
    {
      title: 'Data නැවුම්ව තබන්න',
      body: [
        '**Semantic model › Settings › Refresh**: Pro සමඟ දිනකට 8 ක් දක්වා.',
        'SharePoint, OneDrive සහ Azure SQL gateway එකක් නැතිව refresh වේ. Local SQL servers සහ network drives සඳහා **on-premises data gateway** එකක් අවශ්‍යයි.',
        'Data source **credentials** එක් වරක් සකසන්න. **Failure notifications** on කරන්න: අසාර්ථක refresh එකක් අන් අය දකින්න පෙර නිවැරදි කරන්න. අවසන් refresh වේලාව report එකේ පෙන්වන්න.',
      ],
    },
    {
      title: 'නිවැරදි ආකාරයට බෙදා ගන්න',
      table: {
        head: ['ආකාරය', 'කවදාද'],
        rows: [
          ['App', 'Viewers බොහොමයක්: එක link එකක්, navigation menu එකක්, එක් වරකින් updates'],
          ['Share a report', 'සගයන් කිහිප දෙනෙක්'],
          ['Teams tab', 'කණ්ඩායම දැනටමත් වැඩ කරන channel එකේ'],
          ['Subscription', 'සෑම උදෑසනකම page එකක snapshot එකක් email කරන්න'],
          ['Export', 'රැස්වීම් සඳහා PDF හෝ PowerPoint; visual එකක් පිටුපස data සඳහා Excel'],
        ],
      },
      tip: 'සමාගම් data සඳහා කිසිදා “Publish to web” එපා: එය report එක sign-in නැතිව internet එකේ සැමට විවෘත කරයි.',
    },
    {
      title: 'ආරක්ෂාවේ මූලික කරුණු',
      body: [
        '**Row-level security**: එකම report එක, වෙනස් rows. **Modeling › Manage roles**: Line මත `[Plant] = "Dulayl"` වැනි DAX filter එකක් සහිත role එකක් එක් කරන්න. **View as** මගින් එය පරීක්ෂා කර, ඉන්පසු service එකේ role එකට පුද්ගලයන් එක් කරන්න.',
        'Workspace Admins සහ Members හට RLS බලපාන්නේ නැත: viewers හට Viewer role එක හෝ app access දෙන්න.',
        'නිවැරදි sensitivity label එක යොදන්න. පුද්ගලයන්ට අවශ්‍ය අවම access එක දෙන්න. සෑම මාස කිහිපයකට වරක් access ඇත්තේ කාටදැයි පරීක්ෂා කරන්න.',
      ],
    },
  ],
  tasks: {
    save: {
      title: '.pbix එක SharePoint එකට save කරන්න',
      steps: ['**File › Save as**, **SharePoint – Production team site** තෝරා, **Save**.'],
      hints: ['මේ PC එකේ නම් වෙන කිසිවෙකුට එය සොයාගත නොහැකි අතර, එකම backup එක ඔබයි.'],
      success: 'කණ්ඩායමට සොයාගත හැකි තැනක save කළා.',
    },
    publish: {
      title: 'Team workspace එකට publish කරන්න',
      steps: ['**Home › Publish** click කරන්න.', '**Production Reports** තෝරා **Select** click කරන්න.', '**Open ‘Production Overview.pbix’ in Power BI** click කරන්න.'],
      hints: ['My workspace ඔබට පමණයි: බෙදා ගන්නා content team workspace එකක තිබිය යුතුයි.', 'වෙනත් workspace එකක එය ප්‍රතිස්ථාපනය කිරීමට නැවත publish කරන්න.'],
      success: 'Report එක සහ එහි semantic model එක service එකේ ඇත.',
    },
    check: {
      title: 'Publish කළ report එක පරීක්ෂා කරන්න',
      steps: ['Service එකේ workspace එකෙන් **Production Overview** report එක විවෘත කරන්න.', 'Slicer එකේ line එකක් සහ bar එකක් click කරන්න: එය Desktop හි මෙන්ම ක්‍රියා කරයි.'],
      hints: ['Desktop වෙත ආපසු ගිය විට, ඉහළ දකුණේ ඇති Power BI service ↗ button එක මගින් service එක නැවත විවෘත කරයි.'],
      success: 'Viewer කෙනෙකු මෙන්, publish කළ report එක හරහා සැමවිටම එක් වරක් click කරන්න.',
    },
    access: {
      title: 'Supervisors හට නිවැරදි role එක දෙන්න',
      steps: ['Workspace එකේ **Manage access** click කරන්න.', 'Line supervisors **Member** වේ: ඔවුන් **Viewer** ලෙස වෙනස් කර, ඉන්පසු **Done**.'],
      hints: ['Members හට content edit කිරීමට, share කිරීමට සහ මැකීමට හැක. Supervisors හට අවශ්‍ය බැලීම පමණි.'],
      success: 'අවම access: viewers බලයි, builders හදයි.',
    },
    refresh: {
      title: 'Refresh එක schedule කරන්න',
      steps: [
        'Workspace එකේ semantic model එකේ **… › Settings** විවෘත කරන්න.',
        '**Data source credentials** යටතේ **Edit credentials** click කර sign in වන්න.',
        '**Scheduled refresh** on කර, වේලාවන් දෙකක් එක් කරන්න (උදාහරණයක් ලෙස 06:00 සහ 14:00), **Send refresh failure notifications** tick කර, ඉන්පසු **Apply**.',
      ],
      hints: ['Semantic model එක workspace list එකේ දෙවන row එකයි.', 'SharePoint යනු cloud source එකකි: gateway එකක් අවශ්‍ය නැත.'],
      success: 'දිනකට දෙවරක් නැවුම් data, සහ refresh එකක් අසාර්ථක වුවහොත් email එකක්.',
    },
    rls: {
      title: 'Dulayl කම්හල සඳහා row-level security',
      steps: [
        'Desktop වෙත ආපසු ගොස් (ඉහළ වමේ **← Power BI Desktop**), **Modeling › Manage roles** click කරන්න.',
        '**+ New** click කර, role එක `Dulayl` ලෙස නම් කර, **Line** table එක තෝරා `[Plant] = "Dulayl"` type කර, ඉන්පසු **Save**.',
        '**Modeling › View as** click කර **Dulayl** තෝරා **OK**: ඉතිරි වන්නේ L01, L02 සහ L03 පමණි.',
      ],
      hints: ['Line මත ඇති filter එක relationship එක හරහා Output වෙත ගලා යයි.', 'Stop viewing මගින් සම්පූර්ණ data වෙත නැවත යයි.'],
      success: 'එක report එකක්, සහ සෑම කම්හලක්ම දකින්නේ එහිම rows පමණි.',
    },
    app: {
      title: 'එය app එකක් ලෙස බෙදා ගන්න',
      steps: ['Service එක නැවත විවෘත කරන්න (**Power BI service ↗**, ඉහළ දකුණේ).', 'Workspace එකේ **Create app** click කර, audience එක ලෙස **Line supervisors** තෝරා **Publish app**.', 'Publish to web භාවිත නොකරන්න.'],
      hints: ['ඔබ Publish to web උත්සාහ කළා නම්, semantic model එකේ Settings හි embed code එක මකන්න.'],
      success: 'සෑම supervisor කෙනෙකුටම එක link එකක්, සහ updates එකවරම සැමට ළඟා වේ.',
    },
    quiz: {
      title: 'ඉක්මන් පරීක්ෂාව: බෙදා ගැනීම, refresh සහ ආරක්ෂාව',
      steps: ['ප්‍රශ්න තුනට පිළිතුරු දෙන්න.'],
      hints: ['කාටද කුමක් දැකිය හැක්කේ දැයි සිතන්න.'],
      success: 'Team workspace එකකට publish කර, refresh schedule කර, app එකක් ලෙස බෙදා ගත්තා.',
      quiz: [
        {
          q: 'Supervisors හතළිස් දෙනෙකුට report එක අවශ්‍යයි. එය බෙදා ගැනීමට හොඳම ක්‍රමය කුමක්ද?',
          options: ['ඔවුන් එක් එක් අය සමඟ report එක share කිරීම', 'App එකක් publish කිරීම', 'ඔවුන්ට .pbix එක email කිරීම'],
          why: 'App එකක් බොහෝ viewers හට එක link එකක් සහ navigation menu එකක් ලබා දෙන අතර, updates එකවරම සැමට ළඟා වේ.',
        },
        {
          q: 'Data ඇත්තේ කම්හලේම server කාමරයේ ඇති SQL server එකකය. Scheduled refresh සඳහා අවශ්‍ය කුමක්ද?',
          options: ['කිසිවක් නැත', 'On-premises data gateway එකක්', 'Premium licence එකක්'],
          why: 'Local servers සහ network drives සඳහා IT විසින් සකසන gateway එකක් අවශ්‍යයි. SharePoint, OneDrive සහ cloud databases සඳහා අවශ්‍ය නැත.',
        },
        {
          q: 'Workspace Member කෙනෙක් row-level security සහිත report එකක් විවෘත කරයි. ඔවුන් දකින්නේ කුමක්ද?',
          options: ['ඔවුන්ගේ rows පමණි', 'සියල්ල: Admins සහ Members හට RLS බලපාන්නේ නැත', 'කිසිවක් නැත'],
          why: 'RLS අදාළ වන්නේ viewers හටයි. ඔවුන්ගේ rows පමණක් දැකිය යුතු අයට Viewer role එක හෝ app access දෙන්න.',
        },
      ],
    },
  },
  msgs: PBI_MSGS,
};

export default b6;
