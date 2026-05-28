# Agentic Architectures — Consolidated Research Dossier

Compiled 2026-05-15 from four parallel research passes. Source for the upcoming blog post.

---

## PART A — REASONING LOOPS (inference-time paradigms)

### A1. Chain of Thought (CoT) — Wei et al. 2022
- [arXiv:2201.11903](https://arxiv.org/abs/2201.11903). Few-shot exemplars with intermediate reasoning steps. Emergent at ~100B+ params.
- Limitation: greedy decoding compounds errors; faithfulness not guaranteed; "reasoning shortcuts" on familiar templates.
- Self-Consistency ([arXiv:2203.11171](https://arxiv.org/abs/2203.11171)) samples N paths and votes. GSM8K +17.9%, AQuA +12.2% over CoT.

### A2. ReAct — Yao et al. 2022
- [arXiv:2210.03629](https://arxiv.org/abs/2210.03629). Interleaves Thought/Action/Observation. The canonical agent loop.
- Numbers: ALFWorld +34% absolute over imitation+RL baselines. WebShop +10% absolute.
- Failure mode: 90.8% of retries in one 200-task benchmark spent on hallucinated tool calls. Every step pays the full trace in tokens.

### A3. Reflexion — Shinn et al. 2023
- [arXiv:2303.11366](https://arxiv.org/abs/2303.11366). "Verbal RL": Actor + Evaluator + Self-Reflection. Reflection text prepended to next trial.
- Numbers: HumanEval pass@1 91% (vs 80% GPT-4 baseline); AlfWorld +22% absolute; HotPotQA +20%.
- Failure mode: reflections can hallucinate, fixate, entrench bad heuristics; plateaus ~45-50% on HotPotQA.

### A4. Self-Refine — Madaan et al. 2023
- [arXiv:2303.17651](https://arxiv.org/abs/2303.17651). Same LM generates, critiques, refines.
- Numbers: ~+20% absolute averaged across 7 tasks.
- Strong counterpoints: Huang et al. ([arXiv:2310.01798](https://arxiv.org/abs/2310.01798)) "LLMs Cannot Self-Correct Reasoning Yet" — intrinsic self-correction often DEGRADES on reasoning tasks without external oracle. Tyen et al. ([arXiv:2311.08516](https://arxiv.org/abs/2311.08516)): localization is the bottleneck. Valmeekam: gains came from oracle, not critique.

### A5. Plan-and-Solve, BabyAGI, AutoGPT
- PS+ ([arXiv:2305.04091](https://arxiv.org/abs/2305.04091)). Zero-shot "devise a plan, then execute."
- BabyAGI / AutoGPT (March 2023) — planner/executor/memory trinity. Famously bad at staying on task; motivated Anthropic's later workflow patterns.

### A6. ReWOO — Xu et al. 2023
- [arXiv:2305.18323](https://arxiv.org/abs/2305.18323). Planner writes full plan with placeholders; Worker executes; Solver synthesizes. Decouples reasoning from observation.
- Numbers: 5x token efficiency, +4% accuracy on HotpotQA vs ReAct.
- Limitation: plan fixed upfront, can't adapt to surprises.

### A7. LLMCompiler — Kim et al. 2023
- [arXiv:2312.04511](https://arxiv.org/abs/2312.04511). Planner emits DAG of function calls with deps; parallel executor.
- Numbers: 3.7x latency speedup, 6.7x cost savings, +9% acc vs ReAct. 1.35x faster than OpenAI native parallel calling.

### A8. CodeAct — Wang et al. 2024 (THE PIVOT)
- [arXiv:2402.01030](https://arxiv.org/abs/2402.01030). Agent emits Python; sandbox executes; output is observation. Tools become functions, not JSON schemas.
- Numbers: +20% absolute success, ~30% fewer turns across 17 LLMs on API-Bank + M3ToolEval.
- Consolidation:
  - Anthropic "Code execution with MCP" (Nov 2025): 150k → 2k tokens (98.7% reduction) on Drive→Salesforce example.
  - smolagents on GAIA validation: #1, 44.2%; CodeAgent beats ToolCallingAgent across models.
  - Cloudflare Code Mode: 2,500 endpoints in ~1,000 tokens.
  - Manus AI uses CodeAct architecture in production.

### A9. Search-based reasoning
- **Tree of Thoughts** ([arXiv:2305.10601](https://arxiv.org/abs/2305.10601)). Game of 24: 74% vs 4% GPT-4 CoT.
- **LATS** ([arXiv:2310.04406](https://arxiv.org/abs/2310.04406)). MCTS + ReAct + Reflexion unified. HumanEval pass@1 92.7%; WebShop 75.9.
- **RAP** ([arXiv:2305.14992](https://arxiv.org/abs/2305.14992)). Same LM as policy and world model. LLaMA-33B+RAP beats GPT-4 CoT by +33% relative.
- **Graph of Thoughts** ([arXiv:2308.09687](https://arxiv.org/abs/2308.09687)). Aggregation operator. +62% sorting quality, -31% cost vs ToT.
- **Agent Q** ([arXiv:2408.07199](https://arxiv.org/abs/2408.07199)). MCTS + self-critique + DPO. WebShop 50.5% (beats human avg); LLaMA-3 70B 18.6% → 81.7% on real booking.
- Cost: 5-20x CoT inference. Production-rare; lives mainly in research-grade systems.

### A10. Decomposition family
- **Self-Ask** ([arXiv:2210.03350](https://arxiv.org/abs/2210.03350)) — compositionality gap, explicit sub-questions.
- **Least-to-Most** ([arXiv:2205.10625](https://arxiv.org/abs/2205.10625)) — easy-to-hard generalization.
- **Decomposed Prompting** ([arXiv:2210.02406](https://arxiv.org/abs/2210.02406)) — modular handlers.

### A11. Training-time paradigms (RLVR era)
- **Process Reward Models** ([arXiv:2305.20050](https://arxiv.org/abs/2305.20050), Lightman 2023). PRM800K dataset. Step-level beats outcome-level supervision.
- **STaR / Quiet-STaR** ([arXiv:2203.14465](https://arxiv.org/abs/2203.14465), [arXiv:2403.09629](https://arxiv.org/abs/2403.09629)). Bootstrap rationales. Quiet-STaR: GSM8K 5.9→10.9%, CSQA 36.3→47.2%.
- **OpenAI o1/o3**. ARC-AGI: 87.5% high-compute o3 vs ~5% GPT-4o (172x compute). Karpathy: "Decade of Agents" — RLVR is the new training stage.
- **DeepSeek-R1** ([arXiv:2501.12948](https://arxiv.org/abs/2501.12948)). Pure RL on verifiable rewards (no SFT) elicits reasoning + "aha moments." Open-weight.
- Karpathy "2025 LLM Year in Review": [karpathy.bearblog.dev](https://karpathy.bearblog.dev/year-in-review-2025/).
- **The line between prompting paradigms and training paradigms is blurring** — reasoning-RL'd models eat the prompting tricks (CoT becomes default; ToT internalizes).

---

## PART B — MEMORY

### B1. Cognitive taxonomy origin
- **Atkinson-Shiffrin 1968** — sensory / short-term / long-term stores. Three-store model that agent papers lift directly.
- **Tulving 1972** — episodic vs semantic vs (added later) procedural memory.
- **CoALA** ([arXiv:2309.02427](https://arxiv.org/abs/2309.02427), Sumers et al.) — Cognitive Architectures for Language Agents. Maps cognitive-science memory categories onto agent components. De-facto industry vocabulary.
- **Lilian Weng** ([2023 post](https://lilianweng.github.io/posts/2023-06-23-agent/)): "Agent = LLM + Planning + Memory + Tool Use." Short-term = in-context. Long-term = external vector store with MIPS.

### B2. Canonical implementations
- **Generative Agents (Park et al. 2023)** ([arXiv:2304.03442](https://arxiv.org/abs/2304.03442)). Smallville. Memory stream + retrieval scored by `recency + importance + relevance` (LLM rates importance 1-10) + reflection trees (hierarchical insights when importance sum crosses threshold).
- **MemGPT / Letta** ([arXiv:2310.08560](https://arxiv.org/abs/2310.08560)). OS-inspired hierarchical memory: main context = RAM, recall + archival storage = disk. LLM pages with function calls.
- **A-Mem** ([arXiv:2502.12110](https://arxiv.org/abs/2502.12110), NeurIPS 2025). Zettelkasten-style self-organizing memory graph; notes link bidirectionally and rewrite each other.
- **Voyager** ([arXiv:2305.16291](https://arxiv.org/abs/2305.16291)). Skill library = procedural memory. Minecraft: 3.3x more items, 15.3x faster tech tree.
- **Reflexion buffer** — episodic lessons from failed trials.

### B3. Production memory frameworks
- **Mem0 / Mem0g** ([arXiv:2504.19413](https://arxiv.org/abs/2504.19413)). LLM extracts salient facts, consolidates (add/update/delete/no-op). LOCOMO: +26% over OpenAI built-in memory, p95 latency 91% lower, ~90% token savings.
- **Zep / Graphiti** ([arXiv:2501.13956](https://arxiv.org/abs/2501.13956)). Bi-temporal knowledge graph (event time + ingestion time). Facts don't delete, they invalidate. DMR 94.8% vs MemGPT 93.4%.
- **MIRIX** ([arXiv:2507.07957](https://arxiv.org/abs/2507.07957)). Six memory types (Core, Episodic, Semantic, Procedural, Resource, Knowledge Vault). ScreenshotVQA +35% over RAG with 99.9% storage reduction. LOCOMO 85.4%.
- **LangMem** ([blog](https://blog.langchain.com/langmem-sdk-launch/)). Three explicit types over BaseStore.
- **GraphRAG** ([arXiv:2404.16130](https://arxiv.org/abs/2404.16130)). Entity graph + Leiden-clustered community summaries for sensemaking.
- **Cognee** — open source memory control plane, MCP-exposed.

### B4. Context engineering (the counter-movement)
- **Anthropic "Effective context engineering"** ([blog](https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents)). Three pillars: compaction, tool-result clearing, memory (/memories filesystem).
- **Anthropic memory tool** ([docs](https://docs.claude.com/en/docs/agents-and-tools/tool-use/memory-tool)) — six client-side ops over sandboxed /memories dir. Beta header `context-management-2025-06-27`.
- **Anthropic multi-agent system** — sub-agents with isolated context windows return compressed summaries. Outperformed single-agent 90.2%.
- **Manus "Context Engineering Lessons"** ([blog](https://manus.im/blog/Context-Engineering-for-AI-Agents-Lessons-from-Building-Manus)).
  - KV-cache hit rate is THE production metric. Claude Sonnet cached $0.30 vs uncached $3.00 per MTok (10x).
  - **Mask, don't remove** tools (logit bias instead of swap).
  - **Filesystem as unlimited memory** — write out, keep summaries.
  - **todo.md recitation** — agent rewrites it every step to push goal into recent context.
  - **Preserve errors** — don't sanitize failures out of context.
  - Internal name: "Stochastic Graduate Descent" — they rebuilt the framework 4 times.
- **Anthropic Agent Skills** ([blog](https://www.anthropic.com/engineering/equipping-agents-for-the-real-world-with-agent-skills), [docs](https://docs.claude.com/en/docs/agents-and-tools/agent-skills/overview)). Filesystem-resident procedural memory. Progressive disclosure: name+desc → SKILL.md → bundled scripts.
- **Karpathy/Lütke** popularized the phrase "context engineering" (June 2025).

### B5. Failure modes of memory
- **Lost in the Middle** ([arXiv:2307.03172](https://arxiv.org/abs/2307.03172)). U-shaped recall over context position. >20pp drop on multi-doc QA.
- **Chroma Context Rot** ([research](https://research.trychroma.com/context-rot)). All 18 frontier models degrade with context length, not just near limit. 1M-token window rots at 50k. Semantic-similarity gap accelerates decay. Models perform BETTER on shuffled text than logically structured docs.
- **Drew Breunig — How Long Contexts Fail** ([essay](https://www.dbreunig.com/2025/06/22/how-contexts-fail-and-how-to-fix-them.html)). Four modes:
  1. Context poisoning — hallucination enters and is repeatedly referenced.
  2. Context distraction — past ~100k tokens, agents repeat history instead of synthesizing.
  3. Context confusion — irrelevant tools/docs misused.
  4. Context clash — internal contradictions derail reasoning.
- Vector retrieval real-world accuracy often <60%. 40% silent-miss rate on multi-fact recall even with 1M context.
- Cognition "Don't Build Multi-Agents" ([blog](https://cognition.ai/blog/dont-build-multi-agents)) — fan-out causes context drift between sub-agents.

### B6. Sleep-time compute / consolidation
- **Letta Sleep-time Compute** ([blog](https://www.letta.com/blog/sleep-time-compute), [docs](https://docs.letta.com/guides/agents/architectures/sleeptime/)). Background agents consolidate memory async via shared memory blocks. Stateful GSM-Symbolic: ~5x lower test-time compute for same accuracy; +13% scaling sleep-time compute. AIME: +18%.
- **LightMem** ([arXiv:2510.18866](https://arxiv.org/html/2510.18866v1)). Atkinson-Shiffrin three-stage pipeline.
- **Memory in the Age of AI Agents survey** ([arXiv:2512.13564](https://arxiv.org/abs/2512.13564)) — critiques the cognitive taxonomy as wrong primitive; proposes form/function/dynamics axes.

### B7. The "less memory" thesis
The frontier of memory is **less aggressive remembering**:
- Anthropic compaction + tool clearing + sub-agent isolation.
- Manus filesystem as memory + todo.md recitation.
- Karpathy's autonomy sliders.
- Cognition arguing against fan-out.
- Empirical: memory hurts as often as it helps in production (Redis multi-agent error amplification; Reflexion's reflection-poisoning failure mode).

---

## PART C — MULTI-AGENT & ORCHESTRATION

### C1. Role-play multi-agent
- **CAMEL** ([arXiv:2303.17760](https://arxiv.org/abs/2303.17760)). Two-agent inception prompting.
- **ChatDev** ([arXiv:2307.07924](https://arxiv.org/abs/2307.07924)). Software-company-as-roles + waterfall chat chain + communicative dehallucination.
- **MetaGPT** ([arXiv:2308.00352](https://arxiv.org/abs/2308.00352)). SOPs encoded as roles; structured artifact passing (PRDs, design docs).
- **AutoGen** ([arXiv:2308.08155](https://arxiv.org/abs/2308.08155)). Conversable agents primitive. Microsoft moved new projects to Agent Framework — explicit acknowledgment first-gen multi-agent under-delivered.
- **AgentVerse** ([arXiv:2308.10848](https://arxiv.org/abs/2308.10848)). Dynamic team composition.

### C2. Orchestrator-worker
- **Anthropic Research** ([blog](https://www.anthropic.com/engineering/multi-agent-research-system)). Lead Opus 4 + 3-5 parallel Sonnet 4 subagents.
  - 90.2% better than single Opus 4 on research eval.
  - 15x token cost vs chat (single agent is 4x).
  - Token usage explains ~80% of variance.
  - Works for breadth-first parallelizable research; fails for shared-context tasks (multi-agent coding still loses).
  - Prompt iteration moved a 20-case test from 30% → 80%.
- **LangGraph supervisor** ([repo](https://github.com/langchain-ai/langgraph-supervisor-py)). Tool-call handoffs to specialist workers.
- **OpenAI Swarm** (educational, deprecated in favor of Agents SDK).

### C3. Hierarchical / specialist agents
- **Claude Code subagents** ([docs](https://code.claude.com/docs/en/sub-agents)). Each runs in its own context window with restricted tools. Context-budget separation, not just role.
- **Cline Plan/Act** ([blog](https://cline.bot/blog/plan-smarter-code-faster-clines-plan-act-is-the-paradigm-for-agentic-coding)). User approval gates between plan and act mode.
- **Cursor 2.0 Composer** ([blog](https://cursor.com/blog/2-0)). MoE coding model. 8 parallel agents in git-worktree sandboxes.
- **Aider architect+editor** ([blog](https://aider.chat/2024/09/26/architect.html)). Two LLM calls per turn. o1-preview architect + DeepSeek/o1-mini editor: 85% Aider polyglot benchmark.

### C4. Multi-agent debate
- **Du et al. 2023** ([arXiv:2305.14325](https://arxiv.org/abs/2305.14325)). Multiple instances of same model debate; 5-20pp gains on GSM8K/MMLU/chess.
- **Self-collaboration** ([arXiv:2304.07590](https://arxiv.org/abs/2304.07590)). Analyst/Coder/Tester roles. +29.9-47.1% Pass@1.

### C5. Production frameworks (short)
- **LangGraph** — state-machine graphs, durable checkpointing.
- **LlamaIndex Workflows** — event-driven steps.
- **DSPy** — programming-not-prompting with signatures, modules, optimizers (MIPROv2, GEPA).
- **Mastra** — TypeScript-first.
- **Inngest AgentKit** — durable-step runtime for agents.
- **Vercel AI SDK** — ToolLoopAgent + stopWhen hooks.
- **CrewAI** — Crews (roles) + Flows (control).
- **Pydantic AI** — type-safe, DI tools, Pydantic-validated outputs.
- **Claude Agent SDK** — exposes Claude Code's loop, tools, permissions, subagents, hooks, skills.
- **OpenAI Agents SDK** — Agents, Handoffs, Guardrails.
- **smolagents** — ~1k LOC, CodeAgent writes Python actions.

### C6. Code-execution agents (overlap with A8)
- smolagents CodeAgent.
- Claude Code's Bash as first-class tool.
- Cloudflare Code Mode (V8 isolates, search() + execute()).
- Manus's E2B-backed VM-per-task.

### C7. Search/planner agents
- **SWE-agent** ([arXiv:2405.15793](https://arxiv.org/abs/2405.15793)). Agent-Computer Interface (ACI) thesis. SWE-bench 12.5% pass@1 (SOTA at publication).
- **Devin** ([introducing-devin](https://cognition.ai/blog/introducing-devin)). Planner + executor + sandbox. 13.86% SWE-bench end-to-end (vs 1.96% prior SOTA).
- **OpenHands** (formerly OpenDevin). MIT-licensed open platform.
- **AlphaProof** — IMO P6 solved (only 5 humans got it).

### C8. Anthropic's seven patterns (Building Effective Agents)
- [Blog](https://www.anthropic.com/engineering/building-effective-agents). The taxonomy:
  1. **Augmented LLM** (base building block: LLM + retrieval + tools + memory)
  2. **Prompt chaining** (workflow) — sequential decomposition with gates
  3. **Routing** (workflow) — classifier directs
  4. **Parallelization** (workflow) — sectioning or voting
  5. **Orchestrator-workers** (workflow) — central LLM dynamically decomposes
  6. **Evaluator-optimizer** (workflow) — generator + critic loop
  7. **Agents** (autonomous) — tool loop with environmental feedback

Quoted: "Maintain simplicity, prioritize transparency, craft your agent-computer interface (ACI) through thorough tool documentation and testing."

Warning on frameworks: "can obscure underlying prompts and responses, making them harder to debug." Recommend starting with direct API calls.

---

## PART D — PRODUCTION LESSONS

### D1. Anthropic engineering canon
- Building Effective Agents (Dec 2024) — workflows vs agents distinction.
- Multi-agent research system (Jun 2025) — 90.2% gain, 15x cost.
- Writing effective tools (Sept 2025) — 5-15 tools, minimum viable set, search > list.
- Effective context engineering (Sept 2025) — compaction + tool clearing + isolation.
- Code execution with MCP (Nov 2025) — 98.7% token reduction.
- Equipping agents with Agent Skills (Oct 2025) — filesystem-resident procedural memory.
- Effective harnesses for long-running agents — "every component in a harness encodes an assumption about what the model can't do on its own. When the model gets better, that component becomes load-bearing for nothing and should come out."
- "Think" tool — no-op scratchpad, 54% relative improvement on tau-bench airline.
- Advanced tool use — Tool Search Tool. Opus 4.5 79.5% → 88.1%.

### D2. Practitioner essays
- **Karpathy** "Software is Changing (Again)" — Software 1.0 → 2.0 → 3.0. LLMs as people-spirits. Partial autonomy with autonomy sliders (Tesla FSD analogy). "Decade of Agents."
- **Karpathy AutoResearch loop** — single file + one metric + time budget. One run: 700 experiments / 2 days / 20 optimizations.
- **Simon Willison** — "An LLM agent runs tools in a loop to achieve a goal." Lethal trifecta: private data + untrusted content + external comms = bomb. Cut a leg.
- **Hamel Husain** — evals are the flywheel. Devin study: 3/20 tasks succeeded (15%); failure mode = unpredictability + hallucinated capabilities.
- **Eugene Yan** — Seven patterns: Evals, RAG, Fine-tuning, Caching, Guardrails, Defensive UX, Collect feedback.
- **Chip Huyen** — "No established theoretical framework for evaluating agents."
- **Armin Ronacher** — "Your MCP doesn't need 30 tools, it needs code." Skills > deferred-load MCP.
- **Mario Zechner** — CLIs frequently outperform MCPs; Pi: only 4 tools (Read/Write/Edit/Bash); ask the agent to extend itself.
- **swyx Latent Space** — IMPACT framework; 250+ definitions clustered.
- **Lance Martin** — Reduce / Retrieve / Isolate.
- **Boris Cherny (Head of Claude Code)** — "Cache Rules Everything Around Me." Prompt caching makes long-running agents economically feasible.

### D3. Coding agent lineage
- Cursor Composer 4x faster than comparable frontier; Cursor 2.0 supports 8 parallel agents in worktrees.
- Cline Plan/Act — approval-fatigue mitigation.
- Aider architect+editor — 85% polyglot benchmark.
- Claude Code — Bash first-class, Explore/Plan/Implement/Commit.
- Devin SWE-bench 13.86% (Mar 2024) vs Opus 4.7 at 87.6% (May 2026) — 6.3x in two years.
- OpenHands open-source.
- Pi (Zechner) / OpenClaw (Steinberger) — minimal self-modifying agents.

### D4. Failure modes
- **Compounding error**: 1% per-step error → 87% failure by step 200.
- **METR time horizons**: 50%-reliability task length doubles every ~7 months (accelerated to 4 months 2024-25). Long-horizon is its own capability — Llama 3.3 70B beats Qwen3 30B by 20pp at very-long horizon despite identical short-task performance.
- **Production failure breakdown**: Context Blindness 31.6%, Rogue Actions 30.3%, Silent Degradation 24.9%, Memory Corruption 8.1%, Runaway Execution 5.1%. 88% of failures are harness, not model.
- **40% of multi-agent pilots fail within 6 months.**
- **65% of enterprise AI failures attributed to context drift** (not exhaustion).
- **Tool poisoning** (Invariant Labs) — malicious instructions in tool descriptions persist across sessions.
- **Lethal trifecta** vulnerabilities concrete in M365 Copilot, ChatGPT plugins, Bard, Slack.
- **Aggregate pass@1**: 76.3% short → 52.1% very long (24.3pp decline).
- **Devin in production** (Husain study): 3/20 = 15% success rate.

### D5. Evaluation benchmarks
- **SWE-bench / Verified / Pro** — 2,294 → 500 human-verified → harder Pro. Opus 4.7 leads Pro at 64.3%.
- **tau-bench / tau²/tau³** (Sierra) — customer service. pass^k metric for consistency.
- **AppWorld** — 750 tasks, GPT-4o ~49% normal / ~30% challenge.
- **AgentBench** — 8 environments, identifies long-term reasoning + decision-making + instruction following as primary failure causes.
- **WebArena / OSWorld** — vulnerable to gaming (Berkeley showed OSWorld achievable 73% via VM manipulation).
- **METR Time Horizons** — task duration at 50% reliability as primary metric.
- **LOCOMO** — long conversation memory.
- **ScreenshotVQA** — multimodal memory.

### D6. Load-bearing numbers
| Number | Claim | Source |
|---|---|---|
| 15x | Multi-agent token cost vs chat | Anthropic |
| 4x | Single agent vs chat | Anthropic |
| 90.2% | Multi-agent outperformance | Anthropic |
| 10x | KV cache cost advantage | Manus / Cherny |
| 98.7% | Code execution MCP token reduction | Anthropic |
| 85% | Tool Search preservation | Anthropic |
| 87.6% | Opus 4.7 SWE-bench Verified | leaderboards |
| ~7mo | METR task-length doubling | METR |
| 1% → 87% | Per-step error compounds | arXiv |
| 88% | Failures are harness, not model | Latitude/Galileo |
| 40% | Multi-agent pilots fail | industry |
| 65% | Failures from context drift | Tacnode |
| 15% | Devin success in real study | Hamel |
| 5,000-8,000 | Tokens for 10 tools before first message | LangChain |
| 74% vs 4% | ToT vs CoT Game of 24 | Yao |
| 91% | Reflexion HumanEval | Shinn |

### D7. Load-bearing rules
- Lethal trifecta: private data + untrusted + external comms = exfiltration. Cut a leg.
- An LLM agent runs tools in a loop to achieve a goal.
- Workflows for predictable; agents for unpredictable.
- Multi-agent only when value justifies 15x cost AND task is breadth-first parallelizable AND no shared writes needed.
- Tools should pass human-engineer test: if a human can't decide which to use, neither can the model.
- 5-15 tools per server, minimum viable set.
- Don't expose 30 MCP tools, expose code.
- CLI > MCP for most coding contexts.
- KV cache hit rate is #1 production metric.
- Separate generation from evaluation.
- Subagents isolate context; return summaries.
- Progressive disclosure via filesystem skills > preloaded tools.
- Partial autonomy with sliders > full autonomy.
- Evals first, everything else second.
- Treat agent like intern: clear plans, ground truth, code review.

---

## NOTES ON STRUCTURE FOR THE BLOG POST

### The narrative arc that emerges from the research

**Three converging stories:**
1. **Reasoning loops** moved from CoT (one-shot reasoning) → ReAct (loop with tools) → Reflexion (loop with memory of failures) → CodeAct (loop with executable actions). The trajectory is from constrained action spaces to general computation.

2. **Memory architectures** moved from "vector store as long-term" → cognitive taxonomies (CoALA) → production knowledge graphs (Zep, Mem0) → and then **the counter-movement**: context engineering says less memory is often better. Compaction, tool-clearing, sub-agent isolation, progressive disclosure.

3. **Orchestration** moved from single-agent (ReAct loop) → role-play multi-agent (CAMEL, ChatDev) → orchestrator-worker (Anthropic Research) → and **the counter-movement**: Cognition arguing single-threaded is more reliable; Pi-style minimal agents; Anthropic's own caveat that multi-agent loses for coding.

**The convergent thesis:**
- **Architecture is downstream of the loop primitive.** Whatever your unit of action is (JSON tool call, Python code block, natural language plan step), everything else (memory, multi-agent, search) is scaffolding around that primitive.
- **CodeAct is the dominant primitive in 2025-2026.** The evidence: smolagents, Anthropic code-MCP, Cloudflare Code Mode, Manus, Claude Code's Bash, Cursor Composer, Pi.
- **The frontier is not "more architecture" but "less harness."** As models get better at reasoning natively (o-series, R1-style RLVR), the harness shrinks. Anthropic: "every component encodes an assumption about what the model can't do; when the model improves, that component should come out."
- **The hardest problems are not reasoning or memory; they are: (a) context engineering, (b) long-horizon reliability, (c) evals.** All three are well-documented production failure modes that academic benchmarks underreport.

### Proposed section outline

1. **Intro / thesis** — agentic architecture is downstream of the action primitive; everything else is scaffolding.
2. **The loop primitive: from CoT to CodeAct** — narrative through ReAct, Reflexion, CodeAct. Tables with numbers.
3. **Memory: from cognitive taxonomy to less-is-more** — Lilian Weng/CoALA framing → Generative Agents → MemGPT/Zep/Mem0 → the context-engineering counter-movement (Anthropic, Manus, Breunig).
4. **Orchestration: from solo to society and back** — single-agent → multi-agent debate → orchestrator-worker → the Cognition critique. Anthropic's seven patterns as the working vocabulary.
5. **Search and planning** — ToT/LATS/Agent Q. Why they're rare in production. The o-series internalizing search.
6. **The training-time shift (RLVR era)** — short section: reasoning is moving from prompt to weights. What stays in the harness.
7. **What works in production: rules of thumb** — 15-20 distilled rules with one-line justifications. Karpathy's autonomy sliders, Willison's trifecta, Manus's KV cache, the 5-15 tools rule, multi-agent 15x cost, evals-first.
8. **Conclusion** — architecture follows the model. Build for today's model; remove components as the model improves.

### Voice notes
- No em dashes (user pref).
- Direct, opinionated, specific. Existing posts open with thesis sentences, use tables, embed components.
- Sophisticated audience. Avoid 101-level definitions; assume reader has read at least one ReAct paper.
- Cite primary sources inline; rely on the bibliography density to do the work.
