# 코드 맵

`index.html`에서 시작해 CSS 배치와 `js/common.js`, `js/script.js` 순으로 읽으면 됩니다. 정적 HTTP 서버에서 실행하며 프로젝트 데이터는 `js/projects.js`가 제공합니다. 사운드 설정은 현재 페이지에서 적용됩니다.

| 파일 | 역할 | 연결되는 파일·기능 | 수정할 때 |
| --- | --- | --- | --- |
| `index.html` | 메타태그, 메인 섹션, 프로젝트 상세 다이얼로그 | 스타일과 스크립트의 진입점 | 문구, 메뉴, 섹션 구조를 변경할 때 |
| `css/style.css` | 스타일 모듈 진입점 | `fonts.css`, `reset.css`, `common.css`, `layout.css`, `responsive.css` | 스타일 로드 순서를 변경할 때 |
| `css/fonts.css` | 웹폰트와 마침표 전용 Geist Mono 선언 | `assets/fonts/`, `common.css` | 폰트 파일이나 굵기 구성을 변경할 때 |
| `css/reset.css` | 브라우저 기본 스타일 정리 | `style.css` | 공통 여백과 기본 요소 표현을 조정할 때 |
| `css/common.css` | 색·타입·버튼·프레임·등장 모션 공통 스타일 | `index.html`, `js/common.js` | 잘린 모서리, 괄호, 글자 디코딩의 공통 표현을 변경할 때 |
| `css/layout.css` | 데스크톱 그리드, 섹션·릴·패널·태그 배치 | `index.html`, `js/script.js`, `js/skills.js` | 데스크톱 좌표와 개별 섹션 모션을 변경할 때 |
| `css/responsive.css` | 태블릿·모바일 배치와 타이포 보정 | `layout.css` | 작은 화면의 그리드, 패널, 썸네일 비율을 조정할 때 |
| `js/common.js` | 스크롤, 방향에 따른 고정 헤더, 요소별 진입 관찰, 디코딩과 오디오 토글 | Lenis, GSAP, `script.js`, `skills.js`, `assets/audio/` | 스크롤·헤더·등장·소리를 변경할 때 |
| `js/projects.js` | 9개 프로젝트의 본문·분류·제목·링크 | `script.js`, `assets/images/work/` | 작품 설명과 상세 링크를 변경할 때 |
| `js/script.js` | 마퀴, WORK 릴과 필터, 상세 패널의 상태·입력 처리 | `common.js`, `projects.js`, `skills.js` | 마퀴·프로젝트 탐색·상세 동작을 조정할 때 |
| `js/skills.js` | 태그 낙하, 서로 충돌, 드래그·던지기, 잠들기 | Matter.js, `common.js`, `layout.css`, `responsive.css` | 태그 입력과 착지 동작을 조정할 때 |
| `assets/vendor/gsap.min.js` | 모션 라이브러리와 공유 프레임 루프 | `common.js`, ScrollTrigger | GSAP 버전을 갱신할 때 |
| `assets/vendor/lenis.min.js` | 부드러운 휠 스크롤 | `common.js`, WORK 릴 | Lenis 버전을 갱신할 때 |
| `assets/vendor/ScrollTrigger.min.js` | 스크롤 위치 기반 진행도 | `common.js`, `script.js` | ScrollTrigger 버전을 갱신할 때 |
| `assets/vendor/matter.min.js` | 중력·몸체 충돌·드래그 제약·정지 판정 | `skills.js` | Matter.js 버전을 갱신할 때 |

## 동작 흐름

- 헤더는 화면 상단에 고정되고, 아래로 스크롤하면 숨고 위로 스크롤하면 다시 나타납니다. 맨 위에서는 항상 표시됩니다.
- 스크롤한 각 요소가 뷰포트 아래에서 18% 안쪽, 최대 180px 안으로 들어오면 개별 등장 효과를 시작합니다. WORK에서는 스크롤 위치 또는 카테고리 선택으로 현재 프로젝트를 바꿉니다.
- 그래픽 마퀴에 마우스를 올리면 이동을 멈추고 해당 작품만 색을 되찾습니다. 포인터가 마퀴를 벗어나면 이동을 이어갑니다. 터치에서는 작품을 눌러 색을 확인합니다.
- 프로젝트를 열면 현재 작품의 정보로 다이얼로그를 채운 뒤 오른쪽에서 패널이 들어옵니다. 닫기·바깥 클릭·Escape로 복귀할 수 있습니다.
- 사운드를 켜면 배경음 루프와 호버·선택·패널·태그 효과음이 재생됩니다. 끄면 배경음을 일시 정지하고 효과음을 꺼둡니다. 낙하한 태그는 포인터나 방향키로 움직일 수 있으며 충돌과 감속 후 정지합니다.

<!-- code-map-review:start -->
{
  "version": 1,
  "files": {
    "assets/vendor/gsap.min.js": "96c01b81f44a3290e2b4532f55e2c9534b2adc43273a19f3756b2cb41f0fd0b6",
    "assets/vendor/lenis.min.js": "80f53e77f1c13e379fc246d2b5e299188e20bcb2b2fe7ebb13e8e8c7563a6da7",
    "assets/vendor/matter.min.js": "72d30be0f579eb02ce1e0b6f9d359a4f392e6837e5a26ba8be5dbee7f88e24ae",
    "assets/vendor/ScrollTrigger.min.js": "308219390e5e3b84cda0c481e70caa9820883ae10bda44e6e9a149a81aac4b3f",
    "css/common.css": "c5ec65f25211bd72a783b52341d9d67aeb727fd62b6d0ff48ac3f6a93aa6318c",
    "css/fonts.css": "10a195774ec2420335ee9a22855e9c59618b13f3560fdd8b616483c6229d1d30",
    "css/layout.css": "c73a9a3f05e45b25bdce84b2ed5198976c7e2beab62520eba34b20ba57f5befe",
    "css/reset.css": "7d58d64dccf583c53439cd77f70cee17e30d34a01d649c1241750833b9612d8c",
    "css/responsive.css": "8eca66a9718ab4f590348209bb307ba3efa2edc94fc0d54f160effb9561c7766",
    "css/style.css": "24f483f486c17102c537931b52a72e2c62c2b75e3ab2a1d50b893448e5ef1494",
    "index.html": "40d963d7474a88cfff23661c3acff8f19d3a75e06f937e5485ef1e3eb3f97f6e",
    "js/common.js": "758b831236c1dd45ddc632f6b98f1a954ccfce4924a067b5f401664ab28bd312",
    "js/projects.js": "600890147e629dcf1c58e151a90e1efdb86d7b42989652bace3716495d2c0868",
    "js/script.js": "185c7f581701cd589716ecf713d98b4800c8e42ae68121077f4501de503a5154",
    "js/skills.js": "d010043bd2fb8f527b5bdbb8417f9a3b7848b2c8e094882387676c0bc18dc291"
  }
}
<!-- code-map-review:end -->
