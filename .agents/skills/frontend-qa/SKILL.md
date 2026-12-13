---
name: frontend-qa
description: >-
  한 작업이 끝난 뒤 git 기준으로 변경된 프론트엔드 파일만 src/styles/tokens.css 디자인
  시스템 기준으로 검증하도록 독립된 새 컨텍스트(fresh context)의 frontend-qa 서브에이전트를
  spawn한다. 사용자가 /frontend-qa 커맨드를 실행하거나 직전 작업 변경분에 대한 프론트엔드 QA를
  요청할 때 사용한다. 직접 코드를 수정하거나 새 기능을 구현할 때는 사용하지 않는다.
---

# `/frontend-qa` — Git 변경분 한정 Fresh Context QA 실행 절차

이 스킬(커맨드)이 호출되면 메인(작업자) 에이전트는 **직접 코드를 검수하지 않고**, 반드시 독립된 새 컨텍스트를 가진 `frontend-qa` 서브에이전트를 새로 spawn하여 **이번 작업에서 git 기준으로 변경된 프론트엔드 파일만** 검증시킨다. 저장소 전체를 검사하도록 요청하지 않는다.

## 1. Fresh Context 및 변경분 한정 규칙

- **항상 새 서브에이전트 spawn**: 매 검수 요청마다 `invoke_subagent`를 호출해 새 `frontend-qa` 인스턴스를 시작한다. 이전에 실행한 `frontend-qa` 서브에이전트에 `send_message`로 재요청하지 않는다.
- **컨텍스트 오염 차단**: `Prompt`에는 **git 기준 변경분 검증 지시(및 사용자가 `--base <ref>`를 넘긴 경우 해당 기준 ref)**만 중립적으로 전달한다. 작업자의 구현 의도, 타협 사유, 자기평가, 이전 대화 요약은 절대 넣지 않는다.
- **전체 레포지토리 검토 금지**: `--all`이나 전체 디렉터리 스캔을 지시하지 않는다.

## 2. 실행 단계

1. `invoke_subagent`로 `frontend-qa` 서브에이전트를 호출한다.
   - `TypeName`: `"frontend-qa"`
   - `Role`: `"Frontend Design System QA"`
   - `Workspace`: `"inherit"`
   - 기본 `Prompt` (사용자가 별도 `--base <ref>`를 지정하지 않은 경우):
     ```text
     검증 범위: git 기준 변경된 프론트엔드 파일만 (working tree의 staged/unstaged/untracked 변경분; working tree가 깨끗하면 직전 커밋 HEAD~1..HEAD).
     변경되지 않은 기존 파일은 검사하거나 이슈로 지적하지 말고, 변경된 프론트엔드 파일과 diff만 src/styles/tokens.css 및 docs/design-system/design-tokens.md 기준으로 독립 검증하여 정해진 포맷의 QA 리포트를 반환하라.
     ```
   - 사용자가 기준 브랜치/커밋(예: `/frontend-qa --base main`)을 지정한 경우에만 `--base <ref>`를 함께 명시한다.
2. **세션 미재로드 폴백**: 현재 대화 세션이 `.agents/agents/frontend-qa/agent.md` 생성/수정 이전에 시작되어 `TypeName: "frontend-qa"`를 찾지 못하거나 구버전이 로드된 경우:
   1. `.agents/agents/frontend-qa/agent.md`를 `read_file`로 읽는다.
   2. `define_subagent`로 `Name: "frontend-qa"`를 등록한다(`audit-tokens.mjs` 및 git/린트/테스트 실행을 위해 `EnableWriteTools: true`로 설정하되 `SystemPrompt`에 `.agents/agents/frontend-qa/agent.md` 본문의 변경분 한정·읽기 전용 원칙을 그대로 포함한다).
   3. 즉시 `invoke_subagent`로 `frontend-qa`를 새로 spawn하고, 사용자에게 다음 세션 또는 `/skills reload` 이후에는 `.agents/agents/frontend-qa/agent.md`가 자동 로드됨을 안내한다.
3. 서브에이전트가 완료 메시지를 보내면, 반환된 **판정(`PASS`/`FAIL`)과 전체 리포트를 수정·축약 없이 그대로** 사용자에게 보고한다.

## 3. 보조 도구 안내

- 정적 토큰 감사 스크립트: [audit-tokens.mjs](./scripts/audit-tokens.mjs) (`--help` 옵션 지원)
- 기본 실행 시 인자 없이 `node .agents/skills/frontend-qa/scripts/audit-tokens.mjs`를 호출하면 자동으로 git 변경분(프론트엔드 파일)만 검사한다.
