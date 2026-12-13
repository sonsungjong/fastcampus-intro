# 패캠 스토어(`fcstore`) 디자인 토큰 시스템 설계서

> **한 문장 요약**: 패캠 스토어의 모든 프론트엔드 화면이 동일한 색상·타이포그래피·여백·형태 언어를 공유하도록, **KRDS(대한민국 정부 디자인 시스템)의 3계층 토큰 규약**과 **패스트캠퍼스 브랜드/프로모션 시각 시스템**을 결합해 정의한 **디자인 토큰 단일 진실 공급원(SSOT)**이다.

> [!IMPORTANT]
> **구현 상태**: 본 문서의 디자인 토큰 기반(`src/styles/tokens.css`, `src/styles/tokens.ts`, `src/app/globals.css`, `src/app/layout.tsx`)과 공용 UI 프리미티브(`src/components/ui/Button.tsx`, `Badge.tsx`, `Container.tsx`)가 구현되어 있다. 기능 화면(상품 목록·상품 상세) 구현은 별도 단계에서 본 디자인 시스템을 소비하도록 남겨 두었다.

---

## 산출물 구성

| 파일 | 계층 | 역할 |
|---|---|---|
| [design-tokens.md](./design-tokens.md) | 전체 SSOT | 네이밍 규약, 아키텍처, 대비 검증, 통합 청사진 |
| [primitive.tokens.json](./tokens/primitive.tokens.json) | Tier 1 (Primitive) | 원자 색상·숫자·타이포그래피·그림자·모션·브레이크포인트 값 |
| [semantic.light.tokens.json](./tokens/semantic.light.tokens.json) | Tier 2 (Semantic / Light) | 기본(밝은 화면) 모드의 역할·맥락 기반 토큰 매핑 |
| [semantic.dark.tokens.json](./tokens/semantic.dark.tokens.json) | Tier 2 (Semantic / Dark) | 다크·선명한 화면 모드의 1:1 대칭 토큰 매핑 |
| [semantic.responsive.tokens.json](./tokens/semantic.responsive.tokens.json) | Tier 2 (Semantic / Responsive) | PC(`≥1024px`) / 모바일(`<1024px`) 타이포·여백 및 공통 반경·크기 |
| [component.tokens.json](./tokens/component.tokens.json) | Tier 3 (Component) | `product-card`, `product-detail`, `button`, `badge` 컴포넌트 토큰 명세 |

---

## 1. 레퍼런스 기반 설계 원칙

### 1.1 KRDS (`style_07.html`) 디자인 토큰 규칙 준수 사항

1. **3계층 추상화 (`Primitive` → `Semantic` → `Component`)**
   - **Primitive 토큰**은 순수 원자 값(팔레트, `4px` 기반 숫자 스케일, 폰트 패밀리 등)만 정의하며 UI 코드에서 **직접 참조하지 않는다**.
   - **Semantic 토큰**은 "어디에, 어떤 맥락과 역할로 쓰는가"를 정의하며 오직 Primitive 토큰만 참조한다.
   - **Component 토큰**은 개별 UI 컴포넌트(`ProductCard`, `Button` 등)의 세부 속성 조합을 정의하며 오직 Semantic 토큰만 참조한다.
2. **디자인 정의와 코드 구현의 역할 분리**
   - `tokens/*.tokens.json`에서는 디자인 공통 언어인 **Primitive·Semantic 토큰**을 SSOT로 확정하고, **Component 토큰**은 실제 구현 시 컴포넌트별 CSS 변수(`--fcstore-{component}--{property}`)로 관리한다. (`component.tokens.json`은 향후 코드 생성·검증용 명세다.)
3. **일관된 네이밍 규약 (공백·축약어 금지)**
   - 네임스페이스 `fcstore`를 접두사로 사용하며, 모든 키는 소문자 `kebab-case`만 허용한다.
   - KRDS 금지 축약어(`bg`, `txt`, `xs`, `sm`, `md`, `lg`, `xl`) 대신 완전한 단어(`background`, `text`, `xsmall`, `small`, `medium`, `large`, `xlarge`)를 사용한다.
