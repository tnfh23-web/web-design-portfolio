const designTools = "Figma / Illustrator / Photoshop / HTML / CSS / JavaScript";
const publishingTools = "Figma / HTML / CSS / JavaScript";
const web = path => ['Web', 'https://tnfh23-web.github.io/' + path];

export const projects = [
  {
    id: 'kumu', name: 'Kumu', title: '쿠무', category: 'Branding', type: 'Team Branding',
    contribution: '기여도 : 디자인 40% 퍼블리싱 100%', tech: designTools,
    lines: ['A Café for Dogs and Their People.', 'A Place to Enjoy a Treat Together.', 'Bringing a Dog-Friendly Brand to the Web.'],
    summary: [
      '반려견과 보호자를 위한 카페 쿠무의 브랜드 웹사이트입니다.',
      '시즌 배너 제작에 참여하고 반응형 퍼블리싱을 맡았습니다.',
    ],
    links: [web('kumu/'), ['Process', 'https://tnfh23-web.github.io/Kumu_Process/']]
  },
  {
    id: 'eatgo', name: 'Eatgo', title: '잇고', category: 'Branding', type: 'Team Branding',
    contribution: '기여도 : 33%', tech: designTools,
    lines: ['Making Daily Food Choices Easier.', 'Turning Spending Into Eating Insights.', 'Where Small Habits Become Progress.'],
    summary: [
      '카드 결제 내역으로 평소 식습관을 돌아보는 앱입니다.',
      '식비 소비 내역을 쉽게 찾을 수 있도록 화면을 설계했습니다.',
    ],
    links: [['Process', 'https://r00neyj.github.io/Eatgo_Process/']]
  },
  {
    id: 'modoo', name: 'MODOO', title: 'MODOO', category: 'Redesign', type: 'Personal Redesign',
    tech: 'Figma / React', lines: ['Reimagining a Digital Agency Website.', 'Giving Every Service a Clearer Place.', 'Built With Reusable React Components.'],
    summary: [
      '웹에이전시 MODOO의 서비스가 잘 보이도록 재구성했습니다.',
      '반복되는 화면 구성을 재사용할 수 있는 React 컴포넌트로 나눴습니다.',
    ],
    links: [web('react-modoo/')]
  },
  {
    id: 'starscape', name: 'Starscape', title: '스타스케이프', category: 'Redesign', type: 'Personal Redesign',
    tech: publishingTools, lines: ['A First Look at a Private Escape.', 'Find the Rooms and Spaces at a Glance.', 'A Calm Introduction to the Stay.'],
    summary: [
      '풀빌라의 풍경과 객실 정보를 담은 웹사이트 리디자인입니다.',
      '시즌 콘텐츠 추가에 대비해 그리드와 색상 기준을 정리했습니다.',
    ],
    links: [web('star_251008/')]
  },
  {
    id: 'kuhnil', name: 'Kuhnil', title: '건일제약', category: 'Redesign', type: 'Personal Redesign',
    tech: publishingTools, lines: ['Making Pharmaceutical Information Clear.', 'Giving Core Content a Readable Structure.', 'Design That Supports Trust and Clarity.'],
    summary: [
      '건일제약의 기업 소개와 제품 정보를 정리한 리디자인입니다.',
      '제목의 크기와 여백을 조절해 정보의 중요도를 드러냈습니다.',
    ],
    links: [web('KUHNIL/')]
  },
  {
    id: 'mof', name: 'MOF', title: '해양수산부', category: 'Clone Coding', type: 'Personal Clone Coding',
    tech: 'HTML / CSS / JavaScript', lines: ['Rebuilding a Government Web Portal.', 'Organizing Updates and Public Services.', 'A Study in Publishing Dense Content.'],
    summary: [
      '해양수산부의 주요 메뉴와 정책 소식 화면을 재현했습니다.',
      '정책 배너와 사진 뉴스가 나란히 보이도록 배치했습니다.',
    ],
    links: [web('mof-clone/')]
  },
  {
    id: 'mcst', name: 'MCST', title: '문화체육관광부', category: 'Clone Coding', type: 'Personal Clone Coding',
    tech: 'HTML / CSS / JavaScript', lines: ['Recreating a Public Culture Portal.', 'Making Programs and News Easy to Find.', 'A Study in Clear Web Navigation.'],
    summary: [
      '문화체육관광부의 메인 화면과 분야별 탐색 구조를 재현했습니다.',
      '홍보 배너에서 알림·소식으로 이어지는 화면을 구현했습니다.',
    ],
    links: [web('mcst-clone/')]
  },
  {
    id: 'reflow', name: 'Reflow', title: '리플로우', category: 'Vibe', type: 'Personal Vibe Coding',
    tech: 'React / JavaScript / Cloudflare / Supabase', lines: ['A Library for Visual References.', 'Save Sites, Images, Sections and Notes.', 'Keep Each Project’s Research Together.'],
    summary: [
      '웹사이트와 이미지를 메모와 함께 저장하는 레퍼런스 도구입니다.',
      '자료를 프로젝트별로 모으고 태그와 검색으로 다시 찾을 수 있습니다.',
    ],
    links: [['Web', 'https://reflow.tnfh23.workers.dev/']]
  },
  {
    id: 'afterimage', name: 'Afterimage', title: '잔상', category: 'Vibe', type: 'Personal Vibe Coding',
    tech: 'React / Three.js', lines: ['Walk Through a Three-Dimensional Show.', 'Explore Ten Rooms and an Upstairs Cinema.', 'Find Your Own Route Through the Work.'],
    summary: [
      '10개의 전시실과 2층 상영관을 둘러볼 수 있는 3D 전시입니다.',
      '직접 걸으며 작품을 발견하고 감상 순서를 정할 수 있습니다.',
    ],
    links: [web('afterimage/'), ['Process', 'https://tnfh23-web.github.io/afterimage/#about']]
  }
];

