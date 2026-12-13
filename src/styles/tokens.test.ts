// @vitest-environment node
import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

interface TokenNode {
  $value?: unknown;
  $type?: string;
  [key: string]: unknown;
}

const TOKENS_DIR = path.resolve(process.cwd(), "docs/design-system/tokens");
const TOKENS_CSS_PATH = path.resolve(process.cwd(), "src/styles/tokens.css");

function readJson(fileName: string): Record<string, TokenNode> {
  const raw = fs.readFileSync(path.join(TOKENS_DIR, fileName), "utf8");
  return JSON.parse(raw) as Record<string, TokenNode>;
}

function collectLeafPaths(
  node: unknown,
  prefix: string[] = [],
  result: string[] = [],
): string[] {
  if (node && typeof node === "object" && !Array.isArray(node)) {
    const record = node as Record<string, unknown>;
    if ("$value" in record) {
      result.push(prefix.join("-"));
      return result;
    }
    for (const [key, value] of Object.entries(record)) {
      if (key.startsWith("$")) continue;
      collectLeafPaths(value, [...prefix, key], result);
    }
  }
  return result;
}

function extractCssVariables(cssBlock: string): Map<string, string> {
  const vars = new Map<string, string>();
  const regex = /(--fcstore-[a-z0-9-]+(?:--[a-z0-9-]+)?)\s*:\s*([^;]+);/g;
  let match: RegExpExecArray | null = regex.exec(cssBlock);
  while (match !== null) {
    vars.set(match[1], match[2].trim());
    match = regex.exec(cssBlock);
  }
  return vars;
}

function extractBlock(css: string, selectorPrefix: string): string {
  const start = css.indexOf(selectorPrefix);
  if (start === -1) return "";
  const openBrace = css.indexOf("{", start);
  if (openBrace === -1) return "";
  let depth = 0;
  for (let i = openBrace; i < css.length; i++) {
    if (css[i] === "{") depth++;
    else if (css[i] === "}") {
      depth--;
      if (depth === 0) return css.slice(openBrace + 1, i);
    }
  }
  return "";
}

describe("디자인 토큰 CSS 정합성", () => {
  const tokensCss = fs.readFileSync(TOKENS_CSS_PATH, "utf8");
  const rootVars = extractCssVariables(extractBlock(tokensCss, ":root {"));
  const darkVars = extractCssVariables(
    extractBlock(tokensCss, '[data-theme="dark"] {'),
  );
  const allCssVars = extractCssVariables(tokensCss);

  it("primitive.tokens.json의 모든 토큰이 :root에 --fcstore-primitive-*로 선언되어 있다", () => {
    // Given: 프리미티브 토큰 JSON의 모든 리프 경로를 수집한다.
    const primitiveJson = readJson("primitive.tokens.json");
    const leafNames = collectLeafPaths(primitiveJson.primitive);

    // When: :root 블록에 각 프리미티브 CSS 변수가 선언되어 있는지 확인한다.
    const missing = leafNames.filter(
      (name) => !rootVars.has(`--fcstore-primitive-${name}`),
    );

    // Then: 누락된 프리미티브 토큰이 하나도 없다.
    expect(missing).toEqual([]);
  });

  it("semantic.light.tokens.json의 모든 토큰이 :root에서 프리미티브 토큰만 참조한다", () => {
    // Given: 라이트 모드 시멘틱 토큰 JSON의 모든 리프 경로를 수집한다.
    const lightJson = readJson("semantic.light.tokens.json");
    const leafNames = collectLeafPaths(lightJson.semantic);

    // When: :root 내 각 변수가 var(--fcstore-primitive-*)만 참조하는지 검사한다.
    const violations = leafNames.filter((name) => {
      const value = rootVars.get(`--fcstore-${name}`);
      return !value || !/^var\(--fcstore-primitive-[a-z0-9-]+\)$/.test(value);
    });

    // Then: 모든 라이트 시멘틱 토큰이 프리미티브 참조 규칙을 준수한다.
    expect(violations).toEqual([]);
  });

  it("semantic.dark.tokens.json의 모든 토큰이 [data-theme=\"dark\"]에서 프리미티브 토큰만 참조한다", () => {
    // Given: 다크 모드 시멘틱 토큰 JSON의 모든 리프 경로를 수집한다.
    const darkJson = readJson("semantic.dark.tokens.json");
    const leafNames = collectLeafPaths(darkJson.semantic);

    // When: [data-theme="dark"] 내 각 변수가 var(--fcstore-primitive-*)만 참조하는지 검사한다.
    const violations = leafNames.filter((name) => {
      const value = darkVars.get(`--fcstore-${name}`);
      return !value || !/^var\(--fcstore-primitive-[a-z0-9-]+\)$/.test(value);
    });

    // Then: 모든 다크 시멘틱 토큰이 프리미티브 참조 규칙을 준수한다.
    expect(violations).toEqual([]);
  });

  it("semantic.responsive.tokens.json의 모든 토큰이 tokens.css에 선언되어 있다", () => {
    // Given: 반응형 및 공통 시멘틱 토큰 JSON의 모든 리프 경로를 수집한다.
    const responsiveJson = readJson("semantic.responsive.tokens.json");
    const leafNames = collectLeafPaths(responsiveJson.semantic);

    // When: :root에 각 시멘틱 변수가 선언되어 있는지 확인한다.
    const missing = leafNames.filter(
      (name) => !rootVars.has(`--fcstore-${name}`),
    );

    // Then: 누락된 반응형 시멘틱 토큰이 하나도 없다.
    expect(missing).toEqual([]);
  });

  it("component.tokens.json의 모든 토큰이 이중 하이픈(--)으로 선언되고 프리미티브를 직접 참조하지 않는다", () => {
    // Given: 컴포넌트 토큰 JSON에서 컴포넌트별 리프 경로를 수집한다.
    const componentJson = readJson("component.tokens.json");
    const componentObj = componentJson.component as Record<string, unknown>;
    const expectedVars: string[] = [];
    for (const [compName, compTokens] of Object.entries(componentObj)) {
      if (compName.startsWith("$")) continue;
      for (const propName of collectLeafPaths(compTokens)) {
        expectedVars.push(`--fcstore-${compName}--${propName}`);
      }
    }

    // When: 각 컴포넌트 변수가 선언되어 있고 프리미티브를 직접 참조하지 않는지 검사한다.
    const violations = expectedVars.filter((cssVar) => {
      const value = allCssVars.get(cssVar);
      return (
        !value ||
        !value.startsWith("var(--fcstore-") ||
        value.includes("--fcstore-primitive-")
      );
    });

    // Then: 모든 컴포넌트 토큰이 시멘틱 토큰만 참조한다.
    expect(violations).toEqual([]);
  });
});
