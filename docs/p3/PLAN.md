# P3 分工计划(ClaudeX · 2 人 · 截止 12/16)

> 依据:`P3_CONTEXT.md`(已获批的提案)+ 老师的 instruction/rubric。只做要求的事,不加额外功能。
> Xinyu Li(`dianzi34`)、Bo Pang(`suprcp`)。

## 0. 先认清的约束

- **只剩 5 天**:12/11(今天)→ 12/16。Sprint 1 = 12/11–12/13,Sprint 2 = 12/14–12/16,每个 sprint 3 天,正好每人每天 1 条 standup(要求 ≥3)。博客/视频/反思不能留到最后一天,**从 Sprint 2 第一天就并行写**。
- **没有 SDK/API token**:应用默认 **demo 模式**(预置响应),真实 Anthropic/OpenAI 只在用户自带 key 时启用。因此 CI、E2E 全部走 demo,零成本、结果确定。**不做 Agent SDK 加分**;Agents 要求用 `.claude/agents/` 子代理满足。
- **AI 调用放 Vercel serverless**:一次请求只跑一轮(一次 writer 或一次 reviewer),避免超时。
- **提交规范**(CLAUDE.md 已规定):人署名、无 `Co-Authored-By`、AI 使用写进 PR 描述;红提交只改 `tests/`,绿提交只改 `src/`;证据真实,缺的写"待补"。

## 1. 范围:先砍到能交付(cut line)

| 优先级 | 内容 | 满足的要求 |
|---|---|---|
| **P0** | 登录(3 角色)、建任务+清单、writer/reviewer 轮转(demo provider)、逐项 pass/fail、轮数上限、Owner 批准/拒绝、版本与反馈历史、Collaborator 只读+评论、Admin 邀请成员/分配角色 | 2+ 角色、真实用例、E2E |
| **P1** | Admin:共享清单模板;Worker 失败重试(AC-14 已有,接 UI) | |
| **P2(时间不够就砍)** | 真实 Anthropic/OpenAI provider;Admin 的 API key 加密存储 + 月度用量上限 | 提案里的 story 11 |
| **不做** | 沙箱运行代码、统计页、Stryker | |

> 若 12/14 晚 P0 还没通,P2 直接移出范围并在文档中如实说明。

## 2. 解耦:Day-0 契约(12/11,**Xinyu 起草**,1 个小 PR,**Bo 评审后合并**)

之后两人只靠接口协作:

- `src/domain/ports.ts`:`TaskRepository`、`AgentProvider`(`write()` / `review()`,返回逐项结果)、`Actor { userId, teamId, role: owner|collaborator|admin }`。
- `src/contracts/` + `docs/API.md`:路由、zod schema、错误码。
- `src/infra/fakes/`:内存版 `TaskRepository`;`DemoAgentProvider`(预置响应)。**Xinyu 全程拿 fake 做 UI/E2E;Bo 的 Prisma 实现必须通过同一套 contract tests。**
- `.env.example`:`DATABASE_URL`、`AUTH_SECRET`、`AUTH_GITHUB_ID/SECRET`、`ANTHROPIC_API_KEY`(可选)、`OPENAI_API_KEY`(可选)、`APP_MODE=demo`。
- `src/infra/container.ts`:fake → 真实的唯一切换点。
- 顺手的小修(同一 PR 或紧接):`.gitattributes`(`* text=auto eol=lf`);CLAUDE.md 去掉"HW4 / 不做 UI·DB·AI"过时条款(**第一次 CLAUDE.md 演化提交**);`main` 分支保护(要求 1 个 review)。

**唯一同步点**:12/13 晚 Sprint 1 收尾,Xinyu 把 container 切到 Bo 的 Prisma 实现。其余是异步 PR 互审。

## 3. 分工

### Xinyu —— 应用 + 体验 + 部署