4. **컴포넌트 토큰 이중 하이픈(`--`) 및 대칭 축약(`-x`/`-y`)**
   - 컴포넌트 명칭 뒤에 이중 하이픈(`--`)을 붙여 전역 시멘틱 토큰과 시각적·구조적으로 구분한다. 예: `--fcstore-button--padding-x-medium`
   - 좌우(`padding-left`/`right`) 또는 상하(`padding-top`/`bottom`)가 동일할 때 `-x` / `-y`를 사용한다.
5. **레이아웃형 컴포넌트 예외 규칙**
   - KRDS 규정에 따라 `Header` 등 **레이아웃형 컴포넌트는 별도 컴포넌트 토큰을 만들지 않고 시멘틱 토큰(`surface`, `border`, `text`, `size`)을 직접 소비**한다.
6. **모드 전환 (`Light` ↔ `Dark / 선명한 화면`) 및 반응형 (`PC` ↔ `Mobile`)**
   - 두 화면 모드는 **100% 동일한 시멘틱 키 구조**를 유지하여 `data-theme` 또는 `@media (prefers-color-scheme: dark)` 전환만으로 UI가 일관되게 반응한다.
   - KRDS 선명한 화면 모드 원칙에 따라 다크 모드에서는 가변 테두리 두께(`border-width-variable-regular`: `1px` → `2px`)와 고대비 경계 색상(`#8a8c8d`)을 적용해 시인성을 높인다.
7. **접근성 명도 대비 표준화**
   - 모든 텍스트/배경 조합은 **WCAG 2.1 AA 기준(일반 텍스트 `≥ 4.5:1`, 대형 텍스트·UI 요소 `≥ 3.0:1`)**을 충족하도록 시멘틱 매핑을 검증한다.

### 1.2 패스트캠퍼스 디자인 시스템 (`fastcampus.co.kr/event_online_freepack_2612` & FDS) 반영 요소

패스트캠퍼스 웹 플랫폼(FDS)과 레퍼런스 이벤트 페이지(`event_online_freepack_2612`)의 시각 언어를 패캠 스토어 커머스 경험에 맞게 정리했다.

- **시그니처 브랜드 레드 (`#fc1c49`) + WCAG AA 보완 스케일 (`#d60039`, `#c5213b`)**
  - 패스트캠퍼스의 시그니처 커머스 레드 `#fc1c49`는 흰색 텍스트 대비가 `3.89:1`이므로, **대형·굵은 UI 강조(`action-primary-brand`)**에 사용하고, 일반 크기 버튼 텍스트와 링크에는 패스트캠퍼스 다크닝 레드 `#d60039`(`5.36:1`) 및 `#c5213b`(`5.75:1`)를 적용해 브랜드 정체성과 접근성을 동시에 만족시킨다.
- **프리팩 다크 캔버스 & 네온 볼트 포인트 (`#101010`, `#171717`, `#d1ff06`)**
  - `event_online_freepack_2612`의 강렬한 다크 캔버스(`#101010` / `#171717` / `#1f1f1f`)와 네온 볼트(`#d1ff06`), 보조 포인트(`#f8f803`, `#a47aff`, `#01c5ff`), 코랄(`#ff7450`)을 프리미티브에 수록하고, 다크 모드 및 프로모션 배지 시멘틱에 통합했다.
- **뉴트럴 그레이 스케일 및 상태 팔레트**
  - FDS 뉴트럴 램프(`#ffffff`, `#f5f5f6`, `#e7e7e8`, `#cfd0d1`, `#b7b9ba`, `#a0a2a3`, `#8a8c8d`, `#747678`, `#5f6163`, `#4b4d4f`, `#37393b`, `#252729`, `#171b1f`)와 상태 컬러(Blue `#3b83ff`, Green `#4caf50`, Orange `#f8930f`)를 KRDS `0~100` 스케일로 정규화했다.
- **타이포그래피 & 기하학**
  - 한글 가독성이 검증된 `Pretendard Variable` 기반 폰트 스택을 기본 서체로 채택했다.
  - 버튼·배지의 `4px` 모서리 반경(`radius-small`), 카드의 `8px` 반경(`radius-medium2`), 호버 엘리베이션(`0 8px 24px 0 rgba(0, 0, 0, 0.18)`)을 레퍼런스에서 계승했다.

---

