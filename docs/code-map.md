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
| `js/common.js` | 스크롤, 요소별 진입 관찰, 호버 라벨과 효과음 | Lenis, GSAP, `script.js`, `skills.js` | 등장 기준이나 스크롤·소리 설정을 변경할 때 |
| `js/projects.js` | 9개 프로젝트의 본문·분류·제목·링크 | `script.js`, `assets/images/work/` | 작품 설명과 상세 링크를 변경할 때 |
| `js/script.js` | 마퀴, WORK 릴과 필터, 상세 패널의 상태·입력 처리 | `common.js`, `projects.js`, `skills.js` | 마퀴·프로젝트 탐색·상세 동작을 조정할 때 |
| `js/skills.js` | 태그 낙하, 드래그·던지기, 감속·정지 | `common.js`, `layout.css`, `responsive.css` | 태그 입력과 착지 동작을 조정할 때 |
| `assets/vendor/gsap.min.js` | 모션 라이브러리와 공유 프레임 루프 | `common.js`, ScrollTrigger | GSAP 버전을 갱신할 때 |
| `assets/vendor/lenis.min.js` | 부드러운 휠 스크롤 | `common.js`, WORK 릴 | Lenis 버전을 갱신할 때 |
| `assets/vendor/ScrollTrigger.min.js` | 스크롤 위치 기반 진행도 | `common.js`, `script.js` | ScrollTrigger 버전을 갱신할 때 |

## 동작 흐름

- 스크롤한 각 요소가 뷰포트 아래에서 18% 안쪽, 최대 180px 안으로 들어오면 개별 등장 효과를 시작합니다. WORK에서는 스크롤 위치 또는 카테고리 선택으로 현재 프로젝트를 바꿉니다.
- 그래픽 마퀴에 마우스를 올리면 이동을 멈추고 해당 작품만 색을 되찾습니다. 포인터가 마퀴를 벗어나면 이동을 이어갑니다. 터치에서는 작품을 눌러 색을 확인합니다.
- 프로젝트를 열면 현재 작품의 정보로 다이얼로그를 채운 뒤 오른쪽에서 패널이 들어옵니다. 닫기·바깥 클릭·Escape로 복귀할 수 있습니다.
- 사운드를 켜면 Web Audio로 호버·선택·패널·태그 효과음을 냅니다. 낙하한 태그는 포인터나 방향키로 움직일 수 있습니다. 던진 태그는 감속 후 정지합니다.

<!-- code-map-review:start -->
{
  "version": 1,
  "files": {
    "assets/vendor/gsap.min.js": "96c01b81f44a3290e2b4532f55e2c9534b2adc43273a19f3756b2cb41f0fd0b6",
    "assets/vendor/lenis.min.js": "80f53e77f1c13e379fc246d2b5e299188e20bcb2b2fe7ebb13e8e8c7563a6da7",
    "assets/vendor/ScrollTrigger.min.js": "308219390e5e3b84cda0c481e70caa9820883ae10bda44e6e9a149a81aac4b3f",
    "css/common.css": "b76fa55436cc5133e3c1385df6c67a0dad982389ac48f077bff4103c0039e0da",
    "css/fonts.css": "ac2131cff7cbfd4c93e22864422d8c7d62542712bf4ae484c3fa3e4d238fdaa6",
    "css/layout.css": "1e0ea9c16e7e7fd9c97fe21525c2491c99f5eaee45f56b2fe6f9a1667aa323d9",
    "css/reset.css": "7e167b0a30a6abfd6a8397ddfaa9bb1ad9d18981cd4c9ad069f67644a3172697",
    "css/responsive.css": "5fdf83785e9613c24a5d4996ffb6d066c6ceb4e064adde1190ae0269150c565c",
    "css/style.css": "24f483f486c17102c537931b52a72e2c62c2b75e3ab2a1d50b893448e5ef1494",
    "index.html": "4cd8805ec19f1fa9e15a6efa3f0e01f03960c9530dee5d69a288c79bd1857779",
    "js/common.js": "136e9b69a203d750bca7cee74f9ed9afeb84f8e5720443b3cec0f8a512b0cdaf",
    "js/projects.js": "b260e9592ba9412819ec5164602cabb23cd0008c952284d33e69ff7304249f1b",
    "js/script.js": "6b89e73d00eb9a7de490caa95d127637eee7e5931e66b0bd1086a17563e037a9",
    "js/skills.js": "c2321d3d019ce7a4702ab8b16b8257fca075491e7c28ccebced84c5aa67ceb3c"
  }
}
<!-- code-map-review:end -->
