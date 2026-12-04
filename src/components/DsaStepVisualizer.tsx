import {
  ArrowCounterClockwise,
  CaretLeft,
  CaretRight,
  Pause,
  Play,
} from '@phosphor-icons/react';
import { motion, useReducedMotion } from 'motion/react';
import { useEffect, useState } from 'react';

export interface TraceCell {
  label?: string;
  value: string;
  state?: 'default' | 'active' | 'window' | 'match' | 'discard';
  pointer?: string;
}

export interface TraceAuxEntry {
  key: string;
  value: string;
  highlight?: boolean;
}

export interface DsaTraceStep {
  caption: string;
  cells: TraceCell[];
  auxLabel: string;
  auxEntries: TraceAuxEntry[];
  result?: string;
}

export interface ProblemTraceSpec {
  inputSummary: string;
  steps: DsaTraceStep[];
}

const TRACE_SPECS: Record<string, ProblemTraceSpec> = {
  'dsa-two-sum': {
    inputSummary: 'nums = [2, 7, 11, 15], target = 9',
    steps: [
      {
        caption: 'Start i = 0 (val 2). Check Map for complement 9 - 2 = 7. Missing -> store 2:0.',
        cells: [
          { label: '0', value: '2', state: 'active', pointer: 'i' },
          { label: '1', value: '7' },
          { label: '2', value: '11' },
          { label: '3', value: '15' },
        ],
        auxLabel: 'Map (val -> idx)',
        auxEntries: [{ key: '2', value: 'idx 0', highlight: true }],
      },
      {
        caption: 'Advance i = 1 (val 7). Complement 9 - 7 = 2 is ALREADY in Map at idx 0!',
        cells: [
          { label: '0', value: '2', state: 'match', pointer: 'hit' },
          { label: '1', value: '7', state: 'match', pointer: 'i' },
          { label: '2', value: '11' },
          { label: '3', value: '15' },
        ],
        auxLabel: 'Map (val -> idx)',
        auxEntries: [{ key: '2', value: 'idx 0 (match!)', highlight: true }],
        result: 'Return [0, 1] in O(n) single pass',
      },
    ],
  },
  'dsa-valid-parens': {
    inputSummary: 's = "({[]})"',
    steps: [
      {
        caption: 'Read "(": push expected closing ")" onto LIFO stack.',
        cells: [
          { value: '(', state: 'active', pointer: 'cur' },
          { value: '{' },
          { value: '[' },
          { value: ']' },
          { value: '}' },
          { value: ')' },
        ],
        auxLabel: 'Expected Closing Stack',
        auxEntries: [{ key: 'top', value: '")"', highlight: true }],
      },
      {
        caption: 'Read "{" then "[": push expected "}" and "]".',
        cells: [
          { value: '(', state: 'window' },
          { value: '{', state: 'window' },
          { value: '[', state: 'active', pointer: 'cur' },
          { value: ']' },
          { value: '}' },
          { value: ')' },
        ],
        auxLabel: 'Expected Closing Stack (top -> bottom)',
        auxEntries: [
          { key: '3', value: '"]"', highlight: true },
          { key: '2', value: '"}"' },
          { key: '1', value: '")"' },
        ],
      },
      {
        caption: 'Read "]" -> pops "]" exact match! Next "}" and ")" unwind cleanly.',
        cells: [
          { value: '(', state: 'match' },
          { value: '{', state: 'match' },
          { value: '[', state: 'match' },
          { value: ']', state: 'match', pointer: 'pop' },
          { value: '}', state: 'match' },
          { value: ')', state: 'match' },
        ],
        auxLabel: 'Expected Closing Stack',
        auxEntries: [{ key: 'stack', value: '[] (empty)' }],
        result: 'stack.length === 0 -> true',
      },
    ],
  },
  'dsa-binary-search': {
    inputSummary: 'nums = [4, 5, 6, 7, 0, 1, 2], target = 0',
    steps: [
      {
        caption: 'lo=0, hi=6, mid=3 (val 7). Left [4..7] is sorted, target 0 not inside -> discard left.',
        cells: [
          { value: '4', pointer: 'lo' },
          { value: '5' },
          { value: '6' },
          { value: '7', state: 'active', pointer: 'mid' },
          { value: '0' },
          { value: '1' },
          { value: '2', pointer: 'hi' },
        ],
        auxLabel: 'Search Window',
        auxEntries: [
          { key: 'sorted half', value: '[4..7]' },
          { key: 'action', value: 'lo = mid + 1', highlight: true },
        ],
      },
      {
        caption: 'lo=4, hi=6, mid=5 (val 1). Left [0..1] is sorted, 0 in range -> hi = mid - 1.',
        cells: [
          { value: '4', state: 'discard' },
          { value: '5', state: 'discard' },
          { value: '6', state: 'discard' },
          { value: '7', state: 'discard' },
          { value: '0', state: 'window', pointer: 'lo' },
          { value: '1', state: 'active', pointer: 'mid' },
          { value: '2', pointer: 'hi' },
        ],
        auxLabel: 'Search Window',
        auxEntries: [{ key: 'action', value: 'hi = mid - 1', highlight: true }],
      },
      {
        caption: 'lo=4, hi=4, mid=4 -> nums[4] === 0! Exact match in 3 probes.',
        cells: [
          { value: '4', state: 'discard' },
          { value: '5', state: 'discard' },
          { value: '6', state: 'discard' },
          { value: '7', state: 'discard' },
          { value: '0', state: 'match', pointer: 'hit' },
          { value: '1', state: 'discard' },
          { value: '2', state: 'discard' },
        ],
        auxLabel: 'Search Window',
        auxEntries: [{ key: 'index', value: '4', highlight: true }],
        result: 'Return 4 in O(log n)',
      },
    ],
  },
  'dsa-merge-intervals': {
    inputSummary: '[[1,3], [2,6], [8,10], [15,18]]',
    steps: [
      {
        caption: 'Sort by start time and seed result with [1, 3]. Compare [2, 6]: 2 <= 3 (overlap!).',
        cells: [
          { value: '[1, 3]', state: 'window', pointer: 'cur' },
          { value: '[2, 6]', state: 'active', pointer: 'next' },
          { value: '[8, 10]' },
          { value: '[15, 18]' },
        ],
        auxLabel: 'Merged Output',
        auxEntries: [{ key: '0', value: '[1, max(3,6)=6]', highlight: true }],
      },
      {
        caption: 'Compare [8, 10] with [1, 6]: 8 > 6 -> disjoint, append new interval [8, 10].',
        cells: [
          { value: '[1, 6]', state: 'match' },
          { value: '[8, 10]', state: 'active', pointer: 'next' },
          { value: '[15, 18]' },
        ],
        auxLabel: 'Merged Output',
        auxEntries: [
          { key: '0', value: '[1, 6]' },
          { key: '1', value: '[8, 10]', highlight: true },
        ],
      },
      {
        caption: 'Compare [15, 18] with [8, 10]: 15 > 10 -> disjoint, append [15, 18].',
        cells: [
          { value: '[1, 6]', state: 'match' },
          { value: '[8, 10]', state: 'match' },
          { value: '[15, 18]', state: 'match' },
        ],
        auxLabel: 'Merged Output',
        auxEntries: [
          { key: '0', value: '[1, 6]' },
          { key: '1', value: '[8, 10]' },
          { key: '2', value: '[15, 18]' },
        ],
        result: 'Return [[1,6], [8,10], [15,18]]',
      },
    ],
  },
  'dsa-subarray-sum-k': {
    inputSummary: 'nums = [1, 1, 1], k = 2 (negatives allowed)',
    steps: [
      {
        caption: 'Init Map {0: 1} for zero-length empty prefix. Read idx 0 (val 1): sum=1, need 1-2=-1.',
        cells: [
          { label: '0', value: '1', state: 'active', pointer: 'i' },
          { label: '1', value: '1' },
          { label: '2', value: '1' },
        ],
        auxLabel: 'PrefixSum -> Freq (count=0)',
        auxEntries: [
          { key: '0', value: '1' },
          { key: '1', value: '1', highlight: true },
        ],
      },
      {
        caption: 'Read idx 1 (val 1): sum=2. Need 2-2=0 -> in Map (freq 1)! count += 1.',
        cells: [
          { label: '0', value: '1', state: 'window' },
          { label: '1', value: '1', state: 'match', pointer: 'i' },
          { label: '2', value: '1' },
        ],
        auxLabel: 'PrefixSum -> Freq (count=1)',
        auxEntries: [
          { key: '0', value: '1 (hit!)', highlight: true },
          { key: '1', value: '1' },
          { key: '2', value: '1' },
        ],
      },
      {
        caption: 'Read idx 2 (val 1): sum=3. Need 3-2=1 -> in Map (freq 1)! count += 1 -> total 2.',
        cells: [
          { label: '0', value: '1' },
          { label: '1', value: '1', state: 'window' },
          { label: '2', value: '1', state: 'match', pointer: 'i' },
        ],
        auxLabel: 'PrefixSum -> Freq (count=2)',
        auxEntries: [
          { key: '0', value: '1' },
          { key: '1', value: '1 (hit!)', highlight: true },
          { key: '2', value: '1' },
          { key: '3', value: '1' },
        ],
        result: 'Return 2 (works with negatives unlike Sliding Window)',
      },
    ],
  },
  'dsa-longest-unique-window': {
    inputSummary: 's = "abcabcbb"',
    steps: [
      {
        caption: 'Expand R across unique chars a, b, c -> window [0..2] "abc", best = 3.',
        cells: [
          { value: 'a', state: 'window', pointer: 'L' },
          { value: 'b', state: 'window' },
          { value: 'c', state: 'window', pointer: 'R' },
          { value: 'a' },
          { value: 'b' },
          { value: 'c' },
        ],
        auxLabel: 'lastSeen Index Map',
        auxEntries: [
          { key: 'a', value: '0' },
          { key: 'b', value: '1' },
          { key: 'c', value: '2' },
          { key: 'best', value: '3', highlight: true },
        ],
      },
      {
        caption: 'R=3 reads duplicate "a" (lastSeen=0 >= L). Jump L = max(0, 0+1) = 1 -> O(1) shrink!',
        cells: [
          { value: 'a', state: 'discard' },
          { value: 'b', state: 'window', pointer: 'L' },
          { value: 'c', state: 'window' },
          { value: 'a', state: 'active', pointer: 'R' },
          { value: 'b' },
          { value: 'c' },
        ],
        auxLabel: 'lastSeen Index Map',
        auxEntries: [
          { key: 'a', value: '3 (moved L->1)', highlight: true },
          { key: 'b', value: '1' },
          { key: 'c', value: '2' },
          { key: 'best', value: '3' },
        ],
      },
      {
        caption: 'Continue to end: best unique length never drops below 3.',
        cells: [
          { value: 'a', state: 'match' },
          { value: 'b', state: 'match' },
          { value: 'c', state: 'match' },
          { value: 'a', state: 'discard' },
          { value: 'b', state: 'discard' },
          { value: 'c', state: 'discard' },
        ],
        auxLabel: 'Result Summary',
        auxEntries: [{ key: 'best', value: '3 ("abc")', highlight: true }],
        result: 'Return 3 in O(n) time without sorting',
      },
    ],
  },
  'dsa-top-k-frequent': {
    inputSummary: 'events = [ads, pay, ads, pay, ads, db], k = 2',
    steps: [
      {
        caption: 'Pass 1: Count frequencies in O(n) -> ads:3, pay:2, db:1.',
        cells: [
          { value: 'ads', state: 'window' },
          { value: 'pay', state: 'window' },
          { value: 'ads', state: 'window' },
          { value: 'pay', state: 'window' },
          { value: 'ads', state: 'window' },
          { value: 'db', state: 'window' },
        ],
        auxLabel: 'Frequency Map',
        auxEntries: [
          { key: 'ads', value: '3', highlight: true },
          { key: 'pay', value: '2' },
          { key: 'db', value: '1' },
        ],
      },
      {
        caption: 'Pass 2: Invert into buckets[freq] so sorting is avoided completely!',
        cells: [
          { label: 'freq=1', value: '[db]' },
          { label: 'freq=2', value: '[pay]', state: 'match' },
          { label: 'freq=3', value: '[ads]', state: 'match' },
          { label: 'freq=4..6', value: '[]', state: 'discard' },
        ],
        auxLabel: 'Top-Down Walk (k=2)',
        auxEntries: [
          { key: 'pop 1', value: 'ads (3)', highlight: true },
          { key: 'pop 2', value: 'pay (2)', highlight: true },
        ],
        result: 'Return ["ads", "pay"] in strict O(n) vs O(n log n) sort',
      },
    ],
  },
  'dsa-topo-dependencies': {
    inputSummary: '4 nodes: [0->1], [0->2], [1->3], [2->3]',
    steps: [
      {
        caption: 'Compute in-degrees. Seed BFS Queue with zero-dependency roots (only node 0).',
        cells: [
          { label: 'node 0', value: 'in=0', state: 'active', pointer: 'Q' },
          { label: 'node 1', value: 'in=1' },
          { label: 'node 2', value: 'in=1' },
          { label: 'node 3', value: 'in=2' },
        ],
        auxLabel: 'Kahn BFS Queue',
        auxEntries: [{ key: 'queue', value: '[0]', highlight: true }],
      },
      {
        caption: 'Pop 0 -> emit [0]. Decrement neighbors 1 and 2 to in=0 -> push both to Queue.',
        cells: [
          { label: 'node 0', value: 'done', state: 'match' },
          { label: 'node 1', value: 'in=0', state: 'active', pointer: 'Q' },
          { label: 'node 2', value: 'in=0', state: 'active', pointer: 'Q' },
          { label: 'node 3', value: 'in=2' },
        ],
        auxLabel: 'Emitted Order',
        auxEntries: [
          { key: 'order', value: '[0]' },
          { key: 'queue', value: '[1, 2]', highlight: true },
        ],
      },
      {
        caption: 'Pop 1, Pop 2 -> node 3 reaches in=0 -> emitted last! All 4 visited = acyclic.',
        cells: [
          { label: 'node 0', value: 'done', state: 'match' },
          { label: 'node 1', value: 'done', state: 'match' },
          { label: 'node 2', value: 'done', state: 'match' },
          { label: 'node 3', value: 'done', state: 'match' },
        ],
        auxLabel: 'Valid Build Order',
        auxEntries: [{ key: 'order', value: '[0, 1, 2, 3]', highlight: true }],
        result: 'order.length === N -> safe DAG (cycles return [])',
      },
    ],
  },
  'dsa-connected-clusters': {
    inputSummary: '3x4 AZ Outage Grid ("1" = down, "0" = healthy)',
    steps: [
      {
        caption: 'Scan row-major: find first "1" at (0,0). Increment clusters=1 and flood-fill neighbors.',
        cells: [
          { value: '1*', state: 'active', pointer: 'DFS' },
          { value: '1', state: 'window' },
          { value: '0', state: 'discard' },
          { value: '0', state: 'discard' },
        ],
        auxLabel: 'Cluster Counter',
        auxEntries: [
          { key: 'clusters', value: '1', highlight: true },
          { key: 'marked', value: '(0,0), (0,1)' },
        ],
      },
      {
        caption: 'Sink visited nodes to "0" (or Set) so shared outages are never double-counted.',
        cells: [
          { value: '0', state: 'match' },
          { value: '0', state: 'match' },
          { value: '0', state: 'discard' },
          { value: '1*', state: 'active', pointer: 'next' },
        ],
        auxLabel: 'Cluster Counter',
        auxEntries: [{ key: 'clusters', value: '2', highlight: true }],
        result: 'Each cell visited O(1) times -> O(M * N)',
      },
    ],
  },
  'dsa-lru-cache': {
    inputSummary: 'cap=2: put(1,1), put(2,2), get(1), put(3,3)',
    steps: [
      {
        caption: 'After put(1,1) & put(2,2): JS Map keeps insertion order (LRU=left, MRU=right).',
        cells: [
          { label: 'LRU', value: 'key 1' },
          { label: 'MRU', value: 'key 2', state: 'active' },
        ],
        auxLabel: 'Cache Size 2 / 2',
        auxEntries: [{ key: 'order', value: '[1 -> 2]' }],
      },
      {
        caption: 'get(1): delete(1) then set(1,1) refreshes key 1 to MRU tail in O(1)!',
        cells: [
          { label: 'LRU', value: 'key 2', state: 'discard' },
          { label: 'MRU', value: 'key 1', state: 'match', pointer: 'hit' },
        ],
        auxLabel: 'Cache Size 2 / 2',
        auxEntries: [{ key: 'order', value: '[2 -> 1]', highlight: true }],
      },
      {
        caption: 'put(3,3): over capacity -> evict keys().next().value (key 2!), insert key 3.',
        cells: [
          { label: 'LRU', value: 'key 1', state: 'window' },
          { label: 'MRU', value: 'key 3', state: 'match' },
        ],
        auxLabel: 'Evicted',
        auxEntries: [{ key: 'evict', value: 'key 2', highlight: true }],
        result: 'Strict O(1) get & put without slow array shifts',
      },
    ],
  },
  'dsa-merge-k-streams': {
    inputSummary: '[[1,4,5], [1,3,4], [2,6]]',
    steps: [
      {
        caption: 'Seed Min-Heap with the head element [val, listIdx, elemIdx] from each non-empty stream.',
        cells: [
          { label: 'S0', value: '1', state: 'active' },
          { label: 'S1', value: '1', state: 'window' },
          { label: 'S2', value: '2', state: 'window' },
        ],
        auxLabel: 'Min-Heap Top',
        auxEntries: [{ key: 'min', value: '1 (from S0)', highlight: true }],
      },
      {
        caption: 'Pop min 1 (S0), push next from S0 (val 4). Heap size never exceeds K streams!',
        cells: [
          { label: 'S0', value: '4' },
          { label: 'S1', value: '1', state: 'active' },
          { label: 'S2', value: '2' },
        ],
        auxLabel: 'Sorted Output',
        auxEntries: [{ key: 'out', value: '[1]', highlight: true }],
        result: 'Repeat until heap empty -> O(N log K) total',
      },
    ],
  },
  'dsa-token-bucket': {
    inputSummary: 'capacity=2, rate=1 tok/sec',
    steps: [
      {
        caption: 't=0s: Bucket starts full (2.0 tokens). Request uses 1 token -> 1.0 remains (ALLOW).',
        cells: [
          { label: 'Slot 1', value: 'USED', state: 'discard' },
          { label: 'Slot 2', value: 'TOKEN', state: 'match' },
        ],
        auxLabel: 'Tenant State',
        auxEntries: [
          { key: 'tokens', value: '1.0', highlight: true },
          { key: 'decision', value: 'true (ALLOW)' },
        ],
      },
      {
        caption: 't=0.1s burst 2x: consumes last token, then 0.1 tokens refilled < 1 -> REJECT 429!',
        cells: [
          { label: 'Slot 1', value: 'EMPTY', state: 'discard' },
          { label: 'Slot 2', value: 'EMPTY', state: 'discard' },
        ],
        auxLabel: 'Lazy Math Refill',
        auxEntries: [
          { key: 'tokens', value: '0.1 < 1.0' },
          { key: 'decision', value: 'false (429)', highlight: true },
        ],
        result: 'No background timers needed; compute delta lazily on request',
      },
    ],
  },
  'dsa-async-pool': {
    inputSummary: '4 connector tasks, concurrency = 2',
    steps: [
      {
        caption: 'Spawn 2 async worker loops sharing one atomic `nextIndex` cursor (not batch slicing!).',
        cells: [
          { label: 'Worker 1', value: 'Task 0', state: 'active' },
          { label: 'Worker 2', value: 'Task 1', state: 'active' },
          { label: 'Queued', value: 'Task 2' },
          { label: 'Queued', value: 'Task 3' },
        ],
        auxLabel: 'Cursor',
        auxEntries: [{ key: 'nextIdx', value: '2', highlight: true }],
      },
      {
        caption: 'Worker 2 finishes Task 1 quickly -> immediately pulls Task 2 while Worker 1 finishes 0.',
        cells: [
          { label: 'Worker 1', value: 'Task 0 (slow)', state: 'window' },
          { label: 'Worker 2', value: 'Task 2 (fast)', state: 'active' },
          { label: 'Done', value: 'results[1]', state: 'match' },
          { label: 'Queued', value: 'Task 3' },
        ],
        auxLabel: 'Results (Order Preserved)',
        auxEntries: [{ key: 'write idx', value: 'results[i] = val', highlight: true }],
        result: 'Max active workers <= limit at every millisecond',
      },
    ],
  },
  'dsa-coin-change': {
    inputSummary: 'coins = [1, 2, 5], amount = 5',
    steps: [
      {
        caption: 'Init dp[0] = 0 and dp[1..5] = Inf. Base unit fills shortest combos incrementally.',
        cells: [
          { label: '0', value: '0', state: 'match' },
          { label: '1', value: '1', state: 'window' },
          { label: '2', value: '1', state: 'window' },
          { label: '3', value: '2' },
          { label: '4', value: '2' },
          { label: '5', value: 'Inf', state: 'active', pointer: 'a' },
        ],
        auxLabel: 'Candidates for a=5',
        auxEntries: [
          { key: 'dp[5-1]+1', value: '3' },
          { key: 'dp[5-2]+1', value: '3' },
          { key: 'dp[5-5]+1', value: '1 (best!)', highlight: true },
        ],
        result: 'dp[5] = 1 coin (vs greedy trap on [1,3,4], target 6)',
      },
    ],
  },
  'dsa-word-break': {
    inputSummary: 's = "leetcode", dict = ["leet", "code"]',
    steps: [
      {
        caption: 'dp[0] = true. Scan split index j < i: when dp[0] is true and s[0..4]="leet" in Set -> dp[4]=true.',
        cells: [
          { label: 'dp[0]', value: 'T', state: 'match' },
          { label: 'dp[1..3]', value: 'F', state: 'discard' },
          { label: 'dp[4]', value: 'T ("leet")', state: 'active' },
          { label: 'dp[5..7]', value: 'F', state: 'discard' },
          { label: 'dp[8]', value: '?' },
        ],
        auxLabel: 'O(1) Set Lookup',
        auxEntries: [{ key: 'dict.has("leet")', value: 'true', highlight: true }],
      },
      {
        caption: 'At i = 8, j = 4 hits dp[4] = true AND dict.has("code") -> dp[8] = true!',
        cells: [
          { label: 'dp[0]', value: 'T', state: 'match' },
          { label: 'dp[4]', value: 'T', state: 'match' },
          { label: 'dp[8]', value: 'T ("code")', state: 'match' },
        ],
        auxLabel: 'Memoized Prefix Splits',
        auxEntries: [{ key: 'dp[s.length]', value: 'true', highlight: true }],
        result: 'Avoids exponential O(2^n) backtracking retries',
      },
    ],
  },
};

