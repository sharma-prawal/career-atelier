import type { FundamentalTopic } from '../types/studio';

export const FUNDAMENTAL_TOPICS: FundamentalTopic[] = [
  // ================= DSA FUNDAMENTALS =================
  {
    id: 'fund-dsa-bigo',
    pillar: 'dsa',
    category: 'Complexity & Trade-Offs',
    term: 'Big-O Time & Space Cheatsheet',
    definitionOneLiner:
      'Describes worst-case asymptotic growth as input size n scales: O(1) < O(log n) < O(n) < O(n log n) < O(n^2) < O(2^n).',
    intuitionAndProdLink:
      'At 100K items, O(n^2) takes ~10B ops (seconds/hangs), while O(n log n) takes ~1.6M ops (milliseconds). Always mention space complexity too (recursion call stack counts as O(h) or O(n) space!).',
    classicTrap:
      'Saying Array.shift() or String += inside a loop is O(1): both are O(n) in JS, quietly turning an O(n) BFS queue into O(n^2)! Use a head-index cursor.',
    quickExample: 'Array index O(1) | Binary search O(log n) | Hash lookup avg O(1) | Sort O(n log n)',
  },
  {
    id: 'fund-dsa-hash',
    pillar: 'dsa',
    category: 'Data Structures',
    term: 'Hash Table Collisions & Load Factor',
    definitionOneLiner:
      'Maps keys via a hash function into array buckets for O(1) average lookup; resolves bucket collisions via Separate Chaining (linked lists/buckets) or Open Addressing (probing).',
    intuitionAndProdLink:
      'When load factor (entries / buckets) passes ~0.75, the table doubles capacity and rehashes. Worse-case adversarial keys degrade lookup to O(n).',
    classicTrap:
      'Using plain JS `{}` objects with untrusted keys (`__proto__`, `toString`) or numeric insertion-order quirks; prefer `new Map()` in JS interviews.',
  },
  {
    id: 'fund-dsa-tree-heap',
    pillar: 'dsa',
    category: 'Data Structures',
    term: 'BST vs Binary Heap (Priority Queue)',
    definitionOneLiner:
      'A BST keeps ALL elements sorted in-order (left < node < right, O(log n) search/range queries), while a Heap only guarantees parent <= children (O(1) peek min/max, O(log n) push/pop).',
    intuitionAndProdLink:
      'Use a Min-Heap when you only ever need Top-K or earliest-scheduled job (O(n log k)). Reach for a Balanced BST (or B-Tree in SQL) when you need range scans like BETWEEN dates.',
    classicTrap:
      'Saying Heap search is O(log n): finding an arbitrary element in a Heap is O(n); only min/max extraction is O(log n).',
  },
  {
    id: 'fund-dsa-bfs-dfs',
    pillar: 'dsa',
    category: 'Graphs & Trees',
    term: 'BFS vs DFS (And When Each Wins)',
    definitionOneLiner:
      'BFS explores level-by-level with a Queue (guaranteed shortest unweighted path); DFS plunges deep with a Stack/Recursion (great for cycle checks, backtracking, tree paths).',
    intuitionAndProdLink:
      'Use BFS for minimum hops, level-order traversal, and Kahn’s Topological Sort. Use DFS for connected components, dependency cycles, and cloning trees.',
    classicTrap:
      'Deep recursion DFS on 50,000-node skewed graphs blows Node/V8’s ~10K call stack limit; mention switching to iterative stack/queue.',
  },
  {
    id: 'fund-dsa-trie',
    pillar: 'dsa',
    category: 'Strings & Prefix Search',
    term: 'Trie (Prefix Tree)',
    definitionOneLiner:
      'Tree where each edge represents a character, enabling O(L) prefix lookup, autocomplete, and IP/route matching independent of total dictionary size N.',
    intuitionAndProdLink:
      'Beats scanning hash maps whenever you need prefix matching (`startsWith`), wildcard routing, or lexicographical streaming.',
    classicTrap:
      'Forgetting memory footprint: storing 26 pointers per node gets big fast unless compressed (Radix Tree) or using a Map per node.',
  },
  {
    id: 'fund-dsa-two-ptr-window',
    pillar: 'dsa',
    category: 'Algorithm Patterns',
    term: 'Sliding Window vs Two Pointers',
    definitionOneLiner:
      'Two Pointers converge from opposite ends or move at fast/slow speeds on sorted arrays/lists; Sliding Window expands/shrinks a contiguous [left..right] range to maintain an invariant.',
    intuitionAndProdLink:
      'Sliding Window requires monotonicity: shrinking left must make the window MORE valid (true for positive sums, false once negative numbers enter!).',
    classicTrap:
      'Applying Sliding Window to "Subarray Sum = K" when the array allows negative numbers (must switch to Prefix Sum + HashMap).',
  },
  {
    id: 'fund-dsa-dp-memo',
    pillar: 'dsa',
    category: 'Dynamic Programming',
    term: 'Top-Down Memoization vs Bottom-Up Tabulation',
    definitionOneLiner:
      'Both cache overlapping subproblems: Top-Down writes natural recursion + Map cache; Bottom-Up fills a DP table iteratively from base cases upward.',
    intuitionAndProdLink:
      'In interviews, start by stating the brute-force recurrence, notice repeated states, memoize top-down cleanly, and optimize space to 1D bottom-up if asked.',
    classicTrap:
      'Assuming every optimization problem is greedy: always check a small 3-element counterexample (like coins [1,3,4] for target 6) before picking greedy over DP.',
  },
  {
    id: 'fund-dsa-sort',
    pillar: 'dsa',
    category: 'Sorting Basics',
    term: 'Merge Sort vs Quick Sort & Stability',
    definitionOneLiner:
      'A stable sort preserves original relative order of equal keys; Merge Sort guarantees O(n log n) worst-case (O(n) space), whereas Quick Sort averages O(n log n) in-place (O(n^2) bad pivot).',
    intuitionAndProdLink:
      'Multi-column UI table sorting (sort by name, then by status) relies on stability! JS Array.prototype.sort has been guaranteed stable since ES2019 (Timsort).',
    classicTrap:
      'Writing `[10, 2, 1].sort()` in JS without a comparator: JS sorts numbers lexicographically as strings (`[1, 10, 2]`) unless you pass `(a, b) => a - b`!',
  },

  // ================= SYSTEM DESIGN & NETWORKING FUNDAMENTALS =================
  {
    id: 'fund-sys-http-tcp',
    pillar: 'systems',
    category: 'Networking Basics',
    term: 'TCP vs UDP & HTTP/1.1 vs HTTP/2 vs HTTP/3',
    definitionOneLiner:
      'TCP guarantees ordered, reliable byte delivery via 3-way handshake; UDP skips handshakes/retransmits for speed. HTTP/2 multiplexes streams over 1 TCP connection; HTTP/3 uses QUIC (UDP) to cure TCP head-of-line blocking.',
    intuitionAndProdLink:
      'Use HTTP/2 or gRPC for backend microservice RPCs; WebSockets for full-duplex chat; SSE (Server-Sent Events) for one-way LLM token streaming like Groq.',
    classicTrap:
      'Calling HTTP/2 completely free of head-of-line blocking: HTTP/2 removes HTTP-layer HOL blocking, but ONE lost TCP packet still stalls all multiplexed streams until HTTP/3 QUIC.',
  },
  {
    id: 'fund-sys-dns-cdn',
    pillar: 'systems',
    category: 'Edge & Routing',
    term: 'DNS Resolution, TTL & Anycast CDN',
    definitionOneLiner:
      'DNS translates hostnames to IPs via recursive resolver -> root -> TLD -> authoritative nameserver, cached by TTL; Anycast CDNs route users to the nearest edge POP via BGP.',
    intuitionAndProdLink:
      'Lower DNS TTL (e.g. 60s) 24 hours BEFORE a planned migration so traffic shifts quickly without stale ISP caches holding dead IPs.',
    classicTrap:
      'Assuming a DNS TTL of 30s instantly drains traffic during an outage: many client OSes and browsers cache DNS longer or keep long-lived HTTP/2 connections open.',
  },
  {
    id: 'fund-sys-cap-pacelc',
    pillar: 'systems',
    category: 'Distributed Theory',
    term: 'CAP Theorem & PACELC',
    definitionOneLiner:
      'During a network Partition (P), a distributed store must pick Consistency (reject stale reads/writes: CP) or Availability (serve possibly stale data: AP). PACELC adds: even Else (normal operation), it trades Latency vs Consistency.',
    intuitionAndProdLink:
      'Payments/ledgers (ACH) are strictly CP for balances: better to return 503 than double-spend. Social feeds or ad impression counters can safely be AP/eventual.',
    classicTrap:
      'Saying "I choose CA (Consistency + Availability)": network partitions happen in every real multi-AZ cluster, so CA does not exist on distributed networks.',
  },
  {
    id: 'fund-sys-consistency',
    pillar: 'systems',
    category: 'Distributed Theory',
    term: 'Strong vs Eventual vs Causal Consistency',
    definitionOneLiner:
      'Strong (Linearizable) guarantees every read sees the latest committed write; Causal preserves cause-and-effect order; Eventual promises replicas converge once writes stop.',
    intuitionAndProdLink:
      'Use Read-Your-Own-Writes consistency (sticky session or route user reads to primary for 2s after write) so users never submit a form and see it vanish on refresh.',
    classicTrap:
      'Putting read replicas directly behind load balancers right after user profile/payment updates without handling replication lag.',
  },
  {
    id: 'fund-sys-lb-chash',
    pillar: 'systems',
    category: 'Scaling & Partitioning',
    term: 'L4 vs L7 Load Balancing & Consistent Hashing',
    definitionOneLiner:
      'L4 balances raw TCP/UDP packets (super fast, no TLS termination); L7 inspects HTTP headers/paths/cookies to route smartly. Consistent Hashing places servers and keys on a virtual ring so adding/removing 1 node moves only ~1/N keys.',
    intuitionAndProdLink:
      'Use Consistent Hashing with Virtual Nodes (vnodes) for distributed caches (Redis cluster) or sharded session state to avoid catastrophic cache misses on node scaling.',
    classicTrap:
      'Using `hash(key) % N` for cache sharding: changing N from 4 to 5 invalidates ~80% of cached keys at once!',
  },
  {
    id: 'fund-sys-replication',
    pillar: 'systems',
    category: 'Storage Architecture',
    term: 'Leader-Follower vs Multi-Leader vs Quorum (W + R > N)',
    definitionOneLiner:
      'Single-leader handles all writes on 1 primary and streams WAL to replicas; Multi-leader accepts local writes in multiple regions (needs conflict resolution); Leaderless Dynamo-style uses quorums where Write + Read nodes > Total Replicas (N).',
    intuitionAndProdLink:
      'Synchronous replication gives zero data loss (RPO=0) at the cost of tail latency; async gives fast writes with small lag risk.',
    classicTrap:
      'Thinking Multi-Master SQL automatically solves multi-region scaling: cross-master conflicts on unique constraints and auto-increments become brutal fast.',
  },
  {
    id: 'fund-sys-sharding',
    pillar: 'systems',
    category: 'Storage Architecture',
    term: 'Horizontal Sharding & The Hot-Key Problem',
    definitionOneLiner:
      'Splits rows across independent DB instances by shard key (hash-based for even spread, range-based for time/tenant scans).',
    intuitionAndProdLink:
      'Pick a high-cardinality shard key matching your main query filter (e.g., `merchant_id` or `tenant_id`). If one celebrity merchant generates 30% of traffic, add salted sub-shards (`merchant_id#0..9`) or dedicated tier.',
    classicTrap:
      'Sharding before hitting vertical/read-replica limits: cross-shard JOINs and distributed 2PC transactions kill velocity if introduced too early.',
  },
  {
    id: 'fund-sys-acid-base',
    pillar: 'systems',
    category: 'Reliability Patterns',
    term: 'ACID vs BASE & Idempotency vs Outbox',
    definitionOneLiner:
      'ACID guarantees strict single-node/clustered transaction safety (Atomicity, Consistency, Isolation, Durability); BASE favors high availability with eventual consistency. Transactional Outbox writes DB state + event row in one ACID commit before publishing to Kafka/Service Bus.',
    intuitionAndProdLink:
      'Outbox + Idempotency Keys is the exact backbone of reliable Payliance/fintech settlement processing.',
    classicTrap:
      'Writing to DB and then awaiting Kafka/ServiceBus `.publish()` without an Outbox: a crash in between permanently loses the event.',
  },
  {
    id: 'fund-sys-sli-slo',
    pillar: 'systems',
    category: 'Production Operations',
    term: 'SLI vs SLO vs SLA & Error Budget',
    definitionOneLiner:
      'SLI is the measured metric (99.95% successful HTTP responses); SLO is your internal engineering target (99.9%); SLA is the contractual promise with financial penalties (99.5%); Error Budget = 100% - SLO.',
    intuitionAndProdLink:
      'At 99.9% uptime, your monthly error budget is only ~43.2 minutes! At 99.99%, it shrinks to ~4.3 minutes — justifying why 99.99% costs exponentially more.',
    classicTrap:
      'Setting internal SLOs identical to external SLAs: always leave an internal safety buffer before customers notice or contracts breach.',
  },

  // ================= GENAI, LLM & ML FUNDAMENTALS =================
  {
    id: 'fund-ai-tokens',
    pillar: 'genai',
    category: 'LLM Mechanics',
    term: 'BPE Tokenization & Context Window',
    definitionOneLiner:
      'LLMs do not read words; subword tokenizers (like Byte-Pair Encoding) split text into frequent chunks (~0.75 English words/token, more tokens for code/JSON/non-English) bounded by the model’s max context window.',
    intuitionAndProdLink:
      'JSON field names, trailing whitespace, and huge HTML tags inflate input token counts and slow TTFT prefill linearly/quadratically.',
    classicTrap:
      'Thinking "128K context window" means quality stays uniform anywhere inside 128K: "Lost in the Middle" degrades recall on buried facts and increases TTFT + cost.',
  },
  {
    id: 'fund-ai-attention',
    pillar: 'genai',
    category: 'LLM Mechanics',
    term: 'Transformers, Self-Attention & Encoder vs Decoder',
    definitionOneLiner:
      'Self-attention lets each token weigh relationships with all other tokens in parallel (Q, K, V projections). Encoders (BERT/embedding models) attend bidirectionally for search/classification; Decoders (GPT/Llama/Claude) use causal masking for next-token generation.',
    intuitionAndProdLink:
      'That is why embedding models (Encoder-style) differ fundamentally from chat LLMs (Decoder-only) and why cross-encoder rerankers score query+chunk pairs more accurately than bi-encoders.',
    classicTrap:
      'Confusing bi-encoder embedding similarity (fast vector index, separate encodings) with cross-encoder reranking (slow, deeply accurate joint attention).',
  },
  {
    id: 'fund-ai-sampling',
    pillar: 'genai',
    category: 'Decoding & Control',
    term: 'Logits, Temperature & Top-P (Nucleus Sampling)',
    definitionOneLiner:
      'Models emit raw logits turned into token probabilities via Softmax. Temperature scales randomness (0 = near-deterministic greedy; >1 = creative); Top-P samples only from the smallest token subset whose cumulative probability reaches P.',
    intuitionAndProdLink:
      'Set temperature `0.0–0.2` for classification, JSON extraction, SQL generation, and rubric grading; set `0.6–0.8` only for conversational coaching or brainstorming.',
    classicTrap:
      'Claiming `temperature = 0` guarantees 100% bitwise determinism across hosted API calls: floating-point batching differences and MoE routing can still vary occasionally.',
  },
  {
    id: 'fund-ai-similarity',
    pillar: 'genai',
    category: 'Vector Search Math',
    term: 'Cosine Similarity vs Dot Product vs Euclidean (L2)',
    definitionOneLiner:
      'Cosine measures the angle between vectors (ignores magnitude, ranges -1 to 1); Dot Product scales with both angle and length; L2 measures straight-line spatial distance.',
    intuitionAndProdLink:
      'When embeddings are L2-normalized (`||v|| = 1`), Cosine Similarity, Inner Product, and L2 produce the EXACT same ranking — and Dot Product executes fastest in CPU/pgvector!',
    classicTrap:
      'Picking Euclidean distance without normalizing embeddings when document chunks vary wildly in length or model family.',
  },
  {
    id: 'fund-ai-metrics',
    pillar: 'genai',
    category: 'Classical ML Metrics',
    term: 'Precision vs Recall vs F1 vs ROC-AUC',
    definitionOneLiner:
      'Precision = TP / (TP + FP) ("When I flag fraud, how often am I right?"); Recall = TP / (TP + FN) ("Out of all real fraud, how much did I catch?"); F1 is their harmonic mean; ROC-AUC measures ranking separation across all thresholds.',
    intuitionAndProdLink:
      'In ACH fraud detection or medical screening (high class imbalance), raw Accuracy ("99.5%!") is useless when 99.5% of rows are legitimate; track Precision-Recall AUC instead.',
    classicTrap:
      'Reporting 99% accuracy on an imbalanced 1% positive fraud dataset where a dumb model predicting "always legitimate" gets 99% accuracy!',
  },
  {
    id: 'fund-ai-bias-var',
    pillar: 'genai',
    category: 'Classical ML Theory',
    term: 'Overfitting vs Underfitting & Bias-Variance Trade-Off',
    definitionOneLiner:
      'High Bias (Underfitting) misses real signal even on training data (too simple). High Variance (Overfitting) memorizes training noise and fails on unseen test data.',
    intuitionAndProdLink:
      'Fix Overfitting in XGBoost via shallower `max_depth`, lower learning rate (`eta`), regularization (`lambda`/`alpha`), subsampling, or early stopping on time-split validation.',
    classicTrap:
      'Using random K-fold splits on time-ordered pipeline/payment logs: future data leaks into training folds! Always split chronologically for time-series/XGBoost risk models.',
  },
  {
    id: 'fund-ai-grounding',
    pillar: 'genai',
    category: 'Prompting & Grounding',
    term: 'Zero-Shot, Few-Shot, Chain-of-Thought & Groundedness',
    definitionOneLiner:
      'Zero-shot asks directly; Few-shot demonstrates 2–5 input/output examples in-context; Chain-of-Thought elicits intermediate reasoning steps; Groundedness checks whether every claim traces strictly to supplied context.',
    intuitionAndProdLink:
      'Adding 3 curated edge-case examples (Few-Shot) often improves JSON extraction accuracy faster and cheaper than writing 40 lines of imperative rules.',
    classicTrap:
      'Asking an LLM "Are you sure?" to verify factual truth: self-reflection catches formatting/logic slips, NOT missing external knowledge (only retrieval/tools ground facts).',
  },

  // ================= MERN, JAVASCRIPT, REACT, SQL & WEB FUNDAMENTALS =================
  {
    id: 'fund-mern-closure-tdz',
    pillar: 'mern',
    category: 'JavaScript Core',
    term: 'Closures, Hoisting & Temporal Dead Zone (TDZ)',
    definitionOneLiner:
      'A Closure bundles a function with its lexical scope even after the outer function returns. `var` hoists initialized to `undefined`; `let`/`const` hoist uninitialized inside a TDZ throwing `ReferenceError` if read before declaration.',
    intuitionAndProdLink:
      'Closures power factory helpers, DataLoader caches, and React hooks — and accidentally cause stale closures when `useEffect` or `setTimeout` omits dependencies.',
    classicTrap:
      'Classic loop closure bug: `for (var i = 0; i < 3; i++) setTimeout(() => log(i))` prints `3, 3, 3` because `var` is function-scoped; `let` creates a fresh binding per iteration.',
  },
  {
    id: 'fund-mern-this',
    pillar: 'mern',
    category: 'JavaScript Core',
    term: '`this` Binding, Arrow Functions & Prototypes',
    definitionOneLiner:
      'Regular functions determine `this` dynamically from the call site (`obj.fn()`, `call/apply/bind`, `new`); Arrow functions inherit `this` lexically from their enclosing scope and cannot be used with `new`.',
    intuitionAndProdLink:
      'Objects inherit methods via the prototype chain (`Object.getPrototypeOf`). Losing `this` happens when passing `service.save` directly as a callback without `.bind(service)` or arrow wrapper.',
    classicTrap:
      'Using arrow functions as object methods or Express/Mongoose prototype methods expecting dynamic `this` to point to the receiver.',
  },
  {
    id: 'fund-mern-promises',
    pillar: 'mern',
    category: 'Async JavaScript',
    term: 'Promise.all vs allSettled vs race vs any',
    definitionOneLiner:
      '`all` resolves when all succeed (fails fast on 1st reject); `allSettled` waits for all outcomes ({status: fulfilled|rejected}); `race` settles on 1st resolve OR reject; `any` resolves on 1st fulfillment (rejects only if all fail).',
    intuitionAndProdLink:
      'Use `Promise.allSettled` when syncing independent Data Refinery connectors so one failing API does not discard 10 healthy downloads; use `Promise.race` cleanly for request timeouts.',
    classicTrap:
      'Creating unhandled rejection leaks or firing 90 unbounded calls inside `Promise.all(items.map(...))` instead of a bounded worker pool.',
  },
  {
    id: 'fund-mern-react-keys',
    pillar: 'mern',
    category: 'React Fundamentals',
    term: 'Reconciliation, List Keys & Controlled vs Uncontrolled Inputs',
    definitionOneLiner:
      'React compares Virtual DOM trees using component type and `key` to reuse state/DOM cleanly. Controlled inputs bind value to React state; Uncontrolled inputs leave state inside the DOM read via `ref` or FormData.',
    intuitionAndProdLink:
      'Stable unique IDs as `key` let React reorder or remove rows cleanly without scrambling form input values or animation state.',
    classicTrap:
      'Using array `index` as `key` on a reorderable or filterable list: deleting row 0 shifts every index, silently attaching row 1’s component state to row 2!',
  },
  {
    id: 'fund-mern-react-memo',
    pillar: 'mern',
    category: 'React Fundamentals',
    term: 'useEffect Cleanup, Referential Equality & Re-renders',
    definitionOneLiner:
      'Object/array/function literals create brand-new references (`{} !== {}`) every render. Effect cleanup functions run BEFORE the next effect re-runs and on unmount to cancel timers, sockets, or AbortControllers.',
    intuitionAndProdLink:
      'Always wire `AbortController` inside `useEffect` fetches so rapid tab/filter clicks do not let a slow older response overwrite a newer one (race condition).',
    classicTrap:
      'Wrapping a child in `React.memo` while passing an inline `onClick={() => doX()}` or `style={{ margin: 4 }}`: new references break memoization every render.',
  },
  {
    id: 'fund-mern-sql-joins',
    pillar: 'mern',
    category: 'SQL & Relational Core',
    term: 'Normalization (1NF–3NF), Joins & B-Tree Index Rules',
    definitionOneLiner:
      'Normalization removes redundant data anomalies (1NF atomic values, 2NF full key dependency, 3NF no transitive non-key dependencies). B-Tree indexes speed O(log n) lookups along the leftmost prefix of indexed columns.',
    intuitionAndProdLink:
      'A composite index on `(tenant_id, created_at)` accelerates `WHERE tenant_id = ?` and `WHERE tenant_id = ? ORDER BY created_at`, NOT `WHERE created_at > ?` alone!',
    classicTrap:
      'Wrapping an indexed column in a function (`WHERE DATE(created_at) = ' + "'2026-12-01'" + '` or `LIKE ' + "'%pay%'" + '`) forces a full table scan instead of using the B-Tree!',
  },
  {
    id: 'fund-mern-sql-isolation',
    pillar: 'mern',
    category: 'SQL & Transactions',
    term: 'The 4 SQL Isolation Levels & Read Phenomena',
    definitionOneLiner:
      'Read Uncommitted allows dirty reads; Read Committed stops dirty reads (allows non-repeatable & phantom reads); Repeatable Read keeps snapshot consistency across reads; Serializable prevents all anomalies as if serial.',
    intuitionAndProdLink:
      'Postgres defaults to Read Committed; MySQL InnoDB defaults to Repeatable Read. Know how your DB behaves before writing financial balance checks.',
    classicTrap:
      'Assuming `BEGIN; SELECT balance ...; UPDATE balance ...; COMMIT;` is race-safe under Read Committed without `FOR UPDATE` or atomic `WHERE balance >= amount`.',
  },
  {
    id: 'fund-mern-auth-web',
    pillar: 'mern',
    category: 'Web Security & Auth',
    term: 'JWT vs Stateful Sessions, CORS Preflight, XSS & CSRF',
    definitionOneLiner:
      'Sessions store state server-side via opaque cookie ID (easy instant revocation); JWTs carry signed claims statelessly (hard to revoke before expiry without blocklist). CORS uses `OPTIONS` preflight checks enforced by browsers, never curl/servers.',
    intuitionAndProdLink:
      'Store auth tokens in `HttpOnly; Secure; SameSite=Lax` cookies rather than `localStorage` so XSS scripts cannot steal tokens, while `SameSite` mitigates CSRF.',
    classicTrap:
      'Thinking CORS protects your backend API from hackers: CORS is strictly a browser same-origin safeguard; curl/Postman bypass CORS completely, so always validate auth/RBAC server-side.',
  },
  {
    id: 'fund-mern-rest-gql-grpc',
    pillar: 'mern',
    category: 'API Styles',
    term: 'REST vs GraphQL vs gRPC',
    definitionOneLiner:
      'REST models cacheable HTTP resources cleanly; GraphQL lets heterogeneous clients fetch exact fields via typed schema (avoiding over/under-fetching, needs DataLoader); gRPC uses Protobuf binary + HTTP/2 for typed low-latency service-to-service RPC.',
    intuitionAndProdLink:
      'Use REST/OpenAPI for public developer APIs & webhooks, GraphQL for rich BFF/UI screens (like Taxonomy/Data Serve), and gRPC for internal high-QPS microservices.',
    classicTrap:
      'Claiming GraphQL eliminates backend work: without `DataLoader` batching and depth/complexity caps, GraphQL turns one request into 500 DB queries.',
  },

  // ================= EM & DELIVERY DEFINITIONS =================
  {
    id: 'fund-em-dora',
    pillar: 'stories',
    category: 'Engineering Metrics',
    term: 'The 4 DORA Metrics (Velocity + Stability)',
    definitionOneLiner:
      'Velocity: Deployment Frequency and Lead Time for Changes (commit to prod). Stability: Change Failure Rate (% deploys causing incidents) and MTTR (Mean Time to Restore).',
    intuitionAndProdLink:
      'Never measure engineers by lines of code or story points! Pair velocity (Lead Time) with stability (Change Failure Rate) so teams do not trade quality for raw speed.',
    classicTrap:
      'Using DORA metrics to rank individual engineers: DORA measures system/team delivery flow health, not individual performance appraisals.',
  },
  {
    id: 'fund-em-postmortem',
    pillar: 'stories',
    category: 'Reliability Culture',
    term: 'Blameless Postmortem & The 5 Whys',
    definitionOneLiner:
      'Treats incidents as systemic process/tooling gaps rather than human negligence, asking "why" through layers until reaching actionable architectural/process preventions with clear owners and dates.',
    intuitionAndProdLink:
      'If an engineer deployed a bad Payliance config at 10 PM, blame solves nothing; adding schema validation + canary gates fixes it permanently.',
    classicTrap:
      'Ending a postmortem with "Engineer will be more careful next time": that guarantees the exact same outage happens again within 6 months.',
  },
  {
    id: 'fund-em-candor',
    pillar: 'stories',
    category: 'People Leadership',
    term: 'Radical Candor & SBI Feedback Model',
    definitionOneLiner:
      'Radical Candor = Care Personally + Challenge Directly. Deliver tough feedback fast using SBI: Situation (when/where), Behavior (observable action, not personality label), Impact (effect on team/client).',
    intuitionAndProdLink:
      'Prevents "ruinous empathy" (staying nice all year then surprising an engineer at annual appraisal time).',
    classicTrap:
      'Waiting until formal appraisal cycles to mention performance drift or wrapping feedback so softly the engineer misses what needs to change.',
  },
  {
    id: 'fund-em-raci',
    pillar: 'stories',
    category: 'Cross-Team Execution',
    term: 'RACI & Single-Threaded Ownership (DRI)',
    definitionOneLiner:
      'Responsible (does work), Accountable (the ONE final decision/outcome owner), Consulted (two-way input), Informed (one-way updates).',
    intuitionAndProdLink:
      'Essential when coordinating partner-vendor engineers across US/UK/South Africa alongside API, UI, and QA pods: every release gate has exactly ONE Accountable owner.',
    classicTrap:
      'Assigning two teams as "Accountable" for one deliverable — when everyone is accountable, nobody is.',
  },
  {
    id: 'fund-em-techdebt',
    pillar: 'stories',
    category: 'Strategy & Product',
    term: 'Technical Debt Framing & Build vs. Buy',
    definitionOneLiner:
      'Frame tech debt in business cost (slower feature lead time, incident hours, onboarding friction, or SLA breach risk) rather than "code feels messy." Buy commodity plumbing; build only core differentiating IP.',
    intuitionAndProdLink:
      'Just as Data Refinery standardized OAuth/connectors onto shared infrastructure while Payliance modernized core queues incrementally via phased onboarding.',
    classicTrap:
      'Asking a Product VP for "a 2-month refactoring freeze": always tie incremental refactoring directly to unlocking upcoming roadmap velocity or reliability goals.',
  },
  {
    id: 'fund-em-conway',
    pillar: 'stories',
    category: 'Org Architecture',
    term: 'Conway’s Law & Inverse Conway Maneuver',
    definitionOneLiner:
      'Organizations design systems that mirror their communication structures. The Inverse Conway Maneuver deliberately organizes autonomous stream-aligned squads around desired clean architectural boundaries.',
    intuitionAndProdLink:
      'If API, UI, and DB live in separate siloed teams, every tiny feature triggers cross-team handoff bottlenecks; cross-functional pods around business domains eliminate handoff tax.',
    classicTrap:
      'Splitting a monolith into microservices while keeping one centralized DBA/QA gate team — you get distributed monolith latency with zero autonomy.',
  },
];
