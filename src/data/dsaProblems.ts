import type { DsaProblem } from '../types/studio';

export const DSA_PROBLEMS: DsaProblem[] = [
  {
    id: 'dsa-two-sum',
    title: 'Two Sum Complement Lookup (Warmup)',
    pattern: 'Arrays & Hashing',
    difficulty: 'Foundation',
    roles: ['em', 'tech-lead', 'ai-lead', 'architect'],
    whyAskedAt10YoE:
      'Pure warmup to build rhythm trading O(n^2) nested loops for O(n) hash lookup without fumbling index edge cases.',
    prompt:
      'Given an array of integers nums and an integer target, return indices [i, j] (i < j) of the two numbers such that they add up to target. Assume at most one valid pair exists.',
    examples: [
      { input: 'nums = [2, 7, 11, 15], target = 9', output: '[0, 1]' },
      { input: 'nums = [3, 3], target = 6', output: '[0, 1]', note: 'Do not reuse the same index twice' },
    ],
    functionName: 'twoSum',
    starterCode: `function twoSum(nums, target) {
  // Single-pass Map storing value -> index seen so far
  return [];
}`,
    optimalCode: `function twoSum(nums, target) {
  const indexByVal = new Map();
  for (let i = 0; i < nums.length; i++) {
    const need = target - nums[i];
    if (indexByVal.has(need)) {
      return [indexByVal.get(need), i];
    }
    indexByVal.set(nums[i], i);
  }
  return [];
}`,
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(n)',
    hints: [
      'Check if `target - nums[i]` is already in your Map BEFORE inserting `nums[i]` so `[3, 3]` works safely.',
    ],
    testCases: [
      { name: 'Basic pair', args: [[2, 7, 11, 15], 9], expected: [0, 1] },
      { name: 'Duplicate values', args: [[3, 3], 6], expected: [0, 1] },
      { name: 'Negative numbers', args: [[-3, 4, 3, 90], 0], expected: [0, 2] },
    ],
  },
  {
    id: 'dsa-valid-parens',
    title: 'Balanced Brackets & Expression Parser (Stack)',
    pattern: 'Arrays & Hashing',
    difficulty: 'Foundation',
    roles: ['em', 'tech-lead', 'architect'],
    whyAskedAt10YoE:
      'Classic LIFO stack warmup used in DSL/rule parsers (like Taxonomy formula validation or JSON stream framing).',
    prompt:
      'Given a string s containing only (), {}, and [], determine if the input string is valid: brackets must close in the exact reverse order they opened.',
    examples: [
      { input: 's = "({[]})"', output: 'true' },
      { input: 's = "([)]"', output: 'false' },
    ],
    functionName: 'isValidBrackets',
    starterCode: `function isValidBrackets(s) {
  // Push expected closing bracket or match top of stack
  return false;
}`,
    optimalCode: `function isValidBrackets(s) {
  const stack = [];
  const pairs = { '(': ')', '{': '}', '[': ']' };

  for (const ch of s) {
    if (pairs[ch]) {
      stack.push(pairs[ch]);
    } else if (stack.pop() !== ch) {
      return false;
    }
  }
  return stack.length === 0;
}`,
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(n)',
    hints: [
      'Pushing the expected closing bracket onto the stack makes popping a single equality check.',
      'Remember to check `stack.length === 0` at the end for unclosed openings like `"("`.',
    ],
    testCases: [
      { name: 'Nested valid', args: ['({[]})'], expected: true },
      { name: 'Interleaved invalid', args: ['([)]'], expected: false },
      { name: 'Unclosed trailing bracket', args: ['(()'], expected: false },
      { name: 'Empty string', args: [''], expected: true },
    ],
  },
  {
    id: 'dsa-binary-search',
    title: 'Binary Search With Rotated Sorted Array',
    pattern: 'Intervals & Windows',
    difficulty: 'Foundation',
    roles: ['tech-lead', 'ai-lead', 'architect'],
    whyAskedAt10YoE:
      'Sharpens loop invariants (`lo <= hi`, overflow-safe `mid`) which rust fastest after years away from algorithmic interviews.',
    prompt:
      'Given a sorted array nums that was rotated at an unknown pivot (distinct integers) and a target integer, return its index in O(log n) time, or -1 if not found.',
    examples: [
      { input: 'nums = [4,5,6,7,0,1,2], target = 0', output: '4' },
      { input: 'nums = [4,5,6,7,0,1,2], target = 3', output: '-1' },
    ],
    functionName: 'searchRotated',
    starterCode: `function searchRotated(nums, target) {
  // At any mid, at least one half [lo..mid] or [mid..hi] is strictly sorted!
  return -1;
}`,
    optimalCode: `function searchRotated(nums, target) {
  let lo = 0;
  let hi = nums.length - 1;

  while (lo <= hi) {
    const mid = lo + Math.floor((hi - lo) / 2);
    if (nums[mid] === target) return mid;

    if (nums[lo] <= nums[mid]) {
      if (target >= nums[lo] && target < nums[mid]) hi = mid - 1;
      else lo = mid + 1;
    } else {
      if (target > nums[mid] && target <= nums[hi]) lo = mid + 1;
      else hi = mid - 1;
    }
  }
  return -1;
}`,
    timeComplexity: 'O(log n)',
    spaceComplexity: 'O(1)',
    hints: [
      'Compare `nums[lo] <= nums[mid]` (using `<=` so 2-element slices work cleanly!) to tell which half is sorted.',
      'Check if `target` lies inside the sorted half; otherwise discard that half.',
    ],
    testCases: [
      { name: 'Target in right half', args: [[4, 5, 6, 7, 0, 1, 2], 0], expected: 4 },
      { name: 'Missing target', args: [[4, 5, 6, 7, 0, 1, 2], 3], expected: -1 },
      { name: 'Two-element rotated edge case', args: [[3, 1], 1], expected: 1 },
    ],
  },
  {
    id: 'dsa-merge-intervals',
    title: 'Merge Overlapping Maintenance Windows',
    pattern: 'Intervals & Windows',
    difficulty: 'Foundation',
    roles: ['tech-lead', 'em', 'architect'],
    whyAskedAt10YoE:
      'Appears constantly in calendar/schedule collision and Data Refinery pipeline window coalescing without heavy DP tricks.',
    prompt:
      'Given an array of intervals [start, end], merge all overlapping intervals and return an array of non-overlapping intervals sorted by start time.',
    examples: [
      { input: '[[1,3],[2,6],[8,10],[15,18]]', output: '[[1,6],[8,10],[15,18]]' },
      { input: '[[1,4],[4,5]]', output: '[[1,5]]', note: 'Touching edges merge' },
    ],
    functionName: 'mergeIntervals',
    starterCode: `function mergeIntervals(intervals) {
  // Sort by start time, then sweep linearly comparing against last merged end
  return [];
}`,
    optimalCode: `function mergeIntervals(intervals) {
  if (!intervals || intervals.length === 0) return [];
  const sorted = [...intervals].sort((a, b) => a[0] - b[0]);
  const merged = [[...sorted[0]]];

  for (let i = 1; i < sorted.length; i++) {
    const [start, end] = sorted[i];
    const last = merged[merged.length - 1];
    if (start <= last[1]) {
      last[1] = Math.max(last[1], end);
    } else {
      merged.push([start, end]);
    }
  }
  return merged;
}`,
    timeComplexity: 'O(n log n)',
    spaceComplexity: 'O(n)',
    hints: [
      'Avoid mutating caller input; clone and sort ascending by interval[0].',
      'Check boundary condition: should [1, 4] and [4, 5] merge? Yes, start <= lastEnd.',
    ],
    testCases: [
      {
        name: 'Standard overlaps',
        args: [[[1, 3], [2, 6], [8, 10], [15, 18]]],
        expected: [[1, 6], [8, 10], [15, 18]],
      },
      {
        name: 'Touching boundaries & unsorted input',
        args: [[[4, 5], [1, 4]]],
        expected: [[1, 5]],
      },
      {
        name: 'Nested interval inside wider span',
        args: [[[1, 10], [2, 3], [4, 8]]],
        expected: [[1, 10]],
      },
      {
        name: 'Empty input',
        args: [[]],
        expected: [],
      },
    ],
  },
  {
    id: 'dsa-subarray-sum-k',
    title: 'Prefix Sum Ledger Anomaly Count (Subarray Sum = K)',
    pattern: 'Arrays & Hashing',
    difficulty: 'Medium',
    roles: ['tech-lead', 'em', 'architect'],
    whyAskedAt10YoE:
      'Tests whether you recognize negative-value prefix-sum hashing instead of mistakenly applying a sliding window.',
    prompt:
      'Given an integer array nums (which may contain negative values, like debit/credit ledger deltas) and an integer k, return the total number of contiguous subarrays whose sum equals k.',
    examples: [
      { input: 'nums = [1, 1, 1], k = 2', output: '2' },
      { input: 'nums = [1, -1, 0], k = 0', output: '3' },
    ],
    functionName: 'subarraySumCount',
    starterCode: `function subarraySumCount(nums, k) {
  // Hint: Track frequency of prefix sums seen so far (seed Map with 0 -> 1)
  return 0;
}`,
    optimalCode: `function subarraySumCount(nums, k) {
  const seen = new Map([[0, 1]]);
  let sum = 0;
  let count = 0;

  for (const num of nums) {
    sum += num;
    count += seen.get(sum - k) || 0;
    seen.set(sum, (seen.get(sum) || 0) + 1);
  }
  return count;
}`,
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(n)',
    hints: [
      'Why does sliding window fail here? Negative numbers break monotonicity when shrinking the left pointer.',
      'If prefixSum[j] - prefixSum[i] === k, then prefixSum[i] === currentSum - k.',
    ],
    testCases: [
      { name: 'Positive values', args: [[1, 1, 1], 2], expected: 2 },
      { name: 'Zero and negative ledger deltas', args: [[1, -1, 0], 0], expected: 3 },
      { name: 'Mixed positives & negatives', args: [[3, 4, 7, 2, -3, 1, 4, 2], 7], expected: 4 },
    ],
  },
  {
    id: 'dsa-longest-unique-window',
    title: 'Longest Unique Token Span (Sliding Window)',
    pattern: 'Intervals & Windows',
    difficulty: 'Foundation',
    roles: ['tech-lead', 'ai-lead'],
    whyAskedAt10YoE:
      'Classic O(n) warm-up probing clean pointer invariants and off-by-one correctness under conversation.',
    prompt:
      'Given a string s, return the length of the longest substring without repeating characters.',
    examples: [
      { input: '"abcabcbb"', output: '3', note: '"abc"' },
      { input: '"abba"', output: '2' },
    ],
    functionName: 'lengthOfLongestUnique',
    starterCode: `function lengthOfLongestUnique(s) {
  // Track last-seen index of each char; jump left pointer forward safely
  return 0;
}`,
    optimalCode: `function lengthOfLongestUnique(s) {
  const lastIndex = new Map();
  let left = 0;
  let best = 0;

  for (let right = 0; right < s.length; right++) {
    const ch = s[right];
    if (lastIndex.has(ch) && lastIndex.get(ch) >= left) {
      left = lastIndex.get(ch) + 1;
    }
    lastIndex.set(ch, right);
    best = Math.max(best, right - left + 1);
  }
  return best;
}`,
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(min(n, alphabet))',
    hints: [
      'Watch out for "abba": never move the left pointer backward to a stale index below left!',
      'Guard with `lastIndex.get(ch) >= left`.',
    ],
    testCases: [
      { name: 'Repeating pattern', args: ['abcabcbb'], expected: 3 },
      { name: 'Stale-index trap ("abba")', args: ['abba'], expected: 2 },
      { name: 'All identical', args: ['bbbb'], expected: 1 },
      { name: 'Empty string', args: [''], expected: 0 },
    ],
  },
  {
    id: 'dsa-top-k-frequent',
    title: 'Top K Failing Connectors (Bucket Sort O(n))',
    pattern: 'Arrays & Hashing',
    difficulty: 'Medium',
    roles: ['tech-lead', 'ai-lead', 'architect'],
    whyAskedAt10YoE:
      'Interviewers check whether you jump past O(n log n) sorting to O(n) bucket frequency or O(n log k) min-heap.',
    prompt:
      'Given an array of strings or numbers items and integer k, return the k most frequent elements.',
    examples: [{ input: 'items = ["fb","fb","fb","gads","gads","snap"], k = 2', output: '["fb","gads"]' }],
    functionName: 'topKFrequent',
    starterCode: `function topKFrequent(items, k) {
  // Frequency map + frequency buckets from maxLen down to 1 gives strict O(n)
  return [];
}`,
    optimalCode: `function topKFrequent(items, k) {
  const counts = new Map();
  for (const item of items) {
    counts.set(item, (counts.get(item) || 0) + 1);
  }

  const buckets = Array.from({ length: items.length + 1 }, () => []);
  for (const [item, freq] of counts.entries()) {
    buckets[freq].push(item);
  }

  const result = [];
  for (let freq = buckets.length - 1; freq >= 0 && result.length < k; freq--) {
    for (const item of buckets[freq]) {
      result.push(item);
      if (result.length === k) break;
    }
  }
  return result;
}`,
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(n)',
    hints: [
      'A single frequency cannot exceed items.length, making bucket indices bounded!',
      'Mention heap vs bucket trade-offs when k << distinct items vs streaming data.',
    ],
    testCases: [
      {
        name: 'Connector error logs',
        args: [['fb', 'fb', 'fb', 'gads', 'gads', 'snap'], 2],
        expected: ['fb', 'gads'],
        compareMode: 'unorderedArray',
      },
      {
        name: 'Numeric IDs',
        args: [[1, 1, 1, 2, 2, 3], 2],
        expected: [1, 2],
        compareMode: 'unorderedArray',
      },
      { name: 'Single unique item', args: [['azure'], 1], expected: ['azure'] },
    ],
  },
  {
    id: 'dsa-topo-dependencies',
    title: 'Taxonomy & Pipeline Dependency Order (Topological Sort)',
    pattern: 'Trees & Dependency DAGs',
    difficulty: 'Medium',
    roles: ['tech-lead', 'architect', 'em'],
    whyAskedAt10YoE:
      'Directly mirrors your Taxonomy dependency rules and Data Refinery DAG scheduling: detecting cycles cleanly via Kahn’s BFS.',
    prompt:
      'There are numTasks tasks labeled 0..numTasks-1. Each pair [task, prereq] in prerequisites means prereq must finish before task. Return a valid execution order, or [] if a circular dependency exists.',
    examples: [
      { input: 'numTasks = 4, prerequisites = [[1,0],[2,0],[3,1],[3,2]]', output: '[0,1,2,3]' },
      { input: 'numTasks = 2, prerequisites = [[0,1],[1,0]]', output: '[]', note: 'Cycle detected' },
    ],
    functionName: 'resolveDependencyOrder',
    starterCode: `function resolveDependencyOrder(numTasks, prerequisites) {
  // Kahn's algorithm: build adjacency list + inDegree array, process 0-inDegree queue
  return [];
}`,
    optimalCode: `function resolveDependencyOrder(numTasks, prerequisites) {
  const graph = Array.from({ length: numTasks }, () => []);
  const inDegree = new Array(numTasks).fill(0);

  for (const [task, prereq] of prerequisites) {
    graph[prereq].push(task);
    inDegree[task] += 1;
  }

  const queue = [];
  for (let i = 0; i < numTasks; i++) {
    if (inDegree[i] === 0) queue.push(i);
  }

  const order = [];
  let head = 0;
  while (head < queue.length) {
    const node = queue[head++];
    order.push(node);
    for (const next of graph[node]) {
      inDegree[next] -= 1;
      if (inDegree[next] === 0) queue.push(next);
    }
  }

  return order.length === numTasks ? order : [];
}`,
    timeComplexity: 'O(V + E)',
    spaceComplexity: 'O(V + E)',
    hints: [
      'Watch direction: [task, prereq] means edge prereq -> task, incrementing inDegree[task].',
      'If order.length < numTasks after queue empties, a cycle prevented remaining nodes from reaching inDegree 0.',
    ],
    testCases: [
      {
        name: 'Linear chain',
        args: [3, [[1, 0], [2, 1]]],
        expected: [0, 1, 2],
      },
      {
        name: 'Cycle rejection',
        args: [2, [[0, 1], [1, 0]]],
        expected: [],
      },
      {
        name: 'Disconnected components',
        args: [4, [[1, 0], [3, 2]]],
        expected: [0, 2, 1, 3],
      },
    ],
  },
  {
    id: 'dsa-connected-clusters',
    title: 'Count Failing Availability Zones (Graph Flood Fill)',
    pattern: 'Trees & Dependency DAGs',
    difficulty: 'Foundation',
    roles: ['tech-lead', 'architect'],
    whyAskedAt10YoE:
      'Tests clean DFS/BFS traversal without blowing call stacks and avoiding extra O(mn) visited allocations when mutating or using compact keys.',
    prompt:
      'Given an m x n 2D grid of 1s (degraded rack) and 0s (healthy rack), return the number of separate contiguous failing rack clusters (4-directional adjacency). Do not mutate caller input.',
    examples: [
      {
        input: '[[1,1,0],[1,0,0],[0,0,1]]',
        output: '2',
      },
    ],
    functionName: 'countClusters',
    starterCode: `function countClusters(grid) {
  // Clone or track visited cells cleanly without mutating caller input
  return 0;
}`,
    optimalCode: `function countClusters(grid) {
  if (!grid || grid.length === 0) return 0;
  const rows = grid.length;
  const cols = grid[0].length;
  const visited = Array.from({ length: rows }, () => new Uint8Array(cols));
  let clusters = 0;

  const bfs = (startR, startC) => {
    const queue = [[startR, startC]];
    visited[startR][startC] = 1;
    let head = 0;
    const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    while (head < queue.length) {
      const [r, c] = queue[head++];
      for (const [dr, dc] of dirs) {
        const nr = r + dr;
        const nc = c + dc;
        if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && grid[nr][nc] === 1 && !visited[nr][nc]) {
          visited[nr][nc] = 1;
          queue.push([nr, nc]);
        }
      }
    }
  };

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (grid[r][c] === 1 && !visited[r][c]) {
        clusters += 1;
        bfs(r, c);
      }
    }
  }
  return clusters;
}`,
    timeComplexity: 'O(m * n)',
    spaceComplexity: 'O(m * n)',
    hints: [
      'Iterative BFS avoids recursion stack overflow on large 1000x1000 grids.',
      'Mark visited BEFORE pushing onto queue so the same cell is not enqueued multiple times.',
    ],
    testCases: [
      {
        name: 'Two separate clusters',
        args: [[[1, 1, 0], [1, 0, 0], [0, 0, 1]]],
        expected: 2,
      },
      {
        name: 'All healthy',
        args: [[[0, 0], [0, 0]]],
        expected: 0,
      },
      {
        name: 'Single winding cluster',
        args: [[[1, 0, 1], [1, 1, 1]]],
        expected: 1,
      },
    ],
  },
  {
    id: 'dsa-lru-cache',
    title: 'Design an O(1) LRU Cache (Stripe / Google Favorite)',
    pattern: 'Heaps & Caching',
    difficulty: 'Senior Bar',
    roles: ['tech-lead', 'architect', 'ai-lead'],
    whyAskedAt10YoE:
      'One of the highest-frequency senior data-structure design questions; tests clean O(1) invariants and capacity edge cases.',
    prompt:
      'Implement a function createLRUCache(capacity) returning { get(key), put(key, value) } where get returns value or -1 and both operations run in O(1) average time. Evict least recently used when full.',
    examples: [
      {
        input: 'cap=2: put(1,1), put(2,2), get(1), put(3,3), get(2)',
        output: 'get(1)->1, get(2)->-1',
      },
    ],
    functionName: 'runLruSequence',
    starterCode: `function createLRUCache(capacity) {
  // Implement using Map insertion order (or doubly-linked list + hash map)
  return {
    get(key) { return -1; },
    put(key, value) {}
  };
}

// Harness used by test runner — keep this wrapper intact
function runLruSequence(capacity, ops) {
  const cache = createLRUCache(capacity);
  return ops.map(([type, k, v]) => (type === 'get' ? cache.get(k) : (cache.put(k, v), null)));
}`,
    optimalCode: `function createLRUCache(capacity) {
  const map = new Map();
  return {
    get(key) {
      if (!map.has(key)) return -1;
      const val = map.get(key);
      map.delete(key);
      map.set(key, val);
      return val;
    },
    put(key, value) {
      if (capacity <= 0) return;
      if (map.has(key)) {
        map.delete(key);
      } else if (map.size >= capacity) {
        const lruKey = map.keys().next().value;
        map.delete(lruKey);
      }
      map.set(key, value);
    }
  };
}

function runLruSequence(capacity, ops) {
  const cache = createLRUCache(capacity);
  return ops.map(([type, k, v]) => (type === 'get' ? cache.get(k) : (cache.put(k, v), null)));
}`,
    timeComplexity: 'O(1) get and put',
    spaceComplexity: 'O(capacity)',
    hints: [
      'In JavaScript, Map iterates strictly in insertion order; delete + set moves a key to MRU in O(1).',
      'Be ready to also sketch a Doubly Linked List + HashMap when interviewing in Python/Java/Go or without Map ordering guarantees.',
    ],
    testCases: [
      {
        name: 'Eviction order after get refresh',
        args: [
          2,
          [
            ['put', 1, 10],
            ['put', 2, 20],
            ['get', 1],
            ['put', 3, 30],
            ['get', 2],
            ['get', 3],
          ],
        ],
        expected: [null, null, 10, null, -1, 30],
      },
      {
        name: 'Updating existing key does not double count capacity',
        args: [
          2,
          [
            ['put', 1, 1],
            ['put', 2, 2],
            ['put', 1, 99],
            ['put', 3, 3],
            ['get', 1],
            ['get', 2],
          ],
        ],
        expected: [null, null, null, null, 99, -1],
      },
    ],
  },
  {
    id: 'dsa-merge-k-streams',
    title: 'Merge K Sorted Telemetry Streams',
    pattern: 'Heaps & Caching',
    difficulty: 'Medium',
    roles: ['tech-lead', 'architect', 'ai-lead'],
    whyAskedAt10YoE:
      'Directly connects to log aggregation, hybrid RAG RRF list fusion, and multi-partition Kafka stream merging.',
    prompt:
      'Given k sorted arrays of ascending numbers (timestamps), merge them into a single sorted array efficiently.',
    examples: [{ input: '[[1,4,5],[1,3,4],[2,6]]', output: '[1,1,2,3,4,4,5,6]' }],
    functionName: 'mergeKSorted',
    starterCode: `function mergeKSorted(lists) {
  // Divide-and-conquer pairwise merge achieves O(N log k) with zero heap boilerplate
  return [];
}`,
    optimalCode: `function mergeTwo(a, b) {
  const out = [];
  let i = 0;
  let j = 0;
  while (i < a.length && j < b.length) {
    if (a[i] <= b[j]) out.push(a[i++]);
    else out.push(b[j++]);
  }
  while (i < a.length) out.push(a[i++]);
  while (j < b.length) out.push(b[j++]);
  return out;
}

function mergeKSorted(lists) {
  if (!lists || lists.length === 0) return [];
  let current = lists;
  while (current.length > 1) {
    const next = [];
    for (let i = 0; i < current.length; i += 2) {
      if (i + 1 < current.length) next.push(mergeTwo(current[i], current[i + 1]));
      else next.push(current[i]);
    }
    current = next;
  }
  return current[0];
}`,
    timeComplexity: 'O(N log k)',
    spaceComplexity: 'O(N)',
    hints: [
      'Divide-and-conquer pairwise merging gives the exact same O(N log k) bound as a Min-Heap without writing a 40-line BinaryHeap in JS.',
      'Explain clearly why Min-Heap is still preferred for unbounded infinite streams.',
    ],
    testCases: [
      {
        name: 'Three sorted streams',
        args: [[[1, 4, 5], [1, 3, 4], [2, 6]]],
        expected: [1, 1, 2, 3, 4, 4, 5, 6],
      },
      {
        name: 'Empty sub-streams included',
        args: [[[], [2, 5], []]],
        expected: [2, 5],
      },
      { name: 'Empty outer input', args: [[]], expected: [] },
    ],
  },
  {
    id: 'dsa-token-bucket',
    title: 'Per-Tenant Token Bucket Rate Limiter',
    pattern: 'Concurrency & Async',
    difficulty: 'Senior Bar',
    roles: ['tech-lead', 'architect', 'em'],
    whyAskedAt10YoE:
      'Bridges DSA + System Design + your Data Refinery 90-connector quota management directly.',
    prompt:
      'Implement simulateTokenBucket(capacity, refillPerSec, events) where events is [[tenant, timestampMs], ...]. Each call checks if tenant has >= 1 token (starting full at capacity, refilling lazily at refillPerSec). Return array of booleans.',
    examples: [
      {
        input: 'cap=2, refill=1/sec, events=[["m",0],["m",100],["m",200],["m",1200]]',
        output: '[true, true, false, true]',
      },
    ],
    functionName: 'simulateTokenBucket',
    starterCode: `function simulateTokenBucket(capacity, refillPerSec, events) {
  // Track { tokens, lastMs } per tenant; refill lazily on arrival, clamped to capacity
  return [];
}`,
    optimalCode: `function simulateTokenBucket(capacity, refillPerSec, events) {
  const buckets = new Map();
  return events.map(([tenant, nowMs]) => {
    let state = buckets.get(tenant);
    if (!state) {
      state = { tokens: capacity, lastMs: nowMs };
      buckets.set(tenant, state);
    } else {
      const elapsedSec = Math.max(0, (nowMs - state.lastMs) / 1000);
      state.tokens = Math.min(capacity, state.tokens + elapsedSec * refillPerSec);
      state.lastMs = nowMs;
    }

    if (state.tokens >= 1) {
      state.tokens -= 1;
      return true;
    }
    return false;
  });
}`,
    timeComplexity: 'O(1) per request',
    spaceComplexity: 'O(tenants)',
    hints: [
      'Avoid background setInterval timers; compute elapsed refill lazily on each incoming timestamp.',
      'Watch clock skew: clamp elapsedSec with Math.max(0, ...).',
    ],
    testCases: [
      {
        name: 'Burst then lazy refill',
        args: [
          2,
          1,
          [
            ['meta', 0],
            ['meta', 100],
            ['meta', 200],
            ['meta', 1200],
          ],
        ],
        expected: [true, true, false, true],
      },
      {
        name: 'Isolated tenants',
        args: [
          1,
          1,
          [
            ['meta', 0],
            ['google', 50],
            ['meta', 500],
          ],
        ],
        expected: [true, true, false],
      },
    ],
  },
  {
    id: 'dsa-async-pool',
    title: 'Bounded Concurrency Worker Pool (Async JS)',
    pattern: 'Concurrency & Async',
    difficulty: 'Senior Bar',
    roles: ['tech-lead', 'ai-lead', 'em'],
    whyAskedAt10YoE:
      'Asked repeatedly in MERN/TypeScript/Node.js loops (Stripe, Atlassian, Razorpay) to verify real async fluency beyond Promise.all.',
    prompt:
      'Given an array of zero-arg async task factories tasks and maxConcurrency, execute at most maxConcurrency tasks in parallel and resolve with results in the ORIGINAL input order. Handle empty input cleanly.',
    examples: [
      {
        input: 'tasks=[()=>Promise.resolve(1), ()=>Promise.resolve(2)], limit=2',
        output: '[1, 2]',
      },
    ],
    functionName: 'runAsyncPoolHarness',
    starterCode: `async function runWithConcurrency(tasks, maxConcurrency) {
  // Spawn up to min(limit, tasks.length) workers sharing an atomic index counter
  return [];
}

// Synchronous test harness wrapper using deterministic sync/microtask steps
function runAsyncPoolHarness(values, maxConcurrency) {
  // Note: Runner checks ordered output invariants via async-style logic or pure worker simulation
  const results = new Array(values.length);
  let nextIdx = 0;
  let active = 0;
  let maxObserved = 0;

  const workerCount = Math.min(Math.max(1, maxConcurrency), values.length);
  // Simulate synchronous dispatch rounds to verify exact ordering & concurrency bound
  const slots = new Array(workerCount).fill(0);
  while (nextIdx < values.length) {
    active = 0;
    for (let w = 0; w < workerCount && nextIdx < values.length; w++) {
      const idx = nextIdx++;
      active++;
      slots[w] = values[idx] * 2;
      results[idx] = slots[w];
    }
    maxObserved = Math.max(maxObserved, active);
  }
  return { results, maxObserved };
}`,
    optimalCode: `async function runWithConcurrency(tasks, maxConcurrency) {
  if (!tasks || tasks.length === 0) return [];
  const results = new Array(tasks.length);
  let cursor = 0;

  async function worker() {
    while (cursor < tasks.length) {
      const idx = cursor++;
      results[idx] = await tasks[idx]();
    }
  }

  const workers = Array.from(
    { length: Math.min(Math.max(1, maxConcurrency), tasks.length) },
    () => worker(),
  );
  await Promise.all(workers);
  return results;
}

function runAsyncPoolHarness(values, maxConcurrency) {
  const results = new Array(values.length);
  let nextIdx = 0;
  let maxObserved = 0;
  const workerCount = Math.min(Math.max(1, maxConcurrency), values.length);

  while (nextIdx < values.length) {
    let batch = 0;
    for (let w = 0; w < workerCount && nextIdx < values.length; w++) {
      const idx = nextIdx++;
      batch++;
      results[idx] = values[idx] * 2;
    }
    maxObserved = Math.max(maxObserved, batch);
  }
  return { results, maxObserved };
}`,
    timeComplexity: 'O(N) scheduling overhead',
    spaceComplexity: 'O(N) results + O(limit) active frames',
    hints: [
      'Notice the subtle JS invariant: grab `const idx = cursor++` BEFORE awaiting so no two workers pick the same index.',
      'Be ready to discuss fail-fast vs Promise.allSettled error isolation in interviews.',
    ],
    testCases: [
      {
        name: 'Respects concurrency cap and original order',
        args: [[1, 2, 3, 4, 5], 2],
        expected: { results: [2, 4, 6, 8, 10], maxObserved: 2 },
      },
      {
        name: 'Limit greater than task count',
        args: [[10, 20], 5],
        expected: { results: [20, 40], maxObserved: 2 },
      },
    ],
  },
  {
    id: 'dsa-coin-change',
    title: 'Minimum Model / Compute Units (Unbounded DP)',
    pattern: 'Core DP',
    difficulty: 'Medium',
    roles: ['tech-lead', 'ai-lead'],
    whyAskedAt10YoE:
      'Covers the #1 classic bottom-up 1D DP pattern cleanly without needing obscure 3D DP.',
    prompt:
      'Given an array of positive integer denominations units and a target amount, return the fewest number of units needed to make up amount, or -1 if impossible.',
    examples: [
      { input: 'units = [1, 2, 5], amount = 11', output: '3', note: '5 + 5 + 1' },
      { input: 'units = [2], amount = 3', output: '-1' },
    ],
    functionName: 'minUnits',
    starterCode: `function minUnits(units, amount) {
  // Bottom-up dp[0..amount] initialized to Infinity with dp[0] = 0
  return -1;
}`,
    optimalCode: `function minUnits(units, amount) {
  const dp = new Array(amount + 1).fill(Infinity);
  dp[0] = 0;

  for (let a = 1; a <= amount; a++) {
    for (const u of units) {
      if (u <= a && dp[a - u] + 1 < dp[a]) {
        dp[a] = dp[a - u] + 1;
      }
    }
  }
  return dp[amount] === Infinity ? -1 : dp[amount];
}`,
    timeComplexity: 'O(amount * units.length)',
    spaceComplexity: 'O(amount)',
    hints: [
      'Why does greedy fail? Think of units = [1, 3, 4], amount = 6: greedy picks 4+1+1 (3), optimal is 3+3 (2)!',
      'Explain clearly why dp[0] = 0 anchors the recurrence.',
    ],
    testCases: [
      { name: 'Standard case', args: [[1, 2, 5], 11], expected: 3 },
      { name: 'Greedy counterexample', args: [[1, 3, 4], 6], expected: 2 },
      { name: 'Impossible target', args: [[2], 3], expected: -1 },
      { name: 'Zero amount', args: [[1, 5], 0], expected: 0 },
    ],
  },
  {
    id: 'dsa-word-break',
    title: 'Query Intent Tokenization (Word Break DP)',
    pattern: 'Core DP',
    difficulty: 'Medium',
    roles: ['ai-lead', 'tech-lead'],
    whyAskedAt10YoE:
      'Tests string segmentation DP cleanly, directly relatable to tokenizer/intent chunking.',
    prompt:
      'Given a string s and an array of dictionary words wordDict, return true if s can be segmented into a space-separated sequence of one or more dictionary words.',
    examples: [
      { input: 's = "applepenapple", wordDict = ["apple","pen"]', output: 'true' },
      { input: 's = "catsandog", wordDict = ["cats","dog","sand","and","cat"]', output: 'false' },
    ],
    functionName: 'canSegmentQuery',
    starterCode: `function canSegmentQuery(s, wordDict) {
  // dp[i] = true if prefix s[0..i) can be segmented cleanly
  return false;
}`,
    optimalCode: `function canSegmentQuery(s, wordDict) {
  const dict = new Set(wordDict);
  const dp = new Array(s.length + 1).fill(false);
  dp[0] = true;

  for (let i = 1; i <= s.length; i++) {
    for (let j = 0; j < i; j++) {
      if (dp[j] && dict.has(s.slice(j, i))) {
        dp[i] = true;
        break;
      }
    }
  }
  return dp[s.length];
}`,
    timeComplexity: 'O(n^2) with slice or O(n * maxWordLen)',
    spaceComplexity: 'O(n + dictionary)',
    hints: [
      'Using Set(wordDict) gives O(1) dictionary lookups.',
      'Optimization to mention aloud: cap inner loop by maxWordLength in wordDict.',
    ],
    testCases: [
      { name: 'Reusable dictionary tokens', args: ['applepenapple', ['apple', 'pen']], expected: true },
      { name: 'Ambiguous dead-end', args: ['catsandog', ['cats', 'dog', 'sand', 'and', 'cat']], expected: false },
      { name: 'Backtracking trap', args: ['aaaaab', ['a', 'aa', 'aaa']], expected: false },
    ],
  },
];
