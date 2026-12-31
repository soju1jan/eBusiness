# 비에스엔텍 홈페이지 H14 v1.0.0-rc.1

H13 v0.1을 통합 디자인 기준으로 확정한 Astro 정적 사이트입니다. 기본 도메인은 https://www.bsntech.co.kr 입니다.

## Windows PowerShell에서 확인하기

소스 ZIP을 풀고 package.json이 있는 폴더에서 실행합니다. Node.js 24와 npm을 기준으로 합니다.

```powershell
node --version
npm ci
npm run verify
npm run preview -- --host 127.0.0.1
```

출력된 로컬 주소를 브라우저에서 여세요. 로컬 미리보기는 Netlify Forms를 제공하지 않습니다. 실제 개인정보를 입력하지 마세요. 개발 중에는 npm run dev를 사용합니다.

## 구조

- src/layouts/Base.astro는 공통 메뉴, 연락처, 푸터, 메타데이터를 관리합니다.
- src/pages/index.astro는 홈입니다. 네트워크 그림과 업무 버튼을 함께 변경할 때 src/data/projects.js의 areas 순서를 유지하세요.
- src/data/site.js는 회사 정보, 메뉴, 문의 분류, 지급결제 사례 경로를 관리합니다.
- src/data/details.json과 src/components/Detail.astro는 금융 IT, GO AiSE, Open XDR, 동형암호의 설명과 시나리오를 관리합니다.
- src/data/catalog.js와 src/pages/[...service].astro는 금융 업무, AI, 보안 솔루션의 세부 페이지를 생성합니다.
- src/pages/cases와 src/scripts/examples.js는 지급결제 사례 및 가상 데이터 비교를 담당합니다.
- src/data/projects.js의 records는 공개용 대표 실적입니다. slugs와 records의 대응을 유지하세요.
- src/pages/contact.astro, privacy.astro, thanks.astro는 상담 접수와 개인정보 안내를 담당합니다.
- public/_redirects와 public/_headers는 Netlify 경로 이전과 응답 헤더입니다. Pretendard 라이선스는 public에 보존합니다.

## 검증과 배포

npm run verify는 빌드 후 페이지 제목, 본문 제목, 링크 도착지, 앵커, 검색 색인 대상과 상담 분류를 검사합니다. 선택적으로 Python과 Playwright가 설치되어 있으면 다음 브라우저 테스트를 실행할 수 있습니다.

```powershell
python -m pip install playwright
python -m playwright install chromium
python scripts/browser_test.py
```

테스트는 로컬 정적 서버와 모의 POST 응답만 사용합니다. 배포 시 GitHub 저장소의 사이트 루트를 이 프로젝트에 맞추고 기존 Netlify 사이트 연결과 프로덕션 브랜치를 확인합니다. netlify.toml은 Node 24, npm run verify, dist를 사용합니다. 공개 배포 전에 미리보기에서 폼 감지를 활성화하고 테스트 데이터로 접수, 담당자 알림, 접수 내역 삭제를 확인하세요. 호스팅과 문의 처리의 실제 보유·파기 및 국외 이전 조건은 개인정보처리방침과 대조합니다. 기존 파일과 설정을 먼저 보관하고 필요시 직전 배포를 복원합니다.
