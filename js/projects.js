const designTools = "Figma / Illustrator / Photoshop / HTML / CSS / JavaScript";
const publishingTools = "Figma / HTML / CSS / JavaScript";
const web = path => ['Web', 'https://tnfh23-web.github.io/' + path];

export const projects = [
  {
    id: 'kumu', name: 'Kumu', title: '쿠무', category: 'Branding', type: 'Team Branding',
    contribution: '기여도 : 디자인 40% 퍼블리싱 100%', tech: designTools,
    lines: ['A Café for Dogs and Their People.', 'A Place to Enjoy a Treat Together.', 'Bringing a Dog-Friendly Brand to the Web.'],
    summary: [
      '반려견과 보호자가 함께 머무는 카페 쿠무의 브랜드 웹사이트를 팀으로 제작했습니다. 첫 화면에는 시즌 메뉴를 크게 보여주고, 상단 메뉴에서 브랜드 소개와 메뉴, 매장 소식으로 바로 이동할 수 있도록 구성했습니다.',
      '시즌 배너와 상품 이미지 제작에 참여했고, 메인과 서브페이지의 반응형 퍼블리싱을 맡았습니다. 화면 크기에 따라 이미지와 텍스트 배치를 조정해 모바일에서도 메뉴와 안내를 편하게 읽을 수 있도록 했습니다.',
    ],
    links: [web('kumu/'), ['Process', 'https://tnfh23-web.github.io/Kumu_Process/']]
  },
  {
    id: 'eatgo', name: 'Eatgo', title: '잇고', category: 'Branding', type: 'Team Branding',
    contribution: '기여도 : 33%', tech: designTools,
    lines: ['Making Daily Food Choices Easier.', 'Turning Spending Into Eating Insights.', 'Where Small Habits Become Progress.'],
    summary: [
      '카드 소비 내역을 바탕으로 평소 식습관을 돌아볼 수 있도록 만든 앱입니다. 끼니를 일일이 기록하기 번거롭다는 점에 주목해, 이미 쌓이고 있는 결제 내역을 식생활을 돌아보는 출발점으로 삼았습니다.',
      '소비 내역에서 식생활과 관련된 정보를 쉽게 확인하는 흐름을 설계했습니다. 오렌지색과 캐릭터를 화면 전반에 사용해 매일 부담 없이 열어볼 수 있는 서비스의 분위기를 잡았습니다.',
    ],
    links: [['Process', 'https://r00neyj.github.io/Eatgo_Process/']]
  },
  {
    id: 'modoo', name: 'MODOO', title: 'MODOO', category: 'Redesign', type: 'Personal Redesign',
    tech: 'Figma / React', lines: ['Reimagining a Digital Agency Website.', 'Giving Every Service a Clearer Place.', 'Built With Reusable React Components.'],
    summary: [
      '웹에이전시 MODOO의 서비스를 처음 방문한 사람도 빠르게 파악할 수 있도록 홈페이지를 재구성했습니다. 첫 화면에 기획·개발·마케팅을 아우르는 소개 문구를 배치하고, 상단 메뉴에서 회사 소개와 작업 사례로 이어지도록 했습니다.',
      'React로 구현하면서 반복되는 레이아웃을 컴포넌트로 나눴습니다. 같은 구성을 여러 곳에서 재사용해도 제목과 본문의 간격, 정보의 순서가 일관되게 유지되도록 했습니다.',
    ],
    links: [web('react-modoo/')]
  },
  {
    id: 'starscape', name: 'Starscape', title: '스타스케이프', category: 'Redesign', type: 'Personal Redesign',
    tech: publishingTools, lines: ['A First Look at a Private Escape.', 'Find the Rooms and Spaces at a Glance.', 'A Calm Introduction to the Stay.'],
    summary: [
      '바다와 건축이 함께 보이는 사진을 첫 화면에 배치해 스타스케이프 풀빌라의 분위기를 먼저 전달했습니다. 그다음에는 객실과 공간 정보를 살펴볼 수 있도록, 사진을 감상하는 흐름과 숙소 정보를 찾는 흐름을 이어서 구성했습니다.',
      '시즌 프로모션이나 이벤트가 추가될 때도 화면의 일관성이 유지되도록 그리드와 색상, 간격의 기준을 정리했습니다. 반복해서 쓰는 값은 CSS 변수로 관리해 새 콘텐츠에도 같은 기준을 적용할 수 있게 했습니다.',
    ],
    links: [web('star_251008/')]
  },
  {
    id: 'kuhnil', name: 'Kuhnil', title: '건일제약', category: 'Redesign', type: 'Personal Redesign',
    tech: publishingTools, lines: ['Making Pharmaceutical Information Clear.', 'Giving Core Content a Readable Structure.', 'Design That Supports Trust and Clarity.'],
    summary: [
      '건일제약의 기업 소개와 제품 정보를 쉽게 찾아볼 수 있도록 홈페이지의 정보 위계를 정리했습니다. 첫 화면에는 생산 설비 사진과 핵심 메시지를 배치해 회사가 어떤 일을 하는지 보여주고, 상단 메뉴에서 필요한 정보로 이동할 수 있게 했습니다.',
      '섹션마다 제목과 설명의 크기, 콘텐츠 사이의 간격을 정리해 화면을 내려가면서도 주요 정보를 빠르게 구분할 수 있도록 했습니다. 등장 효과는 콘텐츠의 읽는 순서를 따라가도록 조절했습니다.',
    ],
    links: [web('KUHNIL/')]
  },
  {
    id: 'mof', name: 'MOF', title: '해양수산부', category: 'Clone Coding', type: 'Personal Clone Coding',
    tech: 'HTML / CSS / JavaScript', lines: ['Rebuilding a Government Web Portal.', 'Organizing Updates and Public Services.', 'A Study in Publishing Dense Content.'],
    summary: [
      '해양수산부 웹사이트의 메인 화면을 재현하며 콘텐츠가 많은 공공기관 사이트의 배치를 연습했습니다. 정책 성과 배너와 사진 뉴스를 나란히 놓고, 상단에는 정보공개·민원참여 등 주요 메뉴를 배치했습니다.',
      '크기와 형식이 다른 콘텐츠가 한 화면에 모여 있어 각 영역의 너비와 정렬을 맞추는 데 집중했습니다. 배너와 사진 뉴스에는 전환 버튼을 구현해 같은 자리에서 다른 소식을 확인할 수 있도록 했습니다.',
    ],
    links: [web('mof-clone/')]
  },
  {
    id: 'mcst', name: 'MCST', title: '문화체육관광부', category: 'Clone Coding', type: 'Personal Clone Coding',
    tech: 'HTML / CSS / JavaScript', lines: ['Recreating a Public Culture Portal.', 'Making Programs and News Easy to Find.', 'A Study in Clear Web Navigation.'],
    summary: [
      '문화체육관광부 웹사이트를 재현하며 정책 소식과 문화 콘텐츠를 한 화면에서 찾아가는 구조를 살펴봤습니다. 상단에는 분야별 메뉴를 정리하고, 첫 화면에는 주요 홍보 배너와 상세 링크를 배치했습니다.',
      '배너 이미지와 제목, 버튼의 위치를 맞추고 아래의 알림·소식 영역으로 이어지는 흐름을 구현했습니다. 성격이 다른 콘텐츠가 모여 있어도 각 항목의 역할이 눈에 들어오도록 구획과 여백을 살폈습니다.',
    ],
    links: [web('mcst-clone/')]
  },
  {
    id: 'reflow', name: 'Reflow', title: '리플로우', category: 'Vibe', type: 'Personal Vibe Coding',
    tech: 'React / JavaScript / Cloudflare / Supabase', lines: ['A Library for Visual References.', 'Save Sites, Images, Sections and Notes.', 'Keep Each Project’s Research Together.'],
    summary: [
      '디자인 레퍼런스를 저장해두고도 시간이 지나면 어떤 부분이 좋았는지 기억하기 어려웠습니다. 리플로우는 웹사이트와 이미지를 모으고, 참고하고 싶은 화면 구간에 메모를 남겨 저장할 때의 맥락까지 보관하는 서비스입니다.',
      '프로젝트별로 자료를 묶고 태그와 검색으로 다시 찾을 수 있게 했습니다. 라이브러리에는 최근 저장한 자료와 전체 목록을 나눠 배치해, 작업 중에 방금 모은 레퍼런스로 돌아가기 쉽게 구성했습니다.',
    ],
    links: [['Web', 'https://reflow.tnfh23.workers.dev/']]
  },
  {
    id: 'afterimage', name: 'Afterimage', title: '잔상', category: 'Vibe', type: 'Personal Vibe Coding',
    tech: 'React / Three.js', lines: ['Walk Through a Three-Dimensional Show.', 'Explore Ten Rooms and an Upstairs Cinema.', 'Find Your Own Route Through the Work.'],
    summary: [
      '작품을 보러 전시실 사이를 걷는 경험을 웹에서 구현한 3D 전시입니다. 10개의 전시실과 2층 상영관을 연결해 관람자가 마음에 드는 공간부터 찾아가고, 보고 싶은 작품 앞에서 멈출 수 있도록 했습니다.',
      '벽에 걸린 이미지와 공간 안의 오브제를 배치해 어느 위치에서 바라보느냐에 따라 장면이 달라지도록 구성했습니다. 이동하면서 다음 작품을 발견하고, 궁금한 작품은 가까이 다가가 살펴볼 수 있습니다.',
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
      '쿠무 베이커리의 딸기 쿠키를 주제로 만든 제품 포스터입니다. 중앙의 쿠키를 온전히 보여주고 좌우에는 쿠키의 일부를 반복해, 시선이 가운데에 모이면서도 좌우로 이어지게 했습니다.',
      '크림색 배경에 쿠키와 같은 계열의 붉은 글자를 쓰고, 제품명은 손글씨 느낌의 레터링으로 배치했습니다.',
    ],
  },
  bread: {
    title: 'Salt Butter Bread',
    type: 'Product Poster',
    alt: '윤곽선으로 반복한 제품명 위에 소금빵 한 개가 놓인 포스터',
    summary: [
      '소금빵의 둥근 형태와 노릇한 표면이 먼저 보이도록 화면 중앙에 제품을 크게 배치했습니다.',
      '뒤에는 제품명을 윤곽선 글자로 반복하고 가운데 줄을 빵으로 일부 가렸습니다. 채워진 제품 이미지와 속이 빈 글자를 겹쳐 화면에 깊이를 주었습니다.',
    ],
  },
  exposure: {
    title: 'Double Color Exposure',
    type: 'Photo Composite',
    alt: '인물 사진과 도시 풍경이 붉은색과 청록색으로 겹쳐진 포스터',
    summary: [
      '인물과 도시 풍경을 겹쳐 이중 노출로 표현한 이미지 합성 작업입니다. 도시의 수직선이 인물의 얼굴과 몸 위로 이어지도록 이미지를 배치했습니다.',
      '붉은색과 청록색이 만나는 부분에서 두 이미지의 경계가 드러나게 했습니다. 아래쪽 제목은 얇은 글자와 넓은 자간을 사용해 겹쳐진 이미지와 밀도 차이를 주었습니다.',
    ],
  },
  broken: {
    title: 'Broken Text',
    type: 'Typography Poster',
    alt: '검은 배경에 파편처럼 갈라진 흰색 Broken Text 레터링 포스터',
    summary: [
      '부서진다는 뜻을 글자의 형태로 보여준 타이포그래피 포스터입니다. 굵은 흰색 글자를 대각선으로 가르고 조각마다 위치를 조금씩 어긋나게 배치했습니다.',
      '갈라진 자리 주변에 입자와 파편을 더해 충격이 퍼지는 방향을 표현했습니다. 배경을 검게 처리해 흰 글자와 그 표면의 질감이 또렷하게 드러나게 했습니다.',
    ],
  },
  sneaker: {
    title: '스니커즈 합성',
    type: 'Photo Composite',
    alt: '보라색 배경 앞에 검은 운동화와 분홍색 액체가 떠 있는 합성 포스터',
    summary: [
      '스니커즈가 바닥에서 떠오르는 순간을 표현한 제품 합성 포스터입니다. 신발을 대각선으로 기울이고 바닥에 그림자를 배치해 둘 사이의 거리가 느껴지도록 했습니다.',
      '끈이 뻗는 방향에 분홍색 액체가 튀는 형태를 배치해 움직임을 이어갔습니다. 밝은 보라색 배경을 써서 어두운 신발의 실루엣이 선명하게 보이도록 했습니다.',
    ],
  },
  goldfish: {
    title: '금붕어와 컵',
    type: 'Photo Composite',
    alt: '사막의 컵 속 정원과 구름 사이로 떠오른 금붕어를 합성한 포스터',
    summary: [
      '사막 한가운데 놓인 컵을 작은 풍경으로 바꾼 이미지 합성 작업입니다. 컵 안에는 나무와 집을 배치하고, 밖에서 사다리를 오르는 인물을 더해 실제 공간처럼 보이게 했습니다.',
      '구름을 컵의 앞뒤로 겹치고 하늘에는 태양과 금붕어를 배치했습니다. 크기와 위치가 낯설게 바뀐 사물들이 한 장면 안에서 이어지도록 구성을 잡았습니다.',
    ],
  },
};