interface DsaStepVisualizerProps {
  problemId: string;
}

export function DsaStepVisualizer({ problemId }: DsaStepVisualizerProps) {
  const shouldReduceMotion = useReducedMotion();
  const spec = TRACE_SPECS[problemId] ?? TRACE_SPECS['dsa-two-sum'];
  const [stepIdx, setStepIdx] = useState(0);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    setStepIdx(0);
    setPlaying(false);
  }, [problemId]);

  useEffect(() => {
    if (!playing) return;
    const timer = window.setInterval(() => {
      setStepIdx((prev) => {
        if (prev + 1 >= spec.steps.length) {
          setPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, 1150);
    return () => window.clearInterval(timer);
  }, [playing, spec.steps.length]);

  const activeStep = spec.steps[Math.min(stepIdx, spec.steps.length - 1)];

  const cellStyle = (state?: TraceCell['state']) => {
    if (state === 'match') {
      return 'bg-[var(--state-verified-soft)] border-[var(--state-verified)] text-[var(--ink-primary)]';
    }
    if (state === 'active') {
      return 'bg-[var(--accent-cobalt-soft)] border-[var(--accent-cobalt)] text-[var(--ink-primary)] ring-2 ring-[var(--accent-cobalt)]/20';
    }
    if (state === 'window') {
      return 'bg-[var(--bg-folio)] border-[var(--line-strong)] text-[var(--ink-primary)]';
    }
    if (state === 'discard') {
      return 'bg-[var(--bg-recess)] border-[var(--line-hairline)] text-[var(--ink-muted)] opacity-60';
    }
    return 'bg-[var(--bg-folio)] border-[var(--line-hairline)] text-[var(--ink-primary)]';
  };

  return (
    <div className="p-3.5 sm:p-4 rounded-[6px] border border-[var(--line-hairline)] bg-[var(--bg-desk)] space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="font-mono-data text-[11px] font-semibold text-[var(--accent-cobalt)] uppercase tracking-[0.05em]">
            Interactive Dry-Run Trace · Step {stepIdx + 1} / {spec.steps.length}
          </span>
          <div className="font-mono-data text-[12px] text-[var(--ink-secondary)] mt-0.5">
            {spec.inputSummary}
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              setPlaying(false);
              setStepIdx(0);
            }}
            aria-label="Reset trace"
            className="btn-tactile p-1.5 rounded-[4px] border border-[var(--line-hairline)] bg-[var(--bg-folio)] text-[var(--ink-secondary)] cursor-pointer"
          >
            <ArrowCounterClockwise size={13} />
          </button>
          <button
            type="button"
            disabled={stepIdx === 0}
            onClick={() => {
              setPlaying(false);
              setStepIdx((p) => Math.max(0, p - 1));
            }}
            aria-label="Previous trace step"
            className="btn-tactile p-1.5 rounded-[4px] border border-[var(--line-hairline)] bg-[var(--bg-folio)] text-[var(--ink-primary)] disabled:opacity-40 cursor-pointer"
          >
            <CaretLeft size={13} weight="bold" />
          </button>
          <button
            type="button"
            onClick={() => {
              if (stepIdx >= spec.steps.length - 1) setStepIdx(0);
              setPlaying((p) => !p);
            }}
            className="btn-tactile px-2.5 py-1 rounded-[4px] text-[11.5px] font-medium bg-[var(--bg-ink)] text-[var(--ink-on-dark)] inline-flex items-center gap-1 cursor-pointer"
          >
            {playing ? <Pause size={12} weight="fill" /> : <Play size={12} weight="fill" />}
            <span>{playing ? 'Pause' : 'Play'}</span>
          </button>
          <button
            type="button"
            disabled={stepIdx >= spec.steps.length - 1}
            onClick={() => {
              setPlaying(false);
              setStepIdx((p) => Math.min(spec.steps.length - 1, p + 1));
            }}
            aria-label="Next trace step"
            className="btn-tactile p-1.5 rounded-[4px] border border-[var(--line-hairline)] bg-[var(--bg-folio)] text-[var(--ink-primary)] disabled:opacity-40 cursor-pointer"
          >
            <CaretRight size={13} weight="bold" />
          </button>
        </div>
      </div>

      {/* Live Sequence Strip + Aux State Box */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-stretch">
        <div className="md:col-span-7 flex flex-wrap items-end gap-2 pt-2">
          {activeStep.cells.map((cell, idx) => (
            <motion.div
              key={`${problemId}-${stepIdx}-${idx}`}
              initial={shouldReduceMotion ? false : { opacity: 0.7, y: 3 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.16, ease: [0.23, 1, 0.32, 1] }}
              className="flex flex-col items-center gap-1"
            >
              {cell.pointer ? (
                <span className="font-mono-data text-[10px] font-bold px-1.5 py-0.5 rounded-[3px] bg-[var(--accent-cobalt)] text-white leading-none">
                  {cell.pointer}
                </span>
              ) : (
                <span className="h-[14px]" />
              )}
              <div
                className={`min-w-[46px] px-2.5 py-1.5 rounded-[5px] border text-center font-mono-data text-[12.5px] font-semibold transition-colors ${cellStyle(cell.state)}`}
              >
                {cell.value}
              </div>
              {cell.label && (
                <span className="font-mono-data text-[10px] text-[var(--ink-muted)]">
                  {cell.label}
                </span>
              )}
            </motion.div>
          ))}
        </div>

        <div className="md:col-span-5 p-2.5 rounded-[5px] bg-[var(--bg-folio)] border border-[var(--line-hairline)] space-y-1.5">
          <div className="font-mono-data text-[10.5px] font-semibold text-[var(--ink-muted)] uppercase">
            {activeStep.auxLabel}
          </div>
          <div className="flex flex-wrap gap-1.5">
            {activeStep.auxEntries.map((entry) => (
              <span
                key={`${entry.key}-${entry.value}`}
                className={`px-2 py-0.5 rounded-[4px] font-mono-data text-[11px] border ${
                  entry.highlight
                    ? 'bg-[var(--accent-cobalt-soft)] border-[var(--accent-cobalt)]/35 text-[var(--accent-cobalt)] font-semibold'
                    : 'bg-[var(--bg-desk)] border-[var(--line-hairline)] text-[var(--ink-primary)]'
                }`}
              >
                {entry.key}: {entry.value}
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className="text-[12.5px] text-[var(--ink-primary)] flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-[var(--line-hairline)]">
        <span>{activeStep.caption}</span>
        {activeStep.result && (
          <span className="font-mono-data text-[11.5px] font-semibold text-[var(--state-verified)]">
            {activeStep.result}
          </span>
        )}
      </div>
    </div>
  );
}
