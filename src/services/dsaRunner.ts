import type { DsaProblem } from '../types/studio';

export interface DsaRunCaseResult {
  name: string;
  passed: boolean;
  actualText: string;
  expectedText: string;
  elapsedMs: number;
  error?: string;
}

export interface DsaRunReport {
  passedCount: number;
  totalCount: number;
  compileError?: string;
  results: DsaRunCaseResult[];
}

function stableNormalize(value: unknown): unknown {
  if (Array.isArray(value)) {
    return value.map(stableNormalize);
  }
  if (value && typeof value === 'object') {
    const sortedEntries = Object.entries(value as Record<string, unknown>)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([k, v]) => [k, stableNormalize(v)]);
    return Object.fromEntries(sortedEntries);
  }
  return value;
}

function valuesEqual(actual: unknown, expected: unknown, mode: 'deep' | 'unorderedArray' = 'deep'): boolean {
  if (mode === 'unorderedArray' && Array.isArray(actual) && Array.isArray(expected)) {
    const normA = [...actual].map((x) => JSON.stringify(stableNormalize(x))).sort();
    const normE = [...expected].map((x) => JSON.stringify(stableNormalize(x))).sort();
    return JSON.stringify(normA) === JSON.stringify(normE);
  }
  return JSON.stringify(stableNormalize(actual)) === JSON.stringify(stableNormalize(expected));
}

function formatValue(val: unknown): string {
  try {
    return JSON.stringify(val);
  } catch {
    return String(val);
  }
}

export function runDsaSolution(problem: DsaProblem, userCode: string): DsaRunReport {
  let targetFn: ((...args: unknown[]) => unknown) | null = null;

  try {
    // Compile inside strict isolated Function scope returning the target problem function
    const factory = new Function(
      `"use strict";\n${userCode}\n;return typeof ${problem.functionName} === 'function' ? ${problem.functionName} : null;`,
    );
    targetFn = factory() as ((...args: unknown[]) => unknown) | null;
  } catch (error) {
    return {
      passedCount: 0,
      totalCount: problem.testCases.length,
      compileError: error instanceof Error ? error.message : String(error),
      results: [],
    };
  }

  if (!targetFn) {
    return {
      passedCount: 0,
      totalCount: problem.testCases.length,
      compileError: `Expected a function named "${problem.functionName}" to test.`,
      results: [],
    };
  }

  const results: DsaRunCaseResult[] = problem.testCases.map((tc) => {
    const clonedArgs = JSON.parse(JSON.stringify(tc.args)) as unknown[];
    const t0 = performance.now();
    try {
      const actual = targetFn!(...clonedArgs);
      const elapsedMs = Math.round((performance.now() - t0) * 100) / 100;
      const passed = valuesEqual(actual, tc.expected, tc.compareMode ?? 'deep');
      return {
        name: tc.name,
        passed,
        actualText: formatValue(actual),
        expectedText: formatValue(tc.expected),
        elapsedMs,
      };
    } catch (error) {
      const elapsedMs = Math.round((performance.now() - t0) * 100) / 100;
      return {
        name: tc.name,
        passed: false,
        actualText: 'Threw Error',
        expectedText: formatValue(tc.expected),
        elapsedMs,
        error: error instanceof Error ? error.message : String(error),
      };
    }
  });

  return {
    passedCount: results.filter((r) => r.passed).length,
    totalCount: results.length,
    results,
  };
}
