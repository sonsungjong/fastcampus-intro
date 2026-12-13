[![CI](https://github.com/tmdgusya/fastcampus-intro/actions/workflows/ci.yml/badge.svg)](https://github.com/tmdgusya/fastcampus-intro/actions/workflows/ci.yml)

This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit this file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## 검사와 테스트

패키지 매니저는 `package.json`의 `packageManager`에 지정된 **pnpm 11.29.0**을 사용한다. 테스트 도구와 호환되는 Node.js **24.15 이상인 24 버전**을 권장하며, CI도 Node.js 24를 사용한다.

```bash
pnpm install --frozen-lockfile  # 의존성 설치
pnpm lint                     # ESLint 검사
pnpm test                     # 테스트 1회 실행
pnpm test:watch               # 파일 변경 시 테스트 재실행
pnpm test:ui                  # 브라우저에서 테스트 결과 확인
```

UI 모드는 실행 후 터미널에 표시되는 URL을 브라우저에서 연다. Watch/UI 모드는 `Ctrl+C`로 종료한다.

테스트 환경은 Vitest + React Testing Library + jsdom이다. `vitest.config.mts`가 `tsconfig.json`의 `@/*` 별칭을 읽고, `src/test/setup.ts`가 DOM 매처와 테스트마다 실행할 정리를 등록한다.

테스트는 대상 코드 옆에 `*.test.ts` 또는 `*.test.tsx`로 작성한다. [테스트 강의 문서](docs/lecture-notes/02-testing.md)처럼 Given–When–Then으로 나누고, 테스트당 한 가지를 단언하며, DOM은 역할과 이름으로 찾는다. 초기 예시는 `src/app/layout.test.tsx`에서 본문 표시, 한국어 문서 언어, 사이트 제목을 확인한다.

Vitest는 유틸리티와 동기 React 컴포넌트 테스트에 사용한다. 비동기 서버 컴포넌트와 실제 페이지 이동 검증의 범위는 [Next.js 테스트 가이드](https://nextjs.org/docs/app/guides/testing/vitest)를 참고한다.

## GitHub Actions CI

워크플로는 [`.github/workflows/ci.yml`](.github/workflows/ci.yml)에 정의되어 있다. `main`, `dev`, `feature/*` 브랜치에 푸시하거나 PR을 열고 갱신하면 자동으로 실행한다.

Ubuntu 러너에서 코드 받아오기 → pnpm 설치 → Node.js 24 설치 및 pnpm 캐시 복원 → `pnpm install --frozen-lockfile` → `pnpm lint` → `pnpm test` 순서로 검사한다. pnpm 버전은 `package.json`에서 읽으며, `pnpm test`는 `vitest run`으로 한 번 실행 후 종료한다.

워크플로와 린터·테스트 설정, 테스트 파일, `package.json`, `pnpm-lock.yaml`을 함께 커밋·푸시한 뒤 [Actions의 CI 화면](https://github.com/tmdgusya/fastcampus-intro/actions/workflows/ci.yml)에서 결과를 확인한다. 실패한 실행을 열고 빨간 단계의 로그를 읽으면 원인을 확인할 수 있다.

수동 실행은 워크플로가 기본 브랜치인 `main`에 반영된 뒤 **Actions → CI → Run workflow**에서 브랜치를 선택해 시작한다. 같은 브랜치에 새 실행이 시작되면 이전 실행은 취소하며, 실행 제한 시간은 10분이다.

CI의 개념과 실습 흐름은 [CI 강의 문서](docs/lecture-notes/03-ci.md)를 참고한다. 액션 버전과 입력값은 [checkout](https://github.com/actions/checkout), [setup-node](https://github.com/actions/setup-node), [pnpm/action-setup](https://github.com/pnpm/action-setup)의 공식 안내를 따른다.

## Learn More

To learn more about Next.js, take a look at these resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/app/building-your-application/deploying) for more details.