## 2. 토큰 아키텍처 및 네이밍 규약

```mermaid
flowchart LR
  P["Tier 1: Primitive Tokens (primitive.tokens.json)"] --> SL["Tier 2: Semantic Light (semantic.light.tokens.json)"]
  P --> SD["Tier 2: Semantic Dark (semantic.dark.tokens.json)"]
  P --> SR["Tier 2: Semantic Responsive (semantic.responsive.tokens.json)"]
  SL --> CSS["CSS Custom Properties and Tailwind v4 theme"]
  SD --> CSS
  SR --> CSS
  CSS --> CT["Tier 3: Component Tokens (--fcstore-component--property)"]
  CSS --> LT["Layout Components (Header, Container)"]
  CT --> UI["Frontend UI (ProductCard, ProductDetail, Button, Badge)"]
```

### 계층별 네이밍 문법

| 계층 | JSON 경로 패턴 | CSS 변수 패턴 | 예시 |
|---|---|---|---|
| **Tier 1 (Primitive)** | `primitive.{category}.{scale}` | `--fcstore-primitive-{category}-{scale}` | `--fcstore-primitive-color-primary-50` |
| **Tier 2 (Semantic / Mode)** | `semantic.{category}.{role}-{variant}` | `--fcstore-{category}-{role}-{variant}` | `--fcstore-color-action-primary` |
| **Tier 2 (Semantic / Responsive)** | `semantic.{pc\|mobile}.{category}.{role}` | `--fcstore-{category}-{role}` (미디어 쿼리 전환) | `--fcstore-font-size-title-large` |
| **Tier 3 (Component)** | `component.{component}.{property}` | `--fcstore-{component}--{property}` | `--fcstore-product-card--padding-x` |

### 네이밍 금지 규칙 (Do / Don't)

