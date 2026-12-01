/**
 * Novaclaw 静态演示 Mock 层
 * ---------------------------------------------
 * 用途：将 miniclaw 前端以纯静态方式托管（Vercel / Cloudflare Pages），
 *       通过拦截 window.fetch 与 stub WebSocket，让真实 UI 在无后端环境下
 *       以演示数据完整渲染。仅供简历/作品展示，不具备真实功能。
 *
 * 原则：
 *  1. 只拦截同源 /api/* 与 /ws 请求，其余（静态资源）原样放行；
 *  2. 认证三件套（/api/auth/me、/api/auth/status、外观配置）精确 mock，
 *     保证AuthGuard 直接放行进入主界面；
 *  3. 核心页面（工作区列表、消息、定时任务、Skills、MCP、Plugins、
 *     Agent Profiles、用量）返回与前端 store 类型对齐的演示数据；
 *  4. 未覆盖的 /api 请求走通用兜底，保证页面不崩；
 *  5. 所有数据仅在内存中，刷新即恢复演示态。
 */
(function () {
  if (window.__MINICLAW_DEMO_MOCK__) return;
  window.__MINICLAW_DEMO_MOCK__ = true;

  var BOOT = Date.now();
  function iso(minutesAgo) {
    return new Date(BOOT - minutesAgo * 60000).toISOString();
  }

  /* ------------------------------------------------------------------ *
   * 演示数据（与 web/src 中各 store 的 TypeScript 类型对齐）
   * ------------------------------------------------------------------ */

  var ALL_PERMISSIONS = [
    'manage_system_config',
    'manage_group_env',
    'manage_users',
    'manage_invites',
    'view_audit_log',
    'manage_billing',
  ];

  var demoUser = {
    id: 'u-demo-001',
    username: 'demo',
    display_name: 'Demo',
    role: 'admin',
    status: 'active',
    permissions: ALL_PERMISSIONS,
    must_change_password: false,
    disable_reason: null,
    notes: null,
    created_at: iso(60 * 24 * 90),
    last_login_at: iso(5),
    last_active_at: iso(1),
    deleted_at: null,
    avatar_emoji: '🛠️',
    avatar_color: '#0f766e',
    avatar_url: null,
    ai_name: 'Novaclaw 助手',
    ai_avatar_emoji: '🤖',
    ai_avatar_color: '#0f766e',
    ai_avatar_url: null,
    default_require_mention: false,
  };

  var demoAppearance = {
    appName: 'Novaclaw',
    aiName: 'Novaclaw 助手',
    aiAvatarEmoji: '🤖',
    aiAvatarColor: '#0f766e',
    aiAvatarUrl: null,
    aiAvatarMode: 'emoji',
  };

  // 工作区列表：key 为 chat_jid，folder 为路由参数（/chat/:groupFolder）
  var groups = {
    'web:home': {
      name: '主工作区',
      folder: 'home',
      added_at: iso(60 * 24 * 80),
      interaction_mode: 'assistant',
      kind: 'home',
      is_home: true,
      is_my_home: true,
      can_modify: true,
      editable: true,
      deletable: false,
      execution_mode: 'container',
      created_by: 'u-demo-001',
      lastMessage: '好的，日报已生成并发送到飞书群。',
      lastMessageTime: iso(12),
    },
    'feishu:product-team': {
      name: '产品研发群（飞书）',
      folder: 'product-team',
      added_at: iso(60 * 24 * 60),
      interaction_mode: 'assistant',
      kind: 'feishu',
      can_modify: true,
      editable: true,
      deletable: true,
      execution_mode: 'container',
      conversation_source: 'feishu_thread',
      conversation_nav_mode: 'horizontal_threads',
      created_by: 'u-demo-001',
      lastMessage: '已把本周缺陷清单整理成表格，附件见群文件。',
      lastMessageTime: iso(48),
    },
    'telegram:alpha-research': {
      name: '行业日报（Telegram）',
      folder: 'alpha-research',
      added_at: iso(60 * 24 * 40),
      interaction_mode: 'proactive',
      kind: 'web',
      can_modify: true,
      editable: true,
      deletable: true,
      execution_mode: 'host',
      created_by: 'u-demo-001',
      lastMessage: '今日行业日报已推送：3 条值得关注的技术动态。',
      lastMessageTime: iso(180),
    },
    'web:ops-agent': {
      name: '运维巡检助手（Web）',
      folder: 'ops-agent',
      added_at: iso(60 * 24 * 15),
      interaction_mode: 'assistant',
      kind: 'web',
      can_modify: true,
      editable: true,
      deletable: true,
      execution_mode: 'container',
      created_by: 'u-demo-001',
      lastMessage: '巡检完成：2 个告警已自动生成处理建议。',
      lastMessageTime: iso(300),
    },
  };

  // 消息：API 返回 DESC（新→旧），store 内部自行反转
  var homeMessages = [
    ['m-01', 'demo', 'Demo', '帮我把昨晚群里讨论的部署问题整理成工单，明天早上 9 点提醒我跟进。', false, 95],
    ['m-02', 'miniclaw', 'Novaclaw 助手', '已完成：\n\n1. 识别出 2 个部署相关讨论串，生成工单 `TCK-1042`（Runner 超时）与 `TCK-1043`（镜像拉取失败）；\n2. 已创建定时任务「工单跟进提醒」，cron `0 9 * * *`，明天 09:00 触发。', true, 94],
    ['m-03', 'demo', 'Demo', '巡检助手最近几天有什么发现？', false, 60],
    ['m-04', 'miniclaw', 'Novaclaw 助手', '运维巡检工作区近 7 天共执行 21 次巡检，发现并自动处置了 2 类问题：\n- 磁盘水位超过 80%（已清理构建缓存）；\n- 一个定时任务连续失败 3 次后进入退避（已定位为容器配额不足）。', true, 58],
    ['m-05', 'demo', 'Demo', '把「行业日报」任务的模型换成更快的那个，并把输出整理成三个要点。', false, 30],
    ['m-06', 'miniclaw', 'Novaclaw 助手', '已更新任务配置：模型切换为快速档，输出模板改为「三要点速览」。明天 08:30 生效。', true, 29],
    ['m-07', 'demo', 'Demo', '今天的工作总结一下发我。', false, 13],
    ['m-08', 'miniclaw', 'Novaclaw 助手', '**今日工作日报**\n\n- 📌 新建工单 2 个（部署链路）\n- ⏰ 调整定时任务 1 个（行业日报模板）\n- 🔧 运维巡检 21 次，自动处置 2 类告警\n- 📄 生成日报本条并投递到当前会话\n\n好的，日报已生成并发送到飞书群。', true, 12],
  ].map(function (r) {
    return {
      id: r[0],
      chat_jid: 'web:home',
      source_jid: 'web:home',
      sender: r[1],
      sender_name: r[2],
      content: r[3],
      timestamp: iso(r[5]),
      is_from_me: r[4],
      token_usage: r[4] ? 'in:1.2k out:0.4k' : undefined,
      turn_id: 'turn-' + r[0],
      session_id: 'sess-home',
      source_kind: r[4] ? 'sdk_final' : null,
      finalization_reason: r[4] ? 'completed' : null,
    };
  });

  var teamMessages = [
    ['t-01', 'feishu-user-a', '产品同学', '@Novaclaw 帮我看看这周飞书话题里有哪些未闭环的需求讨论', false, 120],
    ['t-02', 'miniclaw', 'Novaclaw 助手', '本周共识别 5 个话题串，其中 3 个存在未闭环项：\n\n1. **移动端登录态**——待确认灰度范围；\n2. **导出性能**——等待后端给出压测数据；\n3. **飞书卡片样式**——设计稿未对齐。\n\n已按话题生成独立会话，可分别继续追踪。', true, 118],
    ['t-03', 'feishu-user-b', '研发同学', '@Novaclaw 把第 2 个讨论串转成定时任务，每天同步一次进展', false, 55],
    ['t-04', 'miniclaw', 'Novaclaw 助手', '已创建 Runtime Session 并绑定该话题，任务「导出性能进展同步」每天 10:00 运行，结果自动回贴到原话题。', true, 54],
  ].map(function (r) {
    return {
      id: r[0],
      chat_jid: 'feishu:product-team',
      source_jid: 'feishu:product-team',
      sender: r[1],
      sender_name: r[2],
      content: r[3],
      timestamp: iso(r[5]),
      is_from_me: r[4],
      turn_id: 'turn-' + r[0],
      session_id: 'sess-team',
      source_kind: r[4] ? 'sdk_final' : null,
      finalization_reason: r[4] ? 'completed' : null,
    };
  });

  var researchMessages = [
    ['r-01', 'miniclaw', 'Novaclaw 助手', '📤 **今日行业日报**（Telegram 定时推送）\n\n1. Agent Runtime 生态本周发布两个重要版本，运行时隔离成为共同方向；\n2. 多渠道消息可靠性投递（Inbox/Turn/Outbox 状态机）关注度上升；\n3. 自托管工作台与 SaaS 的成本拐点在 5 人团队规模。', true, 180],
  ].map(function (r) {
    return {
      id: r[0],
      chat_jid: 'telegram:alpha-research',
      source_jid: 'telegram:alpha-research',
      sender: r[1],
      sender_name: r[2],
      content: r[3],
      timestamp: iso(r[5]),
      is_from_me: r[4],
      source_kind: 'scheduled_task_result',
      finalization_reason: 'completed',
    };
  });

  var opsMessages = [
    ['o-01', 'miniclaw', 'Novaclaw 助手', '✅ 巡检完成（耗时 42s）\n\n- 磁盘水位：71%（阈值 80%，正常）\n- 容器并发：6/20\n- 队列积压：0\n- 告警：2 条已生成处理建议，详见上一条消息。', true, 300],
  ].map(function (r) {
    return {
      id: r[0],
      chat_jid: 'web:ops-agent',
      source_jid: 'web:ops-agent',
      sender: r[1],
      sender_name: r[2],
      content: r[3],
      timestamp: iso(r[5]),
      is_from_me: r[4],
      source_kind: 'scheduled_task_result',
      finalization_reason: 'completed',
    };
  });

  var messagesByJid = {
    'web:home': homeMessages,
    'feishu:product-team': teamMessages,
    'telegram:alpha-research': researchMessages,
    'web:ops-agent': opsMessages,
  };

  var tasks = [
    {
      id: 'task-001',
      group_folder: 'home',
      chat_jid: 'web:home',
      prompt: '每天早上 9 点整理未闭环工单，输出跟进清单并发送到当前会话。',
      schedule_type: 'cron',
      schedule_value: '0 9 * * *',
      context_mode: 'group',
      execution_type: 'agent',
      next_run: new Date(BOOT + 18 * 3600 * 1000).toISOString(),
      last_run: iso(60 * 20),
      last_result: '已生成 2 条跟进项。',
      status: 'active',
      created_at: iso(60 * 24 * 6),
      execution_mode: 'container',
      revision: 3,
      updated_at: iso(60 * 26),
      current_run: null,
      last_run_summary: null,
    },
    {
      id: 'task-002',
      group_folder: 'alpha-research',
      chat_jid: 'telegram:alpha-research',
      prompt: '收集 Agent Runtime 与多渠道消息投递领域的当日动态，按三要点速览推送到 Telegram。',
      schedule_type: 'cron',
      schedule_value: '30 8 * * *',
      context_mode: 'isolated',
      execution_type: 'agent',
      next_run: new Date(BOOT + 16 * 3600 * 1000).toISOString(),
      last_run: iso(180),
      last_result: '日报已推送，3 条要点。',
      status: 'active',
      created_at: iso(60 * 24 * 30),
      execution_mode: 'container',
      revision: 5,
      updated_at: iso(60 * 2),
      current_run: null,
      last_run_summary: null,
    },
    {
      id: 'task-003',
      group_folder: 'ops-agent',
      chat_jid: 'web:ops-agent',
      prompt: '每 30 分钟巡检一次：磁盘水位、容器并发、队列积压，异常时生成处理建议。',
      schedule_type: 'interval',
      schedule_value: '1800000',
      context_mode: 'isolated',
      execution_type: 'agent',
      next_run: new Date(BOOT + 12 * 60000).toISOString(),
      last_run: iso(30),
      last_result: '巡检正常。',
      status: 'active',
      created_at: iso(60 * 24 * 15),
      execution_mode: 'host',
      revision: 1,
      updated_at: iso(60 * 24 * 15),
      current_run: null,
      last_run_summary: null,
    },
    {
      id: 'task-004',
      group_folder: 'product-team',
      chat_jid: 'feishu:product-team',
      prompt: '每天 10 点同步「导出性能」话题的讨论进展，回贴到原飞书话题。',
      schedule_type: 'cron',
      schedule_value: '0 10 * * 1-5',
      context_mode: 'group',
      execution_type: 'agent',
      next_run: new Date(BOOT + 17 * 3600 * 1000).toISOString(),
      last_run: iso(60 * 19),
      last_result: '已回贴到原话题。',
      status: 'paused',
      created_at: iso(60 * 24 * 8),
      execution_mode: 'container',
      revision: 2,
      updated_at: iso(60 * 10),
      current_run: null,
      last_run_summary: null,
    },
  ];

  var skills = {
    skills: [
      {
        id: 'skill-doc-writer',
        name: 'doc-writer',
        description: '把会话内容整理为结构化日报、工单或技术文档。',
        source: 'user',
        sourceKey: 'doc-writer',
        effective: true,
        enabled: true,
        userInvocable: true,
        allowedTools: [],
        argumentHint: null,
        updatedAt: iso(60 * 24 * 20),
        files: [{ name: 'SKILL.md', type: 'file', size: 4096 }],
      },
      {
        id: 'skill-ops-inspect',
        name: 'ops-inspect',
        description: '磁盘/容器/队列三维巡检，异常时生成处置建议。',
        source: 'user',
        sourceKey: 'ops-inspect',
        effective: true,
        enabled: true,
        userInvocable: true,
        allowedTools: [],
        argumentHint: null,
        updatedAt: iso(60 * 24 * 12),
        files: [{ name: 'SKILL.md', type: 'file', size: 3584 }],
      },
      {
        id: 'skill-web-research',
        name: 'web-research',
        description: '多来源检索并交叉验证，输出带引用的研究简报。',
        source: 'user',
        sourceKey: 'web-research',
        effective: true,
        enabled: true,
        userInvocable: true,
        allowedTools: [],
        argumentHint: null,
        updatedAt: iso(60 * 24 * 33),
        files: [{ name: 'SKILL.md', type: 'file', size: 2867 }],
      },
    ],
  };

  var mcpServers = {
    servers: [
      {
        id: 'mcp-01',
        name: 'workspace-fs',
        description: '工作区文件读写与目录浏览（Novaclaw 内置 MCP）。',
        enabled: true,
        createdAt: iso(60 * 24 * 50),
      },
      {
        id: 'mcp-02',
        name: 'scheduler',
        description: '定时任务的创建、暂停与运行记录查询。',
        enabled: true,
        createdAt: iso(60 * 24 * 50),
      },
    ],
  };

  var agentProfiles = {
    profiles: [
      {
        id: 'profile-default',
        owner_user_id: 'u-demo-001',
        name: '默认助手',
        identity_prompt: '你是 Novaclaw 工作台中的默认助手，负责跨渠道消息应答、任务编排与文件整理。',
        soul_prompt: '简洁、可核验、不臆测；先给结论再给依据。',
        agents_prompt: '收到请求先判断是否需要工具；多步任务先列计划再执行；失败时降级并说明原因。',
        tools_prompt: '优先使用工作区文件与调度 MCP；外部检索需交叉验证。',
        prompt_mode: 'append',
        include_claude_preset: true,
        avatar_emoji: '🤖',
        avatar_color: '#0f766e',
        avatar_url: null,
        model_config_id: null,
        runtime_policy: {
          reasoning: { effort: 'medium' },
          skills: { mode: 'inherit', ids: [] },
          mcp: { mode: 'inherit', ids: [] },
        },
        identity_hash: 'demo-hash-default',
        version: 4,
        is_default: true,
        status: 'active',
        created_at: iso(60 * 24 * 70),
        updated_at: iso(60 * 24 * 2),
      },
      {
        id: 'profile-ops',
        owner_user_id: 'u-demo-001',
        name: '运维巡检员',
        identity_prompt: '你是运维巡检 Agent，专注基础设施水位、容器并发与队列健康。',
        soul_prompt: '',
        agents_prompt: '巡检按磁盘→容器→队列顺序执行；任何异常必须附带可执行的处理建议。',
        tools_prompt: '只使用巡检与调度相关工具。',
        prompt_mode: 'append',
        include_claude_preset: true,
        avatar_emoji: '🛡️',
        avatar_color: '#15803d',
        avatar_url: null,
        model_config_id: null,
        runtime_policy: {
          reasoning: { effort: 'medium' },
          skills: { mode: 'inherit', ids: [] },
          mcp: { mode: 'inherit', ids: [] },
        },
        identity_hash: 'demo-hash-ops',
        version: 2,
        is_default: false,
        status: 'active',
        created_at: iso(60 * 24 * 15),
        updated_at: iso(60 * 24 * 15),
      },
    ],
    model_configs: [
      {
        id: 'mc-default',
        name: '主力模型',
        type: 'official',
        enabled: true,
        anthropic_model: 'claude-sonnet-4-5',
        is_default: true,
      },
      {
        id: 'mc-fast',
        name: '快速档',
        type: 'third_party',
        enabled: true,
        anthropic_model: 'claude-haiku-4-5',
        is_default: false,
      },
    ],
    default_model_config_id: 'mc-default',
  };

  var agentsByJid = {
    'web:home': [
      {
        id: 'agent-main-home',
        name: '主会话',
        prompt: 'Main Session',
        status: 'idle',
        kind: 'conversation',
        created_at: iso(60 * 24 * 80),
        last_active_at: iso(12),
        latest_message: {
          content: '好的，日报已生成并发送到飞书群。',
          timestamp: iso(12),
        },
        source_kind: 'manual',
        title_source: 'manual',
      },
    ],
    'feishu:product-team': [
      {
        id: 'agent-thread-1',
        name: '话题：导出性能讨论',
        prompt: 'Feishu Runtime Session',
        status: 'idle',
        kind: 'conversation',
        created_at: iso(60 * 24 * 9),
        last_active_at: iso(54),
        source_kind: 'feishu_thread',
        thread_id: 'om_0001',
        title_source: 'feishu_root',
      },
      {
        id: 'agent-thread-2',
        name: '话题：移动端登录态',
        prompt: 'Feishu Runtime Session',
        status: 'idle',
        kind: 'conversation',
        created_at: iso(60 * 24 * 7),
        last_active_at: iso(60 * 30),
        source_kind: 'feishu_thread',
        thread_id: 'om_0002',
        title_source: 'feishu_root',
      },
    ],
    'telegram:alpha-research': [
      {
        id: 'agent-research-1',
        name: '日报生成会话',
        prompt: 'Isolated Scheduled Run',
        status: 'completed',
        kind: 'task',
        created_at: iso(185),
        completed_at: iso(180),
        result_summary: '日报已推送。',
      },
    ],
    'web:ops-agent': [
      {
        id: 'agent-ops-1',
        name: '巡检会话',
        prompt: 'Isolated Scheduled Run',
        status: 'idle',
        kind: 'conversation',
        created_at: iso(60 * 24 * 15),
        last_active_at: iso(300),
      },
    ],
  };

  // 可绑定的 IM 群（渠道绑定弹层）：/api/groups/<jid>/im-groups
  var imGroupsByJid = {
    'web:home': [
      {
        jid: 'feishu:oc_nova_demo_01',
        name: '产品研发群',
        added_at: iso(60 * 24 * 55),
        channel_account_id: 'acc-feishu-01',
        channel_account_name: 'Novaclaw 飞书机器人',
        bound_agent_id: 'agent-main-home',
        bound_main_jid: 'web:home',
        bound_workspace_jid: 'web:home',
        bound_target_name: '主工作区',
        bound_workspace_name: '主工作区',
        reply_policy: 'source_only',
        member_count: 12,
        channel_type: 'feishu',
        activation_mode: 'always',
        audience_mode: 'everyone',
        require_mention: false,
        owner_im_id: 'ou_demo_owner',
        binding_mode: 'single_context',
        routing_mode: 'single_session',
        is_thread_capable: false,
        conversation_kind: 'group',
        sender_allowlist_locked: false,
      },
      {
        jid: 'telegram:tg_nova_demo_01',
        name: '部署告警推送群',
        added_at: iso(60 * 24 * 30),
        channel_account_id: 'acc-tg-01',
        channel_account_name: 'Novaclaw Telegram Bot',
        bound_agent_id: 'agent-main-home',
        bound_main_jid: 'web:home',
        bound_workspace_jid: 'web:home',
        bound_target_name: '主工作区',
        bound_workspace_name: '主工作区',
        reply_policy: 'source_only',
        member_count: 5,
        channel_type: 'telegram',
        activation_mode: 'auto',
        audience_mode: 'everyone',
        owner_im_id: 'tg_demo_owner',
        binding_mode: 'single_context',
        routing_mode: 'single_session',
        conversation_kind: 'group',
        sender_allowlist_locked: false,
      },
    ],
    'feishu:product-team': [
      {
        jid: 'feishu:oc_nova_demo_01',
        name: '产品研发群',
        added_at: iso(60 * 24 * 55),
        channel_account_id: 'acc-feishu-01',
        channel_account_name: 'Novaclaw 飞书机器人',
        bound_agent_id: 'agent-thread-1',
        bound_main_jid: 'feishu:product-team',
        bound_workspace_jid: 'feishu:product-team',
        bound_target_name: '产品研发群（飞书）',
        bound_workspace_name: '产品研发群（飞书）',
        reply_policy: 'source_only',
        member_count: 12,
        channel_type: 'feishu',
        activation_mode: 'when_mentioned',
        audience_mode: 'everyone',
        require_mention: true,
        owner_im_id: 'ou_demo_owner',
        binding_mode: 'thread_map',
        routing_mode: 'thread_map',
        is_thread_capable: true,
        conversation_kind: 'group',
        sender_allowlist_locked: false,
      },
    ],
    'telegram:alpha-research': [
      {
        jid: 'telegram:tg_nova_demo_02',
        name: '投研日报订阅群',
        added_at: iso(60 * 24 * 40),
        channel_account_id: 'acc-tg-01',
        channel_account_name: 'Novaclaw Telegram Bot',
        bound_agent_id: 'agent-research-1',
        bound_main_jid: 'telegram:alpha-research',
        bound_workspace_jid: 'telegram:alpha-research',
        bound_target_name: '行业日报（Telegram）',
        bound_workspace_name: '行业日报（Telegram）',
        reply_policy: 'source_only',
        member_count: 8,
        channel_type: 'telegram',
        activation_mode: 'always',
        audience_mode: 'owner_only',
        require_mention: false,
        owner_im_id: 'tg_demo_owner',
        binding_mode: 'single_context',
        routing_mode: 'single_session',
        conversation_kind: 'group',
        sender_allowlist_locked: true,
      },
    ],
    'web:ops-agent': [],
  };

  // 用量：/api/usage/stats，breakdown/daily 为按日期聚合的行数组
  //（形状对齐 stores/usage.ts 的 RawUsageResponse）
  var usageModels = ['claude-sonnet-4-5', 'claude-haiku-4-5'];
  var usageDaily = [];
  var usageBreakdown = [];
  for (var i = 13; i >= 0; i--) {
    var day = new Date(BOOT - i * 86400000).toISOString().slice(0, 10);
    var dIn = 130000 + Math.floor(Math.random() * 90000);
    var dOut = 32000 + Math.floor(Math.random() * 24000);
    usageDaily.push({
      date: day,
      input_tokens: dIn,
      output_tokens: dOut,
      cache_read_tokens: 40000 + Math.floor(Math.random() * 30000),
      cache_creation_tokens: 2000,
      reasoning_tokens: 5000,
      run_count: 60 + Math.floor(Math.random() * 50),
      cost_usd: +(dIn / 1e6 * 3 + dOut / 1e6 * 15).toFixed(2),
      provider_estimated_cost_usd: +(dIn / 1e6 * 3 + dOut / 1e6 * 15).toFixed(2),
      request_count: 70 + Math.floor(Math.random() * 40),
    });
    // 每天拆两条模型行
    for (var mi = 0; mi < usageModels.length; mi++) {
      var share = mi === 0 ? 0.75 : 0.25;
      usageBreakdown.push({
        date: day,
        model: usageModels[mi],
        user_id: 'u-demo-001',
        agent_id: null,
        agent_name: null,
        group_folder: null,
        workspace_name: null,
        source: null,
        input_tokens: Math.floor(dIn * share),
        output_tokens: Math.floor(dOut * share),
        cache_read_tokens: Math.floor(40000 * share),
        cache_creation_tokens: 1000,
        reasoning_tokens: 2500,
        cost_usd: +(dIn * share / 1e6 * 3 + dOut * share / 1e6 * 15).toFixed(2),
        provider_estimated_cost_usd: +(dIn * share / 1e6 * 3 + dOut * share / 1e6 * 15).toFixed(2),
        request_count: Math.floor(70 * share) + 5,
        run_count: Math.floor(60 * share) + 3,
      });
    }
  }

  var usageTotals = usageBreakdown.reduce(function (acc, r) {
    acc.in += r.input_tokens;
    acc.out += r.output_tokens;
    acc.cost += r.cost_usd;
    acc.reqs += r.request_count;
    return acc;
  }, { in: 0, out: 0, cost: 0, reqs: 0 });

  var usageStats = {
    window: {
      from: new Date(BOOT - 13 * 86400000).toISOString().slice(0, 10),
      to: new Date(BOOT).toISOString().slice(0, 10),
      days: 14,
      timezone: 'Asia/Shanghai',
    },
    days: 14,
    summary: {
      inputTokens: usageTotals.in,
      outputTokens: usageTotals.out,
      cacheReadTokens: 560000,
      cacheCreationTokens: 28000,
      reasoningTokens: 70000,
      totalTokens: usageTotals.in + usageTotals.out + 658000,
      providerEstimatedCostUSD: +usageTotals.cost.toFixed(2),
      runCount: usageTotals.reqs,
      modelCallCount: usageTotals.reqs,
    },
    breakdown: usageBreakdown,
    daily: usageDaily,
    attributions: {},
  };

  // ---- 计费演示数据（形状对齐 stores/billing.ts） ----
  var demoPlanFree = {
    id: 'plan-free', name: 'Free', description: '入门版：基础工作区与单渠道接入', tier: 1,
    monthly_cost_usd: 0, monthly_token_quota: 2000000, monthly_cost_quota: 5,
    max_groups: 3, max_concurrent_containers: 1, max_im_channels: 2, max_mcp_servers: 3,
    max_storage_mb: 512, allow_overage: false,
    features: ['3 个工作区', '单渠道接入', '社区支持'],
    is_default: true, is_active: true,
    daily_cost_quota: 0.5, weekly_cost_quota: 2.5, daily_token_quota: 200000, weekly_token_quota: 1000000,
  };
  var demoPlanPro = {
    id: 'plan-pro', name: 'Pro', description: '专业版：更高配额、容器执行与全渠道接入', tier: 2,
    monthly_cost_usd: 19.99, monthly_token_quota: 20000000, monthly_cost_quota: 50,
    max_groups: 10, max_concurrent_containers: 5, max_im_channels: 10, max_mcp_servers: 10,
    max_storage_mb: 10240, allow_overage: true,
    features: ['10 个工作区', '全渠道接入', '容器执行', '优先支持'],
    is_default: false, is_active: true,
    daily_cost_quota: 3, weekly_cost_quota: 15, daily_token_quota: 1500000, weekly_token_quota: 7000000,
  };
  var demoSubscription = {
    id: 'sub-demo-01', user_id: 'u-demo-001', plan_id: 'plan-pro', status: 'active',
    started_at: iso(60 * 24 * 30), expires_at: new Date(BOOT + 30 * 86400000).toISOString(),
    cancelled_at: null, auto_renew: true, trial_ends_at: null, notes: null, created_at: iso(60 * 24 * 30),
  };
  var demoMonthlyUsage = {
    user_id: 'u-demo-001', month: '2026-12',
    total_input_tokens: 3740000, total_output_tokens: 980000,
    total_cost_usd: 12.8, message_count: 316, updated_at: iso(30),
  };
  var demoTransactions = [
    { id: 3, user_id: 'u-demo-001', type: 'consumption', amount_usd: -1.24, balance_after: 96.4, description: '12-01 智能体用量结算', reference_type: 'usage', reference_id: null, actor_id: null, source: null, operator_type: null, notes: null, created_at: iso(60) },
    { id: 2, user_id: 'u-demo-001', type: 'consumption', amount_usd: -4.16, balance_after: 97.64, description: '11-30 智能体用量结算', reference_type: 'usage', reference_id: null, actor_id: null, source: null, operator_type: null, notes: null, created_at: iso(60 * 26) },
    { id: 1, user_id: 'u-demo-001', type: 'deposit', amount_usd: 100, balance_after: 101.8, description: '订阅续费赠送', reference_type: 'subscription', reference_id: 'sub-demo-01', actor_id: null, source: null, operator_type: null, notes: null, created_at: iso(60 * 24 * 30) },
  ];
  var demoRevenueTrend = (function () {
    var months = ['2026-01','2026-02','2026-03','2026-04','2026-05','2026-06','2026-07','2026-08','2026-09','2026-10','2026-11','2026-12'];
    return months.map(function (m, i) {
      return { month: m, revenue: +(19.99 * (1 + i * 0.4)).toFixed(2), users: 1 + Math.floor(i * 0.35) };
    });
  })();
  var demoUserBillingOverview = [
    { user_id: 'u-demo-001', username: 'demo', display_name: 'Demo', role: 'admin', plan_id: 'plan-pro', plan_name: 'Pro', balance_usd: 96.4, current_month_cost: 12.8, access_allowed: true, access_block_type: null, access_reason: null, min_balance_usd: 0.01 },
    { user_id: 'u-002', username: 'alice', display_name: 'Alice', role: 'member', plan_id: 'plan-pro', plan_name: 'Pro', balance_usd: 41.2, current_month_cost: 6.9, access_allowed: true, access_block_type: null, access_reason: null, min_balance_usd: 0.01 },
    { user_id: 'u-003', username: 'bob', display_name: 'Bob', role: 'member', plan_id: 'plan-free', plan_name: 'Free', balance_usd: 0.8, current_month_cost: 0.4, access_allowed: true, access_block_type: null, access_reason: null, min_balance_usd: 0.01 },
  ];
  var demoRedeemCodes = [
    { code: 'NOVA-PRO-8KX2', type: 'subscription', value_usd: null, plan_id: 'plan-pro', duration_days: 30, batch_id: 'batch-01', max_uses: 50, used_count: 12, expires_at: new Date(BOOT + 60 * 86400000).toISOString(), created_by: 'u-demo-001', notes: '内测兑换码', created_at: iso(60 * 24 * 20) },
    { code: 'NOVA-USD-10', type: 'balance', value_usd: 10, plan_id: null, duration_days: null, batch_id: 'batch-02', max_uses: 100, used_count: 37, expires_at: null, created_by: 'u-demo-001', notes: null, created_at: iso(60 * 24 * 45) },
  ];

  var demoAuditLogs = [
    { id: 3, event_type: 'plan.assigned', user_id: 'u-002', actor_id: 'u-demo-001', details: { plan_id: 'plan-pro', duration_days: 30 }, created_at: iso(60 * 30) },
    { id: 2, event_type: 'balance.adjusted', user_id: 'u-003', actor_id: 'u-demo-001', details: { amount_usd: 5, description: '补偿赠送' }, created_at: iso(60 * 50) },
    { id: 1, event_type: 'redeem.used', user_id: 'u-002', actor_id: 'u-002', details: { code: 'NOVA-PRO-8KX2' }, created_at: iso(60 * 70) },
  ];

  var demoDailyUsage = (function () {
    var rows = [];
    for (var i = 13; i >= 0; i--) {
      rows.push({
        user_id: 'u-demo-001',
        date: new Date(BOOT - i * 86400000).toISOString().slice(0, 10),
        total_input_tokens: 150000 + Math.floor(Math.random() * 90000),
        total_output_tokens: 40000 + Math.floor(Math.random() * 25000),
        total_cost_usd: +(0.8 + Math.random() * 1.6).toFixed(2),
        message_count: 18 + Math.floor(Math.random() * 20),
      });
    }
    return rows;
  })();

  /* ------------------------------------------------------------------ *
   * 路由匹配与 fetch 拦截
   * ------------------------------------------------------------------ */

  function normalizePath(url) {
    try {
      var u = new URL(url, window.location.origin);
      if (u.origin !== window.location.origin) return null;
      var p = u.pathname;
      // 兼容子路径部署（BASE_URL 非根时）
      p = p.replace(/^\/[^/]*\/api\//, '/api/').replace(/^\/api\//, '/api/');
      if (p.indexOf('/api/') !== 0) return null;
      return { path: p, search: u.search };
    } catch (e) {
      return null;
    }
  }

  function json(body, status) {
    return new Response(JSON.stringify(body == null ? {} : body), {
      status: status || 200,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  function matchJid(path, prefix) {
    // /api/groups/<jid>/xxx  —— jid 内含冒号，需整体 decode
    var rest = path.slice(prefix.length);
    return decodeURIComponent(rest);
  }

  /* ------------------------------------------------------------------ *
   * 模拟对话：根据用户输入关键词选择预设回复，经 WebSocket new_message
   * 事件推送给 UI（与真实前端的收消息通道一致），约 1.6s 后送达。
   * ------------------------------------------------------------------ */
  var cannedReplies = [
    {
      keywords: ['任务', '定时', '提醒', '调度'],
      text: '已收到。定时任务这边我核对了一下：\n\n- 「工单跟进提醒」cron `0 9 * * *`，明天 09:00 触发；\n- 「行业日报」每天 08:30 推送到 Telegram；\n- 「运维巡检」每 30 分钟一次，最近 3 次全部正常。\n\n需要我调整哪个任务的计划或输出模板，直接说就行。',
    },
    {
      keywords: ['日报', '总结', '汇总'],
      text: '**今日工作日报**\n\n- 📌 新建工单 2 个（部署链路）\n- ⏰ 调整定时任务 1 个（行业日报模板）\n- 🔧 运维巡检 21 次，自动处置 2 类告警\n- 📄 生成日报并投递到当前会话\n\n（静态演示数据，回复由本地 Mock 生成）',
    },
    {
      keywords: ['巡检', '告警', '运维', '监控'],
      text: '巡检结果：\n\n- 磁盘水位 71%（阈值 80%，正常）\n- 容器并发 6/20\n- 队列积压 0\n- 近 7 天累计自动处置 2 类告警\n\n当前没有需要人工介入的事项。',
    },
    {
      keywords: ['渠道', '绑定', '飞书', 'telegram', '群'],
      text: '当前渠道绑定情况：\n\n- 飞书「产品研发群」→ 已绑定本工作区（话题群按话题建立独立会话）\n- Telegram「部署告警推送群」→ 已绑定本工作区\n\n在右上角「渠道绑定」里可以查看和调整这些绑定关系。',
    },
    {
      keywords: [],
      text: '收到，已经记下来了。作为演示环境，我会基于本地 Mock 数据回答：\n\n- 试试问我「今天的日报」「任务情况」「巡检结果」「渠道绑定」这些话题，回复会更有内容；\n- 消息不会真实发出，刷新页面后恢复演示初始状态。',
    },
  ];

  function scheduleAgentReply(chatJid, userContent, runId) {
    var picked = cannedReplies[cannedReplies.length - 1];
    var lower = String(userContent || '').toLowerCase();
    for (var i = 0; i < cannedReplies.length; i++) {
      var kws = cannedReplies[i].keywords;
      for (var k = 0; k < kws.length; k++) {
        if (lower.indexOf(kws[k].toLowerCase()) !== -1) {
          picked = cannedReplies[i];
          break;
        }
      }
      if (picked !== cannedReplies[cannedReplies.length - 1]) break;
    }
    var replyId = 'm-bot-' + Date.now();
    var reply = {
      id: replyId,
      chat_jid: chatJid,
      sender: 'novaclaw',
      sender_name: 'Novaclaw',
      content: picked.text,
      timestamp: new Date(Date.now() + 1600).toISOString(),
      is_from_me: true,
      token_usage: 'in:1.1k out:0.3k',
      turn_id: 'turn-' + replyId,
      session_id: 'sess-demo',
      source_kind: 'sdk_final',
      finalization_reason: 'completed',
    };
    setTimeout(function () {
      if (!messagesByJid[chatJid]) messagesByJid[chatJid] = [];
      messagesByJid[chatJid].unshift(reply);
      emitWsEvent({ type: 'new_message', chatJid: chatJid, message: reply });
      emitWsEvent({ type: 'run_finished', chatJid: chatJid, runId: runId });
    }, 1600);
  }

  function route(method, path, search, reqBody) {
    // ---- auth / appearance ----
    if (path === '/api/auth/me') {
      return { user: demoUser, setupStatus: { needsSetup: false, claudeConfigured: true, feishuConfigured: true, providerSetupSkipped: false }, appearance: demoAppearance };
    }
    if (path === '/api/auth/status') return { initialized: true };
    if (path === '/api/config/appearance/public') return demoAppearance;
    if (path === '/api/auth/logout') return { success: true };
    if (path.indexOf('/api/auth/sessions') === 0) return { sessions: [] };

    // ---- groups & messages ----
    if (path === '/api/groups') {
      return { groups: groups, admin_host_only_mode: false };
    }
    if (path.indexOf('/api/groups/') === 0) {
      var tail = path.slice('/api/groups/'.length);
      var segs = tail.split('/');
      var jid = decodeURIComponent(segs[0]);
      var sub = segs.slice(1).join('/');
      if (sub === 'messages') {
        return { messages: messagesByJid[jid] || [], hasMore: false };
      }
      if (sub === 'agents') {
        return { agents: agentsByJid[jid] || [] };
      }
      if (sub === 'follow-ups') {
        return { items: [] };
      }
      if (sub === 'im-groups') {
        return { imGroups: imGroupsByJid[jid] || [] };
      }
      if (sub === 'im-groups/sync') {
        return { success: true, feishuAccounts: 1 };
      }
      if (sub === '' ) {
        // GET 单个工作区 / DELETE / PUT
        return groups[jid] || json({ error: 'not found' }, 404);
      }
      return {};
    }
    if (path === '/api/follow-ups') return { items: [] };
    if (path === '/api/messages') {
      // 模拟对话：记录用户消息，稍后经 WebSocket 推送预设回复
      var chatJid = (reqBody && reqBody.chatJid) || 'web:home';
      var content = (reqBody && reqBody.content) || '';
      var userMsgId = 'm-user-' + Date.now();
      var userTs = new Date().toISOString();
      if (!messagesByJid[chatJid]) messagesByJid[chatJid] = [];
      messagesByJid[chatJid].unshift({
        id: userMsgId,
        chat_jid: chatJid,
        sender: 'u-demo-001',
        sender_name: 'Demo',
        content: content,
        timestamp: userTs,
        is_from_me: false,
        turn_id: 'turn-' + userMsgId,
        session_id: 'sess-demo',
        source_kind: null,
        finalization_reason: null,
      });
      var runId = 'run-demo-' + Date.now();
      scheduleAgentReply(chatJid, content, runId);
      return {
        success: true,
        messageId: userMsgId,
        timestamp: userTs,
        disposition: 'started',
        runId: runId,
      };
    }

    // ---- tasks ----
    if (path === '/api/tasks' || path.indexOf('/api/tasks?') === 0) {
      return { tasks: tasks, runningTaskIds: [], groupNames: { home: '主工作区', 'product-team': '产品研发群（飞书）', 'alpha-research': '行业日报（Telegram）', 'ops-agent': '运维巡检助手（Web）' } };
    }
    if (path.indexOf('/api/tasks/') === 0) {
      var t = tasks.filter(function (x) { return path.indexOf(x.id) !== -1; })[0];
      if (path.indexOf('/runs/') !== -1) return { runs: [], logs: [] };
      return t ? { task: t } : {};
    }

    // ---- capabilities ----
    if (path === '/api/skills') return skills;
    if (path.indexOf('/api/skills/') === 0) {
      var s = skills.skills[0];
      return { skill: Object.assign({}, s, { content: '---\nname: ' + s.name + '\n---\n\n# ' + s.name + '\n\n（演示数据）' }) };
    }
    if (path === '/api/mcp-servers') return mcpServers;
    if (path === '/api/plugins') return { marketplaces: [] };
    if (path === '/api/agent-profiles') return agentProfiles;
    if (path.indexOf('/api/agent-profiles/') === 0) {
      if (path.indexOf('/workspaces') !== -1) {
        return {
          profile: agentProfiles.profiles[0],
          workspaces: [
            {
              jid: 'web:home',
              name: '主工作区',
              folder: 'home',
              is_home: true,
              execution_mode: 'container',
              added_at: iso(60 * 24 * 80),
              runtime_sessions: [],
            },
          ],
          channel_mounts: [],
          runtime_cleanup_pending: false,
        };
      }
      if (path.indexOf('/prompt-versions') !== -1 || path.indexOf('/versions') !== -1) {
        return { versions: [] };
      }
      if (path.indexOf('/preview') !== -1) return {};
      return { profile: agentProfiles.profiles[0] };
    }

    // ---- channels ----
    if (path === '/api/channel-accounts') return { accounts: [] };
    if (path.indexOf('/api/channel-accounts') === 0) return { accounts: [] };

    // ---- usage ----
    if (path === '/api/usage/stats' || path.indexOf('/api/usage/stats?') === 0) return usageStats;
    if (path.indexOf('/api/usage/models') === 0) return { models: ['claude-sonnet-4-5', 'claude-haiku-4-5'] };
    if (path === '/api/usage/users' || path.indexOf('/api/usage/users?') === 0) {
      return { users: [{ id: 'u-demo-001', username: 'demo', display_name: 'Demo' }] };
    }
    if (path.indexOf('/api/usage/filters') === 0) {
      return {
        models: usageModels.map(function (m) { return { key: m, label: m }; }),
        agents: [
          { key: 'agent-main-home', label: '主会话' },
          { key: 'agent-ops-1', label: '巡检会话' },
          { key: 'agent-research-1', label: '日报生成会话' },
        ],
        workspaces: [
          { key: 'home', label: '主工作区' },
          { key: 'ops-agent', label: '运维巡检助手' },
          { key: 'alpha-research', label: '行业日报' },
        ],
        sources: [
          { key: 'im', label: 'IM 渠道' },
          { key: 'web', label: 'Web 工作台' },
          { key: 'scheduled', label: '定时任务' },
        ],
      };
    }

    // ---- billing ----
    if (path === '/api/billing/status') {
      return { enabled: true, mode: 'wallet_first', minStartBalanceUsd: 0.01, currency: 'USD', currencyRate: 1 };
    }
    if (path === '/api/billing/my/balance') {
      return { user_id: 'u-demo-001', balance_usd: 96.4, total_deposited_usd: 300, total_consumed_usd: 203.6, updated_at: iso(5) };
    }
    if (path === '/api/billing/my/access') {
      return { allowed: true, balanceUsd: 96.4, minBalanceUsd: 0.01, planId: 'plan-pro', planName: 'Pro', subscriptionStatus: 'active', warningPercent: 42 };
    }
    if (path === '/api/billing/my/quota') {
      return {
        allowed: true,
        warningPercent: 42,
        usage: {
          costUsed: 12.8, costQuota: 50, tokenUsed: 3740000, tokenQuota: 20000000,
          monthly: { costUsed: 12.8, costQuota: 50, tokenUsed: 3740000, tokenQuota: 20000000 },
          weekly: { costUsed: 4.1, costQuota: 15, tokenUsed: 1210000, tokenQuota: 7000000 },
          daily: { costUsed: 1.24, costQuota: 3, tokenUsed: 410000, tokenQuota: 1500000 },
        },
      };
    }
    if (path === '/api/billing/my/subscription') {
      return { subscription: demoSubscription, plan: demoPlanPro };
    }
    if (path === '/api/billing/my/usage') {
      return { currentMonth: '2026-12', usage: demoMonthlyUsage, plan: demoPlanPro, history: [demoMonthlyUsage] };
    }
    if (path.indexOf('/api/billing/my/usage/daily') === 0) {
      return { history: demoDailyUsage };
    }
    if (path === '/api/billing/my/transactions' || path.indexOf('/api/billing/my/transactions?') === 0) {
      return { transactions: demoTransactions, total: demoTransactions.length };
    }
    if (path === '/api/billing/plans' || path.indexOf('/api/billing/plans?') === 0) {
      return { plans: [demoPlanFree, demoPlanPro] };
    }
    if (path === '/api/billing/admin/config') {
      return { enabled: true, minStartBalanceUsd: 0.01, currency: 'USD', currencyRate: 1 };
    }
    if (path === '/api/billing/admin/dashboard') {
      return { activeUsers: 3, totalUsers: 5, planDistribution: [{ plan_name: 'Pro', count: 2 }, { plan_name: 'Free', count: 3 }], todayCost: 1.24, monthCost: 12.8, activeSubscriptions: 2, blockedUsers: 0 };
    }
    if (path === '/api/billing/admin/revenue/trend' || path.indexOf('/api/billing/admin/revenue/trend?') === 0) {
      return { trend: demoRevenueTrend };
    }
    if (path === '/api/billing/admin/revenue') {
      return { totalDeposited: 500, totalConsumed: 203.6, activeSubscriptions: 2, currentMonthRevenue: 39.98, blockedUsers: 0 };
    }
    if (path === '/api/billing/admin/plans' || path.indexOf('/api/billing/admin/plans?') === 0) {
      return { plans: [demoPlanFree, demoPlanPro] };
    }
    if (path === '/api/billing/admin/users' || path.indexOf('/api/billing/admin/users?') === 0) {
      return { users: demoUserBillingOverview };
    }
    if (path === '/api/billing/admin/redeem-codes' || path.indexOf('/api/billing/admin/redeem-codes?') === 0) {
      return { codes: demoRedeemCodes };
    }
    if (path.indexOf('/api/billing/admin/audit-log') === 0) {
      return { logs: demoAuditLogs, total: demoAuditLogs.length };
    }
    if (path.indexOf('/api/billing/') === 0) return { success: true };

    // ---- admin ----
    if (path === '/api/admin/users' || path.indexOf('/api/admin/users?') === 0) {
      return { users: [demoUser], total: 1, page: 1, pageSize: 20 };
    }
    if (path === '/api/admin/invites') return { invites: [] };
    if (path.indexOf('/api/admin/') === 0) return {};

    // ---- system config / status ----
    if (path === '/api/status') return { ok: true };
    if (path === '/api/config/user-im/status') {
      return { feishu: true, telegram: true, discord: false, qq: false, wechat: false, dingtalk: false, whatsapp: false };
    }
    if (path === '/api/config/system') return {};
    if (path === '/api/config/appearance') return demoAppearance;
    if (path === '/api/config/claude/providers') {
      return { providers: agentProfiles.model_configs };
    }
    if (path.indexOf('/api/config/') === 0) return {};

    // ---- generic fallback：按方法给一个保守的空成功响应 ----
    if (method === 'GET') return {};
    return { success: true };
  }

  var originalFetch = window.fetch.bind(window);
  window.fetch = function (input, init) {
    try {
      var url = typeof input === 'string' ? input : input && input.url;
      var norm = normalizePath(String(url));
      if (!norm) return originalFetch(input, init);
      var method = (
        (init && init.method) ||
        (typeof input !== 'string' && input && input.method) ||
        'GET'
      ).toUpperCase();
      var reqBody = null;
      try {
        if (init && typeof init.body === 'string') {
          reqBody = JSON.parse(init.body);
        } else if (init && init.body && typeof init.body.text === 'function') {
          // ReadableStream/FormData 等复杂体：演示模式不解析，按 null 处理
          reqBody = null;
        }
      } catch (eParse) {
        reqBody = null;
      }
      var body = route(method, norm.path, norm.search, reqBody);
      if (body instanceof Response) return Promise.resolve(body);
      return Promise.resolve(json(body));
    } catch (e) {
      try {
        return originalFetch(input, init);
      } catch (e2) {
        return Promise.reject(e2);
      }
    }
  };

  /* ------------------------------------------------------------------ *
   * WebSocket stub：静态托管下 /ws 不可用。保留实例注册表，
   * 供「模拟对话」向 UI 推送 new_message 事件，防止无限重连。
   * ------------------------------------------------------------------ */
  var mockWsInstances = [];
  function MockWebSocket(url) {
    this.url = url;
    this.readyState = 0;
    this.onopen = null;
    this.onclose = null;
    this.onerror = null;
    this.onmessage = null;
    var self = this;
    mockWsInstances.push(this);
    setTimeout(function () {
      self.readyState = 1;
      if (typeof self.onopen === 'function') self.onopen({});
    }, 20);
  }
  MockWebSocket.prototype.send = function () {};
  MockWebSocket.prototype.close = function () {
    this.readyState = 3;
    // 演示模式不触发 onclose，避免上层重连循环
  };
  // 内部广播：向所有已连接的 Mock WebSocket 推送事件（供模拟对话使用）
  function emitWsEvent(obj) {
    var payload = JSON.stringify(obj);
    mockWsInstances.forEach(function (ws) {
      if (ws.readyState === 1 && typeof ws.onmessage === 'function') {
        try {
          ws.onmessage({ data: payload });
        } catch (eWs) {}
      }
    });
  }
  MockWebSocket.CONNECTING = 0;
  MockWebSocket.OPEN = 1;
  MockWebSocket.CLOSING = 2;
  MockWebSocket.CLOSED = 3;
  window.WebSocket = MockWebSocket;

  /* ------------------------------------------------------------------ *
   * 标记横幅：在 <html> 上打标，便于（可选）展示“演示模式”角标
   * ------------------------------------------------------------------ */
  // 深海青蓝主题：写入 default 配色（该应用无 key 时默认 orange，必须显式覆盖）
  try { localStorage.setItem('miniclaw-color-scheme', 'default'); } catch (e) {}

document.documentElement.setAttribute('data-demo-mode', 'static-mock');
})();
