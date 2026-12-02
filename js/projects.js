const designTools = "Figma / Illustrator / Photoshop / HTML / CSS / JavaScript";
const publishingTools = "Figma / HTML / CSS / JavaScript";
const web = path => ['Web', 'https://tnfh23-web.github.io/' + path];

export const projects = [
  {
    id: 'kumu', name: 'Kumu', title: '쿠무', category: 'Branding', type: 'Team Branding',
    contribution: '기여도 : 디자인 40% 퍼블리싱 100%', tech: designTools,
    lines: ['Connecting Runners, Inspiring Every Step.', 'Turning Everyday Runs into Shared Progress.', 'Where Movement Meets Community.'],
    summary: '반려견과 보호자가 함께 머무는\n애견 동반 카페 웹 프로젝트입니다.',
    links: [web('kumu/'), ['Process', 'https://tnfh23-web.github.io/Kumu_Process/']]
  },
  {
    id: 'eatgo', name: 'Eatgo', title: '잇고', category: 'Branding', type: 'Team Branding',
    contribution: '기여도 : 33%', tech: designTools,
    lines: ['Making Daily Food Choices Easier.', 'Turning Spending Into Eating Insights.', 'Where Small Habits Become Progress.'],
    summary: '일상의 소비 데이터를 기반으로\n간편한 식습관 관리를 돕는 앱입니다.',
    links: [['Process', 'https://r00neyj.github.io/Eatgo_Process/']]
  },
  {
    id: 'modoo', name: 'MODOO', title: 'MODOO', category: 'Redesign', type: 'Personal Redesign',
    tech: 'Figma / React', lines: ['Reimagining a Digital Agency Website.', 'Giving Every Service a Clearer Place.', 'Built With Reusable React Components.'],
    summary: '웹에이전시 MODOO를 재해석한\n컴포넌트 기반 React 프로젝트입니다.',
    links: [web('react-modoo/')]
  },
  {
    id: 'starscape', name: 'Starscape', title: '스타스케이프', category: 'Redesign', type: 'Personal Redesign',
    tech: publishingTools, lines: ['A First Look at a Private Escape.', 'Find the Rooms and Spaces at a Glance.', 'A Calm Introduction to the Stay.'],
    summary: '프라이빗한 휴식의 감성을 담아\n정보 구조를 정돈한 리디자인입니다.',
    links: [web('star_251008/')]
  },
  {
    id: 'kuhnil', name: 'Kuhnil', title: '건일제약', category: 'Redesign', type: 'Personal Redesign',
    tech: publishingTools, lines: ['Making Pharmaceutical Information Clear.', 'Giving Core Content a Readable Structure.', 'Design That Supports Trust and Clarity.'],
    summary: '의약 정보와 기업의 전문성을\n명확하게 전달하는 리디자인입니다.',
    links: [web('KUHNIL/')]
  },
  {
    id: 'mof', name: 'MOF', title: '해양수산부', category: 'Clone Coding', type: 'Personal Clone Coding',
    tech: 'HTML / CSS / JavaScript', lines: ['Rebuilding a Government Web Portal.', 'Organizing Updates and Public Services.', 'A Study in Publishing Dense Content.'],
    summary: '해양수산부 공식 웹사이트의 정보 구조와 화면을 구현한\n웹 퍼블리싱 학습 프로젝트입니다.',
    links: [web('mof-clone/')]
  },
  {
    id: 'mcst', name: 'MCST', title: '문화체육관광부', category: 'Clone Coding', type: 'Personal Clone Coding',
    tech: 'HTML / CSS / JavaScript', lines: ['Recreating a Public Culture Portal.', 'Making Programs and News Easy to Find.', 'A Study in Clear Web Navigation.'],
    summary: '문화체육관광부 웹사이트의 콘텐츠 배치와 탐색 방식을 구현한\n웹 퍼블리싱 학습 프로젝트입니다.',
    links: [web('mcst-clone/')]
  },
  {
    id: 'reflow', name: 'Reflow', title: '리플로우', category: 'Vibe', type: 'Personal Vibe Coding',
    tech: 'React / JavaScript / Cloudflare / Supabase', lines: ['A Library for Visual References.', 'Save Sites, Images, Sections and Notes.', 'Keep Each Project’s Research Together.'],
    summary: '웹사이트와 이미지를 저장하고,\n구간과 메모를 프로젝트별로 정리합니다.',
    links: [['Web', 'https://reflow.tnfh23.workers.dev/']]
  },
  {
    id: 'afterimage', name: 'Afterimage', title: '잔상', category: 'Vibe', type: 'Personal Vibe Coding',
    tech: 'React / Three.js', lines: ['Walk Through a Three-Dimensional Show.', 'Explore Ten Rooms and an Upstairs Cinema.', 'Find Your Own Route Through the Work.'],
    summary: '10개의 전시실과 2층 상영관을\n직접 걸으며 감상하는 3D 전시입니다.',
    links: [web('afterimage/'), ['Process', 'https://tnfh23-web.github.io/afterimage/#about']]
  }
];
