# git worktree list — 2026-12-15 00:44 PST (Xinyu's machine, paths shortened)

```
~/Desktop/ai_coding_p3/claudex    a2949ab [docs/p3-plan]
~/Desktop/ai_coding_p3/claudex-34 965e2b8 [feat/34-auth-roles]
~/Desktop/ai_coding_p3/claudex-35 f95c284 [feat/35-ui-task-list-create]
```

#34 (feat/34-auth-roles, PR #53) and #35 (feat/35-ui-task-list-create) were developed in separate worktrees; #35 branched from #34 while PR #53 was still open.

## git worktree list — 2026-12-15 20:30 PST (paths shortened)

```
~/Desktop/ai_coding_p3/claudex         [docs/p3-plan]
~/Desktop/ai_coding_p3/claudex-34      [feat/34-auth-roles]           PR #53
~/Desktop/ai_coding_p3/claudex-35      [feat/35-ui-task-list-create]  PR #63
~/Desktop/ai_coding_p3/claudex-36      [feat/36-ui-task-detail]       PR #64
~/Desktop/ai_coding_p3/claudex-37      [feat/37-ui-admin]             PR #69
~/Desktop/ai_coding_p3/claudex-40      [chore/40-deploy-vercel]       PR #73
~/Desktop/ai_coding_p3/claudex-s2docs  [docs/xinyu-sprint-2-process]  PR #67
~/Desktop/ai_coding_p3/claudex-sub     [docs/xinyu-submission]
```

#35, #36 and #37 were built in parallel worktrees stacked on each other
(each branched while the one below was still in review); #40 and the
process docs ran in their own worktrees at the same time.