| 구분 | 잘못된 예 (Don't) | 올바른 예 (Do) | 위반 사유 |
|---|---|---|---|
| 축약어 | `--fcstore-color-bg-primary` | `--fcstore-color-background-white` | `bg` 금지 (`background` 사용) |
| 사이즈 축약 | `--fcstore-radius-sm`, `-lg` | `--fcstore-radius-small`, `-large` | `sm`/`md`/`lg`/`xl`/`xs` 금지 |
| 직접 색상명 | `--fcstore-color-text-red` | `--fcstore-color-text-primary` | 시각 속성 대신 의미/역할 표기 |
| 계층 건너뛰기 | `background: var(--fcstore-primitive-color-gray-5)` | `background: var(--fcstore-color-background-gray-subtler)` | UI에서 Primitive 직접 참조 금지 |
| 컴포넌트 구분 | `--fcstore-button-padding-x` | `--fcstore-button--padding-x-medium` | 컴포넌트명 뒤 이중 하이픈(`--`) 필수 |
| 레이아웃 예외 | `--fcstore-header--color-background` | `--fcstore-color-surface-white` | Header는 Semantic 토큰 직접 참조 |

---

## 3. Tier 1 — Primitive Tokens 명세표

### 3.1 색상 팔레트 (`primitive.color`)

| 그룹 | 단계 및 HEX 값 | 용도 메모 |
|---|---|---|
| `primary` | `5` `#ffeceb` · `10` `#ffdad8` · `20` `#ffb4b2` · `30` `#ff8d8d` · `40` `#ff616a` · **`50` `#fc1c49`** · **`55` `#d60039`** · **`60` `#c5213b`** · `70` `#91202d` · `80` `#601c20` · `90` `#331414` | 패스트캠퍼스 브랜드 레드 (`50` 시그니처, `55`/`60` AA 대비용) |
| `secondary` | `10` `#fff1ec` · `30` `#ffb19b` · **`50` `#ff7450`** · `60` `#ff6037` · `70` `#c43e1b` | 패스트캠퍼스 보조 코랄 |
| `point` | **`volt-50` `#d1ff06`** · `volt-60` `#b8e300` · `yellow-50` `#f8f803` · `violet-50` `#a47aff` · `cyan-50` `#01c5ff` | `event_online_freepack_2612` 네온 프로모션 포인트 |
| `gray` | `0` `#ffffff` · `5` `#f5f5f6` · `10` `#e7e7e8` · `20` `#cfd0d1` · `30` `#b7b9ba` · `40` `#a0a2a3` · `50` `#8a8c8d` · `55` `#747678` · `60` `#5f6163` · `70` `#4b4d4f` · `80` `#37393b` · `85` `#2e2e2e` · `90` `#252729` · `92` `#1f1f1f` · `94` `#171717` · `95` `#171b1f` · `98` `#101010` · `100` `#000000` | FDS 뉴트럴 + Freepack 다크 캔버스 통합 0~100 램프 |
| `information` | `5` `#ebf3ff` · `10` `#c2d9ff` · `30` `#7cacff` · `50` `#3b83ff` · `60` `#3677e8` · `70` `#2a5db5` · `90` `#19376b` | 정보·안내 상태 블루 |
| `success` | `5` `#e8f5e9` · `10` `#c8e6c9` · `30` `#81c784` · `50` `#4caf50` · `60` `#43a047` · `80` `#2e7d32` · `90` `#1b5e20` | 성공·완료 상태 그린 |
| `warning` | `5` `#fef4e7` · `10` `#fddeb5` · `30` `#fab75e` · `50` `#f8930f` · `60` `#e2860e` · `70` `#b0680b` · `80` `#885108` · `90` `#683e06` | 경고·주의 상태 오렌지 |
| `danger` | `5` `#ffeceb` · `10` `#ffdad8` · `30` `#ff8d8d` · `50` `#fc1c49` · `60` `#c5213b` · `70` `#91202d` · `90` `#331414` | 오류·위험 상태 레드 |
| `alpha` | `black-0`, `black-5`, `black-10`, `black-18`, `black-50`, `white-10`, `white-20` | 투명도 오버레이 및 그림자 소스 |

### 3.2 숫자·타이포그래피·모양·모션·브레이크포인트

- **`primitive.number`** (`4px` = `0.25rem` 기준): `0`(0px), `0-5`(2px), `1`(4px), `1-5`(6px), `2`(8px), `3`(12px), `4`(16px), `5`(20px), `6`(24px), `7`(28px), `8`(32px), `10`(40px), `11`(44px), `12`(48px), `13`(52px), `14`(56px), `16`(64px), `20`(80px), `24`(96px), `max`(`9999px`)
- **`primitive.typography`**:
  - `font-family.base`: `"Pretendard Variable", "Pretendard", "-apple-system", ..., sans-serif`
  - `font-family.mono`: `"ui-monospace", "SFMono-Regular", "Menlo", "Monaco", "Consolas", monospace`
  - `font-weight`: `regular`(400), `medium`(500), `semibold`(600), `bold`(700)
  - `font-size`: `12`(0.75rem) ~ `40`(2.5rem) 총 11단계 (`12, 14, 15, 16, 17, 18, 20, 24, 28, 32, 40`)
  - `line-height`: `none`(1), `tight`(1.3), `base`(1.5), `relaxed`(1.65)
  - `letter-spacing`: `tight`(-0.02em), `none`(0em), `wide`(0.02em)
- **`primitive.border-width`**: `none`(0px), `regular`(1px), `medium`(2px), `thick`(3px)
- **`primitive.shadow`**: `none`, `small`, `medium`, `large`(`0 8px 24px 0 rgba(0, 0, 0, 0.18)`), `dark-medium`
- **`primitive.motion`**: `duration`(`fast`: 150ms, `base`: 250ms, `slow`: 400ms), `easing.standard`(`[0.4, 0, 0.2, 1]`)
- **`primitive.breakpoint`**: `mobile`(360px), `tablet`(640px), `desktop`(1024px), `container-max`(1152px / PRD `max-w-6xl`), `wide`(1280px)

---

## 4. Tier 2 — Semantic Tokens 명세 및 WCAG AA 검증

### 4.1 Light vs Dark(선명한 화면 모드) 1:1 매핑

| 시멘틱 토큰 경로 (`semantic.*`) | Light 모드 | Dark(선명한 화면) 모드 | 역할 설명 |
|---|---|---|---|
| `color.background.white` | `gray.0` (`#ffffff`) | `gray.98` (`#101010`) | 기본 화이트/캔버스 배경 |
| `color.background.gray-subtler` | `gray.5` (`#f5f5f6`) | `gray.94` (`#171717`) | 페이지 루트 배경 (`body`) |
| `color.surface.white` | `gray.0` (`#ffffff`) | `gray.94` (`#171717`) | 카드·상세 패널 서피스 |
| `color.surface.white-subtle` | `gray.5` (`#f5f5f6`) | `gray.92` (`#1f1f1f`) | 상품 이미지 컨테이너 배경 |
| `color.surface.gray-subtler` | `gray.10` (`#e7e7e8`) | `gray.85` (`#2e2e2e`) | 중립 배지·태그 서피스 |
| `color.text.basic` | `gray.95` (`#171b1f`) | `gray.5` (`#f5f5f6`) | 기본 본문·상품명 |
| `color.text.subtle` | `gray.60` (`#5f6163`) | `gray.30` (`#b7b9ba`) | 상품 설명·보조 메타 텍스트 |
| `color.text.bolder` | `gray.100` (`#000000`) | `gray.0` (`#ffffff`) | 페이지·상세 상품 대제목 |
| `color.text.primary` | `primary.60` (`#c5213b`) | `primary.40` (`#ff616a`) | 브랜드 강조 텍스트·링크 |
| `color.text.price` | `gray.95` (`#171b1f`) | `gray.0` (`#ffffff`) | 상품 가격 텍스트 |
| `color.text.point` | `primary.60` (`#c5213b`) | `point.volt-50` (`#d1ff06`) | 포인트 강조 텍스트 |
| `color.text.on-point` | `gray.95` (`#171b1f`) | `gray.95` (`#171b1f`) | 네온 볼트 배지 위 텍스트 |
| `color.text.inverse` | `gray.0` (`#ffffff`) | `gray.0` (`#ffffff`) | Primary 버튼 위 흰색 텍스트 |
| `color.border.gray-light` | `gray.10` (`#e7e7e8`) | `gray.85` (`#2e2e2e`) | 카드 기본 테두리·헤더 구분선 |
| `color.border.gray` | `gray.20` (`#cfd0d1`) | `gray.50` (`#8a8c8d`) | 카드 호버·보조 버튼 테두리 |
| `color.border.focus` | `gray.80` (`#37393b`) | `point.volt-50` (`#d1ff06`) | 키보드 포커스 아웃라인 |
| `color.action.primary` | `primary.55` (`#d60039`) | `primary.55` (`#d60039`) | 접근성 AA 충족 Primary CTA |
| `color.action.primary-brand` | `primary.50` (`#fc1c49`) | `primary.50` (`#fc1c49`) | 대형 강조 요소용 시그니처 레드 |
| `color.action.primary-hover` | `primary.60` (`#c5213b`) | `primary.60` (`#c5213b`) | Primary 버튼 호버 |
| `color.element.point` | `point.volt-50` (`#d1ff06`) | `point.volt-50` (`#d1ff06`) | Freepack 네온 볼트 배지 배경 |
| `border-width.variable-regular` | `1px` | `2px` | 선명한 화면 모드 시 가변 보더 강화 |
| `shadow.card` / `shadow.card-hover` | `small` / `large` | `none` / `dark-medium` | 카드 기본·호버 그림자 |

### 4.2 WCAG 2.1 AA 명도 대비 검증표

| 모드 | 전경(`text`/`border`) | 배경(`background`/`surface`) | 계산 대비 | 기준 및 판정 |
|---|---|---|---|---|
| Light | `text.basic` (`#171b1f`) | `surface.white` (`#ffffff`) | **17.31:1** | ≥ 4.5:1 (PASS) |
| Light | `text.basic` (`#171b1f`) | `background.gray-subtler` (`#f5f5f6`) | **15.89:1** | ≥ 4.5:1 (PASS) |
| Light | `text.subtle` (`#5f6163`) | `surface.white` (`#ffffff`) | **6.22:1** | ≥ 4.5:1 (PASS) |
| Light | `text.subtle` (`#5f6163`) | `background.gray-subtler` (`#f5f5f6`) | **5.71:1** | ≥ 4.5:1 (PASS) |
| Light | `text.primary` (`#c5213b`) | `surface.white` (`#ffffff`) | **5.75:1** | ≥ 4.5:1 (PASS) |
| Light | `text.inverse` (`#ffffff`) | `action.primary` (`#d60039`) | **5.36:1** | ≥ 4.5:1 (PASS) |
| Light | `text.inverse` (`#ffffff`) | `action.primary-brand` (`#fc1c49`) | **3.89:1** | ≥ 3.0:1 대형/굵은 UI 전용 (PASS) |
| Light | `text.on-point` (`#171b1f`) | `element.point` (`#d1ff06`) | **14.85:1** | ≥ 4.5:1 (PASS) |
| Light | `border.gray-dark` (`#747678`) | `surface.white` (`#ffffff`) | **4.56:1** | ≥ 3.0:1 UI 테두리 (PASS) |
| Dark | `text.basic` (`#f5f5f6`) | `background.white` (`#101010`) | **17.46:1** | ≥ 4.5:1 (PASS) |
| Dark | `text.basic` (`#f5f5f6`) | `surface.white` (`#171717`) | **16.45:1** | ≥ 4.5:1 (PASS) |
| Dark | `text.subtle` (`#b7b9ba`) | `surface.white` (`#171717`) | **9.10:1** | ≥ 4.5:1 (PASS) |
| Dark | `text.primary` (`#ff616a`) | `surface.white` (`#171717`) | **6.12:1** | ≥ 4.5:1 (PASS) |
| Dark | `text.point` (`#d1ff06`) | `background.white` (`#101010`) | **16.33:1** | ≥ 4.5:1 (PASS) |
| Dark | `border.gray` (`#8a8c8d`) | `surface.white` (`#171717`) | **5.31:1** | ≥ 3.0:1 UI 테두리 (PASS) |

### 4.3 반응형(`pc` vs `mobile`) 및 PRD 레이아웃 규격

PRD(`docs/prd/README.md`, `feature-01`, `feature-02`)의 컨테이너(`max-w-6xl mx-auto px-4`) 및 브레이크포인트(모바일 1열 / `640px` 2열 / `1024px` 3열 및 상세 2단)에 맞춘 분기 규격이다.

| 토큰 카테고리 | 토큰 키 | Mobile (`<1024px`) | PC (`≥1024px`) | 적용 대상 |
|---|---|---|---|---|
| `font-size` | `navigation-brand` | `1.125rem` (18px) | `1.25rem` (20px) | 헤더 사이트명("패캠 스토어") |
| `font-size` | `heading-medium` | `1.25rem` (20px) | `1.5rem` (24px) | 목록 페이지 제목("상품 목록") |
| `font-size` | `title-medium` | `1rem` (16px) | `1.0625rem` (17px) | 상품 카드 상품명 |
| `font-size` | `price-medium` | `1rem` (16px) | `1.125rem` (18px) | 상품 카드 가격 |
| `font-size` | `title-large` | `1.5rem` (24px) | `1.75rem` (28px) | 상품 상세 상품명 |
| `font-size` | `price-large` | `1.5rem` (24px) | `1.75rem` (28px) | 상품 상세 가격 |
| `font-size` | `body-medium` | `0.9375rem` (15px) | `1rem` (16px) | 상품 상세 설명 |
| `padding` | `contents-x` | `1rem` (16px) | `1.5rem` (24px) | 페이지 좌우 컨테이너 패딩 |
| `padding` | `section-y` | `2rem` (32px) | `3rem` (48px) | 페이지 상하 여백 |
| `gap` | `layout-grid-column` / `-row` | `1rem` (16px) | `1.5rem` (24px) | 상품 그리드 카드 간격 (`gap-6`) |
| `gap` | `layout-detail-columns` | `1.5rem` (24px) | `3rem` (48px) | 상품 상세 이미지↔정보 간격 |

---

## 5. Tier 3 — Component Tokens 설계 규약

### 5.1 레이아웃 컴포넌트 (`Header` · 컨테이너)
KRDS 지침에 따라 레이아웃형 컴포넌트인 `Header`는 별도의 `--fcstore-header--*` 토큰을 정의하지 않고 아래 시멘틱 토큰을 직접 사용한다.
- 높이: `var(--fcstore-size-header-height)` (`4rem` / 64px)
- 최대 폭: `var(--fcstore-size-contents-max-width)` (`1152px`)
- 배경·하단 테두리: `var(--fcstore-color-surface-white)`, `var(--fcstore-border-width-static-regular) solid var(--fcstore-color-border-gray-light)`
- 사이트명 텍스트: `var(--fcstore-color-text-bolder)`, `var(--fcstore-font-size-navigation-brand)`, `var(--fcstore-font-weight-bold)`

### 5.2 컴포넌트 토큰 명세표 (`--fcstore-{component}--{property}`)

| 컴포넌트 | 주요 CSS 변수 (`--fcstore-{component}--*`) | 참조하는 Semantic 토큰 |
|---|---|---|
| **`product-card`** | `--fcstore-product-card--color-surface`<br>`--fcstore-product-card--color-image-background`<br>`--fcstore-product-card--color-border` / `-hover`<br>`--fcstore-product-card--radius`<br>`--fcstore-product-card--shadow` / `-hover`<br>`--fcstore-product-card--padding-x` / `-y`<br>`--fcstore-product-card--gap-title-price` | `color.surface.white`<br>`color.surface.white-subtle`<br>`color.border.gray-light` / `gray`<br>`radius.medium2` (`8px`)<br>`shadow.card` / `shadow.card-hover`<br>`padding.card-small`<br>`gap.layout-title-price` |
| **`product-detail`** | `--fcstore-product-detail--color-title`<br>`--fcstore-product-detail--color-price`<br>`--fcstore-product-detail--color-description`<br>`--fcstore-product-detail--image-radius`<br>`--fcstore-product-detail--column-gap`<br>`--fcstore-product-detail--description-line-height` | `color.text.bolder`<br>`color.text.price`<br>`color.text.subtle`<br>`radius.large` (`12px`)<br>`gap.layout-detail-columns`<br>`typography.line-height.relaxed` (`1.65`) |
| **`button`** | `--fcstore-button--height-medium` / `-large`<br>`--fcstore-button--padding-x-medium` / `-large`<br>`--fcstore-button--radius`<br>`--fcstore-button--primary-color-fill` / `-hover`<br>`--fcstore-button--secondary-color-border`<br>`--fcstore-button--focus-color-border` | `size.button-height-medium` (`44px`) / `-large` (`52px`)<br>`padding.4` (`16px`) / `padding.6` (`24px`)<br>`radius.small` (`4px`)<br>`color.action.primary` / `-hover`<br>`color.border.gray`<br>`color.border.focus` |
| **`badge`** | `--fcstore-badge--height` / `--padding-x`<br>`--fcstore-badge--radius`<br>`--fcstore-badge--primary-color-fill` / `-text`<br>`--fcstore-badge--point-color-fill` / `-text` | `size.badge-height` (`24px`) / `padding.2` (`8px`)<br>`radius.small` (`4px`)<br>`color.action.primary` / `color.text.inverse`<br>`color.element.point` (`#d1ff06`) / `color.text.on-point` |

---

## 6. 프론트엔드 통합 청사진 (Next.js App Router + Tailwind CSS v4)

> [!NOTE]
> 아래 계층 구조는 `src/styles/tokens.css`와 `src/app/globals.css`에 반영되어 있으며, 향후 상품 목록·상세 화면을 구현할 때 `@theme inline` 유틸리티와 `src/components/ui/` 컴포넌트를 그대로 조합해 사용한다.

### 6.1 CSS Custom Properties 계층 구조

```css
/* 1) Tier 1 & Tier 2 기본(Light) + 모바일 기본값 */
:root {
  --fcstore-primitive-color-primary-50: #fc1c49;
  --fcstore-primitive-color-primary-55: #d60039;
  --fcstore-primitive-color-primary-60: #c5213b;
  --fcstore-primitive-color-gray-0: #ffffff;
  --fcstore-primitive-color-gray-5: #f5f5f6;
  --fcstore-primitive-color-gray-95: #171b1f;

  --fcstore-color-background-gray-subtler: var(--fcstore-primitive-color-gray-5);
  --fcstore-color-surface-white: var(--fcstore-primitive-color-gray-0);
  --fcstore-color-text-basic: var(--fcstore-primitive-color-gray-95);
  --fcstore-color-action-primary: var(--fcstore-primitive-color-primary-55);
  /* ... semantic.light.tokens.json 전체 매핑 */

  --fcstore-font-size-title-medium: 1rem;
  --fcstore-gap-layout-grid-column: 1rem;
  /* ... semantic.responsive.tokens.json mobile 매핑 */
}

/* 2) PC 브레이크포인트(>= 1024px) 반응형 시멘틱 전환 */
@media (min-width: 1024px) {
  :root {
    --fcstore-font-size-title-medium: 1.0625rem;
    --fcstore-gap-layout-grid-column: 1.5rem;
    /* ... semantic.responsive.tokens.json pc 매핑 */
  }
}

/* 3) 다크·선명한 화면 모드 전환 (동일 시멘틱 키 재매핑) */
[data-theme="dark"] {
  --fcstore-color-background-gray-subtler: #171717;
  --fcstore-color-surface-white: #171717;
  --fcstore-color-text-basic: #f5f5f6;
  /* ... semantic.dark.tokens.json 전체 매핑 */
}
```

### 6.2 Tailwind CSS v4 `@theme inline` 매핑 청사진

```css
@theme inline {
  --color-background-canvas: var(--fcstore-color-background-gray-subtler);
  --color-surface-white: var(--fcstore-color-surface-white);
  --color-surface-subtle: var(--fcstore-color-surface-white-subtle);
  --color-text-basic: var(--fcstore-color-text-basic);
  --color-text-subtle: var(--fcstore-color-text-subtle);
  --color-text-primary: var(--fcstore-color-text-primary);
  --color-action-primary: var(--fcstore-color-action-primary);
  --color-border-subtle: var(--fcstore-color-border-gray-light);
  --radius-card: var(--fcstore-radius-medium2);
  --radius-button: var(--fcstore-radius-small);
  --font-sans: var(--fcstore-typography-font-family-base);
}
```

### 6.3 프론트엔드 UI 균일성 준수 규칙

1. **임의 색상/여백 값 금지**: 컴포넌트 JSX/CSS에서 `#171717`, `text-[#fc1c49]`, `rounded-[7px]` 같은 하드코딩 값을 쓰지 않고 반드시 시멘틱 유틸리티 클래스 또는 `--fcstore-*` 변수만 사용한다.
2. **가격 숫자 정렬 일관성**: `formatPrice()`로 포맷한 가격은 `tabular-nums`와 `var(--fcstore-color-text-price)`를 적용해 그리드 카드 간 세로 정렬을 맞춘다.
3. **상품 이미지 비율 고정**: 목록(`ProductCard`)과 상세(`ProductDetail`) 모두 `1:1` 정사각 컨테이너에 `var(--fcstore-color-surface-white-subtle)` 배경과 `next/image`(`alt={product.name}`)를 사용한다.
4. **키보드 접근성 포커스 링**: 카드 링크와 버튼은 `:focus-visible` 시 `var(--fcstore-border-width-focus)` 두께의 `var(--fcstore-color-border-focus)` 아웃라인을 항상 노출한다.

---

## 7. 향후 프론트엔드 구현 체크리스트

- [x] `src/styles/tokens.css`와 `src/app/globals.css`에 `tokens/*.tokens.json`을 기반으로 `:root`, `[data-theme="dark"]`, `@media (min-width: 1024px)` CSS 변수와 `@theme inline` 블록이 정의되었다.
- [x] `src/app/layout.tsx`의 `body`가 시멘틱 토큰(`bg-background-canvas text-text-basic font-sans`)을 사용한다.
- [x] 공용 UI 프리미티브(`src/components/ui/`)와 TypeScript 토큰 맵(`src/styles/tokens.ts`)이 구현되었다.
- [ ] `Header` 컴포넌트는 별도 컴포넌트 토큰 없이 시멘틱 토큰만 참조한다. (기능 구현 단계)
- [ ] `ProductCard`, 상품 상세 화면, "목록으로 돌아가기" 버튼이 `--fcstore-{component}--*` 규약과 시멘틱 토큰만으로 스타일링되었다. (기능 구현 단계)
- [x] 라이트 모드와 다크·선명한 화면 모드 모두에서 WCAG 2.1 AA 명도 대비가 검증되었다.