export const posters = {
  cookie: {
    title: 'My Favorite Things',
    type: 'Product Poster',
    alt: '크림색 배경에 딸기 쿠키 세 개와 붉은 레터링을 배치한 포스터',
    summary: [
      '쿠무 베이커리의 딸기 쿠키를 주제로 만든 제품 포스터입니다.',
      '중앙의 쿠키를 온전히 보여주고 좌우에는 쿠키의 일부를 반복해, 시선이 가운데에 모이면서도 좌우로 이어지게 했습니다.',
      '크림색 배경에 쿠키와 같은 계열의 붉은 글자를 쓰고, 제품명은 손글씨 느낌의 레터링으로 배치했습니다.',
    ],
  },
  bread: {
    title: 'Salt Butter Bread',
    type: 'Product Poster',
    alt: '윤곽선으로 반복한 제품명 위에 소금빵 한 개가 놓인 포스터',
    summary: [
      '소금빵의 둥근 형태와 노릇한 표면이 먼저 보이도록 화면 중앙에 제품을 크게 배치했습니다.',
      '뒤에는 제품명을 윤곽선 글자로 반복하고 가운데 줄을 빵으로 일부 가렸습니다.',
      '채워진 제품 이미지와 속이 빈 글자를 겹쳐 화면에 깊이를 주었습니다.',
    ],
  },
  exposure: {
    title: 'Double Color Exposure',
    type: 'Photo Composite',
    alt: '인물 사진과 도시 풍경이 붉은색과 청록색으로 겹쳐진 포스터',
    summary: [
      '인물과 도시 풍경을 겹쳐 이중 노출로 표현한 이미지 합성 작업입니다.',
      '도시의 수직선이 인물의 얼굴과 몸 위로 이어지도록 이미지를 배치했습니다.',
      '붉은색과 청록색이 만나는 부분에서 두 이미지의 경계가 드러나게 했습니다.',
      '아래쪽 제목은 얇은 글자와 넓은 자간을 사용해 겹쳐진 이미지와 밀도 차이를 주었습니다.',
    ],
  },
  broken: {
    title: 'Broken Text',
    type: 'Typography Poster',
    alt: '검은 배경에 파편처럼 갈라진 흰색 Broken Text 레터링 포스터',
    summary: [
      '부서진다는 뜻을 글자의 형태로 보여준 타이포그래피 포스터입니다.',
      '굵은 흰색 글자를 대각선으로 가르고 조각마다 위치를 조금씩 어긋나게 배치했습니다.',
      '갈라진 자리 주변에 입자와 파편을 더해 충격이 퍼지는 방향을 표현했습니다.',
      '배경을 검게 처리해 흰 글자와 그 표면의 질감이 또렷하게 드러나게 했습니다.',
    ],
  },
  sneaker: {
    title: '스니커즈 합성',
    type: 'Photo Composite',
    alt: '보라색 배경 앞에 검은 운동화와 분홍색 액체가 떠 있는 합성 포스터',
    summary: [
      '스니커즈가 바닥에서 떠오르는 순간을 표현한 제품 합성 포스터입니다.',
      '신발을 대각선으로 기울이고 바닥에 그림자를 배치해 둘 사이의 거리가 느껴지도록 했습니다.',
      '끈이 뻗는 방향에 분홍색 액체가 튀는 형태를 배치해 움직임을 이어갔습니다.',
      '밝은 보라색 배경을 써서 어두운 신발의 실루엣이 선명하게 보이도록 했습니다.',
    ],
  },
  goldfish: {
    title: '금붕어와 컵',
    type: 'Photo Composite',
    alt: '사막의 컵 속 정원과 구름 사이로 떠오른 금붕어를 합성한 포스터',
    summary: [
      '사막 한가운데 놓인 컵을 작은 풍경으로 바꾼 이미지 합성 작업입니다.',
      '컵 안에는 나무와 집을 배치하고, 밖에서 사다리를 오르는 인물을 더해 실제 공간처럼 보이게 했습니다.',
      '구름을 컵의 앞뒤로 겹치고 하늘에는 태양과 금붕어를 배치했습니다.',
      '크기와 위치가 낯설게 바뀐 사물들이 한 장면 안에서 이어지도록 구성을 잡았습니다.',
    ],
  },
};