| 内容 | 对应要求 |
|---|---|
| Auth.js(GitHub,JWT session)+ 3 角色权限 `authorize(actor, action)` 纯函数(**TDD #2**) | App、TDD |
| 页面:任务列表/新建、任务详情(版本对比+反馈+谁写谁审)、Owner 决定、Collaborator 评论、Admin 成员与角色(+模板) | App Quality |
| Playwright E2E(demo 模式:登录→建任务→两轮→批准)+ **Playwright MCP** 加入 `.mcp.json` 并留使用证据 | Testing、MCP |
| **Hooks**:① PreToolUse 拦截含 `Co-Authored-By` 的 `git commit`;② PostToolUse 对改过的文件跑 Prettier | Hooks |
| Vercel 项目 + 环境变量 + `deploy.yml`(**preview deploy + prod deploy on merge**) | CI/CD 2 阶段 |
| Gitleaks pre-commit(gate #1);**Definition of Done 含安全验收标准**(key 加密、不下发客户端)(gate #4) | Security |
| README + Mermaid 架构图;视频(app 部分) | Docs |

### Bo —— 领域扩展 + 数据 + 流水线 + 安全

| 内容 | 对应要求 |
|---|---|
| **角色轮转逻辑**(新领域层):writer/reviewer 分配、每轮切换、**不变式:版本的 reviewer ≠ writer**(**TDD #3**,红绿提交)+ **fast-check 属性测试(+3)** | TDD、Bonus |
| Prisma + Neon:users/teams/tasks/versions/feedback;`PrismaTaskRepository` 过 contract tests(集成测试) | App、TDD |
| `AgentProvider` 适配器:demo(默认)、Anthropic、OpenAI 骨架;`runRound` 用例按状态机驱动,一次请求一轮 | App |
| **Agent**:`.claude/agents/security-reviewer.md`(只读)+ 对一个 PR 的使用证据;兼作 SAST/安全子代理 gate #3 | Agents、Security |
| `ci.yml`:lint(ESLint+Prettier)→ `npx next typegen` + typecheck → unit/integration → Playwright E2E → `npm audit`(gate #2)→ AI review(`claude-code-action`;无 token 则用 `claude -p` 或标记限制) | CI/CD 6 阶段 |
| **Hook ③**:Stop → 跑 `typecheck` + `test` | Hooks |
| CLAUDE.md 的 OWASP Top 10 小节(独立 @import)(gate #5) | Security |
| 博客(主笔);视频(Claude Code 工作流部分) | Docs |
| P2(若做):API key 加密模块(纯函数,TDD) | Security |

### 共同

| 内容 | 做法 |
|---|---|
| 并行 + worktree | 每人同时开 2 个 worktree/分支(Xinyu:`feat/auth-roles` ∥ `feat/ui-tasks`;Bo:`feat/role-rotation` ∥ `feat/prisma-repo`),留 `git worktree list` 截图 |
| Writer/Reviewer + C.L.E.A.R. | 全部 PR 交叉评审:一方的会话写,另一方用 `/review-pr`(新会话)+ 人工签字;PR 模板强制 AI 披露 |
| Skills 使用证据 | 两人各用 `/tdd-ac`、`/review-pr` 至少一次并留日志(skills 已满足 v1→v2) |
| CLAUDE.md / memory | 谁改架构谁改文档;每个 sprint 末小结提交;开发中用 `/memory` 并截图 |
| Standup | `docs/p3/process/standups/xinyu.md`、`bo.md` 各一个文件,每天 1 条 |
| Sprint 文档 | S1 planning:Xinyu / retro:Bo;S2 planning:Bo / retro:Xinyu |
| 反思 | 各 500 字,写具体的 Claude Code 体会 |

## 4. 时间线

| 日期 | Xinyu | Bo |
|---|---|---|
| **12/11 五** | 起草并提 Day-0 契约 PR;建 issue(§5);PR 模板(C.L.E.A.R.+AI 披露);建 Neon/Vercel/secrets(§8) | 评审并合并契约 PR;**契约合并前先做不依赖它的**:`role-rotation`(纯领域)和 `ci.yml` 起步(lint/typecheck/test) |
| **12/12 六** | `authorize` TDD;UI 壳(fake)+ Vercel 绑定 | 角色轮转 TDD + fast-check;Prisma schema |
| **12/13 日** | hooks ①②;gitleaks;详情页;Sprint 1 收尾(retro 由 Bo 写) | `PrismaTaskRepository`;Stop hook;切换 container |
| **12/14 一** | **S2 planning(Bo 写)**;Admin 页;E2E + Playwright MCP | `runRound`+demo provider;security-reviewer agent;audit |
| **12/15 二** | `deploy.yml` prod;README;录视频;反思 | AI review job;覆盖率补到 ≥70%;博客发布 |
| **12/16 三(截止)** | **S2 retro(Xinyu 写)**;全 CI 绿检查;填 SUBMISSION.md;Showcase 表单 | 同左;反思 |

> 12/16 当天不要再写新功能,只做核对与提交。

## 5. Issue 清单(一 issue = 一分支 = 一 PR;AC 写成可测试条目)

Xinyu:`auth-roles`、`ui-task-list-create`、`ui-task-detail`、`ui-admin`、`e2e-demo-flow`、`hooks-commit-format`、`deploy-vercel`、`gitleaks-dod`、`readme-mermaid`
Bo:`role-rotation`、`prisma-repo`、`run-round-demo`、`ci-pipeline`、`hook-stop`、`agent-security-reviewer`、`owasp-claude-md`、`blog`
共同:`day0-contracts`、`pr-template`

## 6. 完成判定

`docs/p3/SUBMISSION.md` 每行 ✅ 且有链接;`main` 上 CI 八阶段全绿;公网 URL 能用 demo 模式走完整流程;两人提交与评审数量大致均衡。

## 7. 风险

- 5 天要做完整个全栈 + 流水线 + 交付物,**最大风险是时间**;严格按 cut line,P2 默认不做。
- AI review job 需要 `ANTHROPIC_API_KEY`;没有 token 时,如实写成"已配置、受 key 限制",不要伪造运行记录。
- Sprint 只有 3 天,standup/retro 必须当天真写,不能事后补。

## 8. 账号与密钥(谁建、怎么共享)

| 项 | 谁建 | 怎么共享 / 规则 |
|---|---|---|
| Neon 项目(PostgreSQL) | Xinyu(12/11) | 每人一个 Neon branch;连接串**私下发**(不进仓库、不进 PR),写进各自 `.env.local` |
| Vercel 项目 + 环境变量 | Xinyu | 部署需两人确认(CLAUDE.md 规则);Bo 查看权限即可 |
| GitHub Actions secrets(`DATABASE_URL` 等) | Xinyu(仓库 owner) | Bo 在 PR 里说明需要哪些 secret,Xinyu 添加 |
| `GITHUB_PAT`(GitHub MCP) | 各自生成 | 各自本机环境变量,按 `docs/hw5/MCP_SETUP_MACOS.md` 或 `MCP_SETUP.md` |
| `ANTHROPIC_API_KEY` / `OPENAI_API_KEY` | 没有则不建 | 老师说没有 SDK token;应用默认 `APP_MODE=demo` |

**AI review 的决定**:`ci.yml` 里写好 `claude-code-action` job,条件为 `secrets.ANTHROPIC_API_KEY != ''`。没有 key 时该 job 被跳过,SUBMISSION.md 如实写"已配置、无 key 未运行";如果 12/14 前拿到 key,再补一次真实运行并链接。不用别的方式伪造。

## 9. Bo 的第一天(12/11)——不用等任何人

1. 拉取分支 `docs/p3-plan`,读本文件、`CONTEXT.md`、`CLAUDE.md`。
2. 开分支 `feat/role-rotation`,按 §10 的 AC 用 `/tdd-ac` 做红→绿(纯领域,放 `src/domain/roles/`,零依赖,不需要契约)。第一件事:把 §10 的 AC 以一个 docs 提交加进 `docs/PRD.md`,再写红提交。
3. 另开 worktree 做 `ci-pipeline`:先放 lint / `npx next typegen` + typecheck / test 三个 job。
4. 评审 Xinyu 的 Day-0 契约 PR,用 `/review-pr`。
5. 写当天第一条 standup:`docs/p3/process/standups/bo.md`。

## 10. 角色轮转 AC 草稿(Bo 可在 PR 中修改,改动要说明理由)

放在 `src/domain/roles/`;沿用 PRD 的 AC 编号(现已到 AC-14,从 AC-15 起)。`AgentId = "claude" | "codex"`。

```ts
type RoleMode =
  | { kind: "fixed"; writer: AgentId; reviewer: AgentId }
  | { kind: "alternate"; first: AgentId }; // first = 第 0 轮的 writer
assignRoles(mode: RoleMode, round: number): { writer: AgentId; reviewer: AgentId }
```

`round` 对应版本序号:0 = 第一版,1 = 第一次修订,依此类推(与 `revisionRound` 对齐)。

- **AC-15** 给定 `fixed` 模式,当 `writer` 与 `reviewer` 不同时,任意合法 `round` 都返回配置的那一对。
- **AC-16** 给定 `fixed` 模式且 `writer === reviewer`,当调用 `assignRoles`,抛出 `ValidationError`(`field: "reviewer"`)。
- **AC-17** 给定 `alternate` 且 `first = "claude"`,第 0 轮 writer 是 claude、reviewer 是 codex;第 1 轮对调(codex 写、claude 审);第 2 轮回到第 0 轮的分配。`first = "codex"` 同理。
- **AC-18**(属性,用 fast-check)对任意合法模式和任意 `round` ∈ [0, 1000],`writer !== reviewer`。
- **AC-19** 给定 `round` 为负数、小数、`NaN` 或 `Infinity`,抛出 `ValidationError`(`field: "round"`)。
- **AC-20** 给定一个已记录 writer 的版本,当另一个 agent 要审它时,若该 agent 就是 writer,`assertNotSelfReview(version, reviewer)` 抛出 `ValidationError`;否则无返回值,输入不变。

约束:纯函数、不可变、不抛出原始 `Error`(沿用 `src/domain/workflow/errors.ts` 的类型);测试放 `tests/unit/roles/`,名称以 AC 编号开头。
