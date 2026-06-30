import "dotenv/config";
import { getDb } from "../api/queries/connection";
import { posts, profileBio, cvEntries, localUsers, siteSettings } from "./schema";
import bcrypt from "bcryptjs";

async function seed() {
  console.log("Seeding database...");

  // 1. Seed admin user
  const existingUsers = await getDb().select().from(localUsers);
  if (existingUsers.length === 0) {
    const passwordHash = await bcrypt.hash("123456", 12);
    await getDb().insert(localUsers).values({
      username: "admin",
      passwordHash,
      name: "Admin",
      role: "admin",
    });
    console.log("  Created admin user (admin / 123456)");
  } else {
    console.log("  Admin user already exists");
  }

  // 2. Seed blog posts
  const existingPosts = await getDb().select().from(posts);
  if (existingPosts.length === 0) {
    const seedPosts = [
      {
        year: "2025",
        image: "/images/hero-art.jpg",
        sortOrder: 1,
        zhTitle: "Rust 所有权系统的设计哲学",
        zhSubtitle: "从内存安全到零成本抽象的旅程",
        zhCollection: "编程语言",
        zhContent: "Rust 的所有权系统是它区别于其他系统级编程语言的核心特性。它不仅仅是一个编译时检查工具，更是一种对资源管理本质的重新思考——在编译期就消除数据竞争和空指针，而不需要垃圾回收器的运行时开销。",
        zhDetailContent: "我第一次接触 Rust 是在 2020 年，那时我正在维护一个用 C++ 编写的高性能网络服务。内存泄漏和段错误是我们团队的噩梦，Valgrind 的报告显示每次迭代都有新的问题。一位同事建议我看看 Rust，说它的所有权模型可以在编译期解决这些问题。\n\n起初我对这门语言持怀疑态度。借用检查器（Borrow Checker）的严格规则让我感到束手束脚，一个简单的链表实现都能让我头疼半天。但随着理解的深入，我开始 appreciate 这种设计的精妙之处——它实际上是在强迫你以更安全的方式思考内存布局。\n\n所有权的三个核心规则很简单：每个值都有一个所有者；同一时间只能有一个可变引用或任意数量的不可变引用；当所有者离开作用域时，值会被丢弃。这三条规则看似简单，却能推导出整个内存安全保证。\n\n我最近在一个嵌入式项目中使用 Rust 重写了原有的 C 代码。结果令人惊喜：代码量减少了约 30%，而运行时性能基本持平。更重要的是，在三个月的开发周期中，我们没有遇到任何内存相关的 bug。这让我深刻理解了 Rust 社区常说的那句话：\"Fearless Concurrency\" 不仅仅是一个口号，而是一种实实在在的工程体验。",
        enTitle: "The Design Philosophy of Rust's Ownership System",
        enSubtitle: "A Journey from Memory Safety to Zero-Cost Abstractions",
        enCollection: "Programming Languages",
        enContent: "Rust's ownership system is the core feature that distinguishes it from other systems programming languages. It is not merely a compile-time checking tool, but a fundamental rethink of resource management — eliminating data races and null pointer dereferences at compile time without the runtime overhead of a garbage collector.",
        enDetailContent: "I first encountered Rust in 2020 while maintaining a high-performance network service written in C++. Memory leaks and segfaults were the team's nightmare, and Valgrind reports showed new issues with every iteration. A colleague suggested I look at Rust, saying its ownership model could solve these problems at compile time.\n\nInitially, I was skeptical. The borrow checker's strict rules felt constraining — even a simple linked list implementation could give me a headache. But as my understanding deepened, I began to appreciate the elegance of this design. It essentially forces you to think about memory layout in a safer way.\n\nThe three core rules of ownership are simple: every value has an owner; there can be either one mutable reference or any number of immutable references at a time; when the owner goes out of scope, the value is dropped. These three seemingly simple rules can derive the entire memory safety guarantee.\n\nI recently rewrote existing C code in Rust for an embedded project. The results were surprising: code volume reduced by about 30%, while runtime performance remained roughly the same. More importantly, during a three-month development cycle, we didn't encounter a single memory-related bug. This gave me a profound understanding of what the Rust community often says: \"Fearless Concurrency\" is not just a slogan, but a tangible engineering experience.",
      },
      {
        year: "2025",
        image: "/images/blog-1.jpg",
        sortOrder: 2,
        zhTitle: "React Server Components 的实践反思",
        zhSubtitle: "服务端渲染的边界在哪里",
        zhCollection: "前端架构",
        zhContent: "React Server Components (RSC) 的引入标志着前端架构进入了一个全新的阶段。它模糊了客户端与服务端的边界，让组件可以在服务器上执行并直接返回序列化的结果。但在实际项目中，这种新范式也带来了不少困惑。",
        zhDetailContent: "去年我们团队将一个大型 Next.js 项目从 Pages Router 迁移到 App Router，全面拥抱 React Server Components。迁移过程中的第一个挑战就是理解 Server Components 和 Client Components 的边界——哪些逻辑应该在服务端完成，哪些必须在浏览器中运行。\n\n我们的一个核心发现是：数据获取逻辑天然适合放在 Server Components 中。通过在服务端直接查询数据库或调用内部 API，我们避免了客户端的瀑布式请求，将首屏加载时间减少了约 40%。同时，由于 Server Components 不携带交互逻辑的包体积，JS bundle 的大小也显著降低。\n\n但 Server Components 并非银弹。我们遇到的一个典型问题是表单处理——表单的验证和提交需要与用户的输入实时交互，这必须在客户端完成。我们的解决方案是采用渐进式增强的策略：Server Component 负责渲染表单骨架和初始数据，Client Component 负责处理交互逻辑。\n\n另一个值得注意的坑是第三方库的兼容性问题。很多现有的 React 库（尤其是涉及状态管理和 DOM 操作的库）并不支持 Server Components 环境。我们不得不封装大量的 \"use client\" 指令边界，这在某种程度上削弱了 Server Components 的优势。\n\n总的来说，RSC 是一把双刃剑。它确实解决了许多传统的 SSR/CSR 问题，但也引入了新的心智模型和工程复杂度。我的建议是：新项目可以直接采用，但存量迁移需要谨慎评估成本。",
        enTitle: "Practical Reflections on React Server Components",
        enSubtitle: "Where Are the Boundaries of Server-Side Rendering",
        enCollection: "Frontend Architecture",
        enContent: "The introduction of React Server Components (RSC) marks a new phase in frontend architecture. It blurs the boundary between client and server, allowing components to execute on the server and directly return serialized results. But in real-world projects, this new paradigm also brings considerable confusion.",
        enDetailContent: "Last year, our team migrated a large Next.js project from Pages Router to App Router, fully embracing React Server Components. The first challenge in the migration process was understanding the boundary between Server Components and Client Components — which logic should run on the server, and which must execute in the browser.\n\nOne of our core findings was that data fetching logic naturally belongs in Server Components. By directly querying databases or calling internal APIs on the server, we avoided waterfall requests on the client and reduced first-screen load time by about 40%. At the same time, since Server Components don't carry interactive logic bundle weight, the JS bundle size was also significantly reduced.\n\nBut Server Components are not a silver bullet. A typical issue we encountered was form handling — form validation and submission require real-time interaction with user input, which must happen on the client. Our solution adopted a progressive enhancement strategy: the Server Component renders the form skeleton and initial data, while the Client Component handles the interactive logic.\n\nAnother notable pitfall is third-party library compatibility. Many existing React libraries (especially those involving state management and DOM manipulation) don't support the Server Components environment. We had to wrap numerous \"use client\" directive boundaries, which to some extent undermines the advantages of Server Components.\n\nOverall, RSC is a double-edged sword. It does solve many traditional SSR/CSR problems, but also introduces new mental models and engineering complexity. My advice: adopt it directly for new projects, but approach存量 migration with careful cost assessment.",
      },
      {
        year: "2024",
        image: "/images/blog-2.jpg",
        sortOrder: 3,
        zhTitle: "用 Go 构建高并发微服务",
        zhSubtitle: "从 Goroutine 到分布式追踪的工程实录",
        zhCollection: "后端工程",
        zhContent: "Go 语言自诞生以来就与高并发紧密相连。Goroutine 和 Channel 的优雅设计让并发编程从一种专家技能变成了普通开发者也能掌握的工具。在我过去两年的微服务实践中，Go 展现了它作为云原生时代基础设施语言的强大实力。",
        zhDetailContent: "2023 年初，我所在的团队接到一个挑战：构建一个需要支撑每秒 10 万 QPS 的实时消息分发系统。在技术选型阶段，我们对比了 Node.js、Java 和 Go。最终选择 Go 的原因很简单——它在性能、开发效率和部署便利性之间找到了最佳平衡点。\n\n系统的核心是一个基于发布-订阅模式的消息总线。我们用 Go 的标准库 net/http 处理 HTTP 接入，用 Goroutine 为每个连接创建轻量级处理单元。一个 8 核 16G 的节点可以轻松支撑 5 万个并发连接，这是我在其他语言中从未见过的效率。\n\n但高并发系统真正的难点不在于写出能跑的代码，而在于可观测性和故障排查。当系统中同时运行数十万个 Goroutine 时，一个泄漏的 Goroutine 就能在几小时内耗尽内存。我们引入了 pprof 进行性能分析，用 OpenTelemetry 实现了分布式追踪，并建立了完善的 metrics 监控体系。\n\n一个有趣的工程决策是关于错误处理的。Go 的显式错误检查在初期让团队中的 Python 和 Java 开发者感到不适应。但随着项目规模的扩大，这种 \"冗长\" 的错误处理反而成了优势——每一个可能的失败点都被显式处理，系统的健壮性远超我们之前的预期。\n\n项目上线一年以来，系统的可用性达到了 99.99%。这段经历让我确信：Go 不仅是一门编程语言，更是一种工程哲学的体现——简洁、务实、面向工程。",
        enTitle: "Building High-Concurrency Microservices with Go",
        enSubtitle: "Engineering Notes from Goroutines to Distributed Tracing",
        enCollection: "Backend Engineering",
        enContent: "Since its inception, Go has been closely associated with high concurrency. The elegant design of Goroutines and Channels has transformed concurrent programming from an expert skill into a tool accessible to ordinary developers. In my microservices practice over the past two years, Go has demonstrated its strength as an infrastructure language for the cloud-native era.",
        enDetailContent: "In early 2023, our team was challenged to build a real-time message distribution system supporting 100,000 QPS. During the technology selection phase, we compared Node.js, Java, and Go. We chose Go for a simple reason — it strikes the best balance between performance, development efficiency, and deployment convenience.\n\nThe core of the system is a message bus based on the pub-sub pattern. We use Go's standard library net/http for HTTP ingress and Goroutines as lightweight processing units for each connection. A single 8-core 16G node can easily support 50,000 concurrent connections — an efficiency I've never seen in other languages.\n\nBut the real challenge of high-concurrency systems isn't writing code that runs, but observability and troubleshooting. When hundreds of thousands of Goroutines are running simultaneously, a single leaking Goroutine can exhaust memory within hours. We introduced pprof for performance profiling, implemented distributed tracing with OpenTelemetry, and established a comprehensive metrics monitoring system.\n\nAn interesting engineering decision was about error handling. Go's explicit error checking initially felt uncomfortable to Python and Java developers on the team. But as the project scaled, this \"verbose\" error handling became an advantage — every possible failure point is explicitly handled, and the system's robustness far exceeded our expectations.\n\nSince the project's launch a year ago, system availability has reached 99.99%. This experience convinced me that Go is not just a programming language, but an embodiment of engineering philosophy — simple, pragmatic, and engineering-oriented.",
      },
      {
        year: "2024",
        image: "/images/blog-4.jpg",
        sortOrder: 4,
        zhTitle: "TypeScript 类型体操的艺术",
        zhSubtitle: "从工具类型到类型安全的终极追求",
        zhCollection: "类型系统",
        zhContent: "TypeScript 的类型系统是我见过的最灵活的静态类型系统之一。它图灵完备的特性意味着你可以在类型层面做几乎任何事情——条件判断、循环递归、模式匹配。但类型体操的真正价值不在于炫技，而在于构建更安全的抽象。",
        zhDetailContent: "我最初学习 TypeScript 时，只是把类型当作 JavaScript 的文档注解。直到遇到一次严重的生产事故——一个 API 返回字段的变更导致前端逻辑错误，影响了数千用户——我才意识到类型安全的重要性。从那以后，我开始深入研究 TypeScript 的高级类型特性。\n\n条件类型（Conditional Types）是我最常用的工具之一。通过 `T extends U ? X : Y` 的语法，可以根据类型的结构动态选择类型。结合模板字面量类型（Template Literal Types），我们可以精确地表达字符串键的约束，比如确保对象键符合 `setXXX` / `getXXX` 的命名模式。\n\n递归类型则是处理嵌套数据结构的利器。我实现过一个 `DeepReadonly<T>` 类型，可以将任意嵌套对象的所有属性变为只读。这个看似简单的工具类型背后，是对 TypeScript 类型系统深度和表达能力的一次完整探索。\n\n但类型体操也有它的阴暗面。过度复杂的类型会导致编译时间急剧增加，也会让团队协作变得困难。我有一个原则：如果一种类型需要超过 10 行才能定义，或者需要注释来解释它的行为，那它可能过于复杂了。\n\n最终，类型系统的目的是服务于工程实践。好的类型设计应该像好的架构设计一样——在不增加认知负担的前提下，消除一整类潜在的错误。这是我追求的目标。",
        enTitle: "The Art of TypeScript Type Gymnastics",
        enSubtitle: "From Utility Types to the Ultimate Pursuit of Type Safety",
        enCollection: "Type Systems",
        enContent: "TypeScript's type system is one of the most flexible static type systems I've encountered. Its Turing-complete nature means you can do almost anything at the type level — conditional logic, recursive loops, pattern matching. But the true value of type gymnastics isn't showing off; it's building safer abstractions.",
        enDetailContent: "When I first learned TypeScript, I treated types merely as documentation annotations for JavaScript. It wasn't until a serious production incident — a change in an API response field caused frontend logic errors affecting thousands of users — that I realized the importance of type safety. Since then, I've delved deeply into TypeScript's advanced type features.\n\nConditional Types are one of my most frequently used tools. Through the syntax `T extends U ? X : Y`, you can dynamically select types based on type structure. Combined with Template Literal Types, we can precisely express constraints on string keys — for example, ensuring object keys conform to a `setXXX` / `getXXX` naming pattern.\n\nRecursive types are powerful tools for handling nested data structures. I implemented a `DeepReadonly<T>` type that makes all properties of any nested object read-only. Behind this seemingly simple utility type lies a complete exploration of TypeScript type system's depth and expressive power.\n\nBut type gymnastics also has its dark side. Overly complex types can cause compile times to increase dramatically and make team collaboration difficult. I have a rule: if a type definition requires more than 10 lines or needs comments to explain its behavior, it's probably too complex.\n\nUltimately, the purpose of a type system is to serve engineering practice. Good type design should be like good architecture — eliminating entire categories of potential errors without increasing cognitive burden. That's the goal I pursue.",
      },
      {
        year: "2024",
        image: "/images/blog-5.jpg",
        sortOrder: 5,
        zhTitle: "数据库设计的味道",
        zhSubtitle: "从范式到反范式的工程权衡",
        zhCollection: "数据工程",
        zhContent: "数据库设计是软件工程中一门被低估的学问。一个优秀的数据库 schema 可以让业务逻辑如鱼得水，而一个糟糕的设计则会在系统的每个环节制造阻力。在我的职业生涯中，我经历过三次大规模的数据库重构，每一次都让我对这门学问有了更深的理解。",
        zhDetailContent: "我参与的第一个大型项目使用了一个严格遵循第三范式的数据库设计。三十多张表，每个实体都被拆解到原子级别，关系通过外键精确维护。从学术角度看，这是一个完美的设计。但在实际运行中，一个简单的用户查询需要 JOIN 七八张表，响应时间长达数秒。\n\n第二次重构，我们走向了另一个极端——大量反范式化，将相关数据嵌套存储。查询性能确实提升了，但数据一致性问题变得棘手。更新一个用户信息需要在多个地方同步修改，任何遗漏都会导致数据不一致。\n\n第三次，我学会了权衡。现在的项目中，我采用了一种混合策略：核心事务数据保持范式化以确保一致性，而查询密集型场景则适度反范式化以提升性能。具体来说，我们使用物化视图来平衡读取和写入的需求，用事件溯源来处理复杂的业务状态变更。\n\n一个我坚持的原则是：不要在项目初期过度设计数据库。先满足当前的业务需求，预留扩展的接口，然后根据实际的查询模式来优化。过早的优化不仅是万恶之源，更是技术债务的温床。\n\n最近我越来越多地使用 PostgreSQL 的高级特性——JSONB 字段处理半结构化数据，窗口函数处理复杂分析查询，以及 LISTEN/NOTIFY 实现轻量级的事件机制。这些特性让我在不牺牲关系型数据库优势的前提下，获得了类似 NoSQL 的灵活性。",
        enTitle: "The Flavor of Database Design",
        enSubtitle: "Engineering Trade-offs from Normalization to Denormalization",
        enCollection: "Data Engineering",
        enContent: "Database design is an underrated discipline in software engineering. A well-designed database schema can make business logic flow effortlessly, while a poor design creates friction at every turn of the system. In my career, I've been through three large-scale database refactorings, each giving me a deeper understanding of this craft.",
        enDetailContent: "The first large project I participated in used a database design strictly adhering to the Third Normal Form. Over thirty tables, each entity decomposed to the atomic level, relationships precisely maintained through foreign keys. From an academic perspective, it was a perfect design. But in practice, a simple user query required JOINing seven or eight tables with response times of several seconds.\n\nThe second refactoring went to the other extreme — heavy denormalization, storing related data in nested structures. Query performance did improve, but data consistency issues became troublesome. Updating a user required synchronized modifications in multiple places, and any omission led to data inconsistency.\n\nThe third time, I learned to strike a balance. In my current projects, I adopt a hybrid strategy: core transactional data remains normalized to ensure consistency, while query-intensive scenarios are moderately denormalized for performance. Specifically, we use materialized views to balance read and write needs, and event sourcing to handle complex business state changes.\n\nA principle I adhere to: don't over-engineer the database in the early stages of a project. Meet current business needs first, reserve interfaces for expansion, then optimize based on actual query patterns. Premature optimization is not only the root of all evil but also the breeding ground of technical debt.\n\nRecently, I've been using PostgreSQL's advanced features more frequently — JSONB fields for semi-structured data, window functions for complex analytical queries, and LISTEN/NOTIFY for lightweight event mechanisms. These features give me NoSQL-like flexibility without sacrificing the advantages of a relational database.",
      },
      {
        year: "2023",
        image: "/images/blog-6.jpg",
        sortOrder: 6,
        zhTitle: "从零搭建开发者工具链",
        zhSubtitle: "CLI、脚手架与自动化工作流的构建心得",
        zhCollection: "开发工具",
        zhContent: "好的开发工具链就像工匠的工作台——它不会替你完成作品，但会让每一个环节都顺手。在过去的一年里，我为团队从零搭建了一套完整的内部开发工具链，涵盖了项目脚手架、代码规范检查、自动化部署等多个环节。",
        zhDetailContent: "一切始于一个常见的问题：我们团队有五个前端项目，每个项目的目录结构、构建配置和代码规范都不一致。新成员入职时，光是熟悉项目就需要一周时间。更糟的是，跨项目的代码复用几乎不可能——复制粘贴是唯一的\"模块化\"方式。\n\n我决定从 CLI 工具入手。用 Node.js 和 Commander.js 开发了一个内部脚手架，支持 `create`（创建新项目）、`add`（添加模块）和 `lint`（代码检查）三个核心命令。所有项目模板统一放在 Git 仓库中维护，脚手架通过 git clone 拉取模板并执行变量替换。\n\n代码规范方面，我们采用了 ESLint + Prettier + Husky 的组合。但真正的创新是在 monorepo 层面的统一——通过 `@company/eslint-config` 和 `@company/prettier-config` 两个共享包，所有项目可以一键继承团队的规范配置。升级规范时只需更新这两个包，所有项目同步生效。\n\nCI/CD 流水线是另一个重点。我用 GitHub Actions 设计了一套工作流：每次 PR 自动运行测试和构建检查，合并到 main 分支后自动部署到 staging 环境，手动确认后推送到 production。这套流程将我们的发布频率从每月一次提升到了每周两次。\n\n最有成就感的时刻是看到新成员第一天就能独立搭建项目并提交代码。好的工具链降低了认知负担，让开发者可以把精力集中在真正创造价值的事情上——解决业务问题。",
        enTitle: "Building a Developer Toolchain from Scratch",
        enSubtitle: "Lessons on CLI, Scaffolding, and Automated Workflows",
        enCollection: "Developer Tools",
        enContent: "A good developer toolchain is like a craftsman's workbench — it won't complete the work for you, but it makes every step effortless. Over the past year, I built a complete internal developer toolchain for my team from scratch, covering project scaffolding, code linting, automated deployment, and more.",
        enDetailContent: "It all started with a common problem: our team had five frontend projects, each with different directory structures, build configurations, and code standards. When new members joined, it took a week just to get familiar with the projects. Worse, cross-project code reuse was nearly impossible — copy-paste was the only form of \"modularity.\"\n\nI decided to start with a CLI tool. Using Node.js and Commander.js, I developed an internal scaffold with three core commands: `create` (create new project), `add` (add module), and `lint` (code checking). All project templates are maintained in a unified Git repository; the scaffold pulls templates via git clone and performs variable substitution.\n\nFor code standards, we adopted the ESLint + Prettier + Husky combination. The real innovation was unification at the monorepo level — through two shared packages `@company/eslint-config` and `@company/prettier-config`, all projects can inherit team standards with one command. When upgrading standards, simply update these two packages and all projects synchronize automatically.\n\nCI/CD pipelines were another focus. I designed a workflow using GitHub Actions: each PR automatically runs tests and build checks, merging to main automatically deploys to staging, and manual confirmation pushes to production. This process increased our release frequency from once a month to twice a week.\n\nThe most rewarding moment was seeing a new member independently set up a project and submit code on their first day. A good toolchain reduces cognitive burden, allowing developers to focus their energy on what truly creates value — solving business problems.",
      },
    ];

    for (const post of seedPosts) {
      await getDb().insert(posts).values(post);
    }
    console.log(`  Seeded ${seedPosts.length} blog posts`);
  } else {
    console.log(`  ${existingPosts.length} blog posts already exist`);
  }

  // 3. Seed profile bio
  const existingBio = await getDb().select().from(profileBio);
  if (existingBio.length === 0) {
    await getDb().insert(profileBio).values({
      id: 1,
      zhText: "陈艾 / Alex Chen，全栈工程师与技术写作者，现居上海。专注于高性能后端架构、现代前端工程化和开发者工具链建设。我相信优秀的代码应该像好的散文——清晰、简洁、有表达力。日常活跃于开源社区，维护着几个小型的开发者工具项目。闲暇时喜欢钻研编程语言的类型系统和编译原理，偶尔在博客里记录技术思考。追求代码的优雅与工程实践的务实之间的平衡。",
      enText: "Alex Chen / Chen Ai, full-stack engineer and technical writer, based in Shanghai. Focused on high-performance backend architecture, modern frontend engineering, and developer toolchain construction. I believe great code should be like good prose — clear, concise, and expressive. Active in the open-source community, maintaining several small developer tool projects. In my spare time, I enjoy studying type systems and compiler theory of programming languages, occasionally recording technical reflections on my blog. I pursue the balance between code elegance and pragmatic engineering practice.",
      email: "alex.chen@dev.io",
      instagram: "https://github.com/alexchen",
    });
    console.log("  Seeded profile bio");
  } else {
    console.log("  Profile bio already exists");
  }

  // 4. Seed CV entries
  const existingCv = await getDb().select().from(cvEntries);
  if (existingCv.length === 0) {
    const seedCv = [
      { category: "Education", zhTitle: "上海交通大学", zhSubtitle: "计算机科学与技术 / 硕士", enTitle: "Shanghai Jiao Tong University", enSubtitle: "Computer Science / M.S.", year: "2018 - 2021", sortOrder: 1 },
      { category: "Education", zhTitle: "浙江大学", zhSubtitle: "软件工程 / 学士", enTitle: "Zhejiang University", enSubtitle: "Software Engineering / B.S.", year: "2014 - 2018", sortOrder: 2 },
      { category: "Employment", zhTitle: "云智科技", zhSubtitle: "高级后端工程师 / 上海", enTitle: "CloudMind Technologies", enSubtitle: "Senior Backend Engineer / Shanghai", year: "2023 - 至今", sortOrder: 3 },
      { category: "Employment", zhTitle: "星链网络", zhSubtitle: "全栈工程师 / 杭州", enTitle: "StarLink Network", enSubtitle: "Full-Stack Engineer / Hangzhou", year: "2021 - 2023", sortOrder: 4 },
      { category: "Employment", zhTitle: "极客邦科技", zhSubtitle: "前端开发工程师 / 实习", enTitle: "GeekBang Tech", enSubtitle: "Frontend Developer / Intern", year: "2020 - 2021", sortOrder: 5 },
      { category: "Projects", zhTitle: "Go-Micro 微服务框架", zhSubtitle: "开源项目 / GitHub 2.3k Stars", enTitle: "Go-Micro Framework", enSubtitle: "Open Source / GitHub 2.3k Stars", year: "2024", sortOrder: 6 },
      { category: "Projects", zhTitle: "DevCLI 开发者脚手架", zhSubtitle: "内部工具链 / 团队级应用", enTitle: "DevCLI Scaffold Tool", enSubtitle: "Internal Toolchain / Team-wide Adoption", year: "2023", sortOrder: 7 },
      { category: "Projects", zhTitle: "TypeSafe ORM 工具", zhSubtitle: "TypeScript 类型安全的数据库工具", enTitle: "TypeSafe ORM Tool", enSubtitle: "TypeScript Type-Safe Database Tool", year: "2023", sortOrder: 8 },
      { category: "Skills", zhTitle: "Go / Rust / Node.js", zhSubtitle: "后端语言栈", enTitle: "Go / Rust / Node.js", enSubtitle: "Backend Language Stack", year: "精通", sortOrder: 9 },
      { category: "Skills", zhTitle: "React / TypeScript / Next.js", zhSubtitle: "前端技术栈", enTitle: "React / TypeScript / Next.js", enSubtitle: "Frontend Tech Stack", year: "精通", sortOrder: 10 },
      { category: "Skills", zhTitle: "PostgreSQL / Redis / Kafka", zhSubtitle: "数据与消息中间件", enTitle: "PostgreSQL / Redis / Kafka", enSubtitle: "Data & Messaging Middleware", year: "熟练", sortOrder: 11 },
      { category: "Skills", zhTitle: "Docker / Kubernetes / AWS", zhSubtitle: "云原生与 DevOps", enTitle: "Docker / Kubernetes / AWS", enSubtitle: "Cloud Native & DevOps", year: "熟练", sortOrder: 12 },
      { category: "Publications", zhTitle: "《Rust 并发编程实战》", zhSubtitle: "异步出版社 / 技术书籍", enTitle: "\"Practical Rust Concurrency\"", enSubtitle: "Async Press / Technical Book", year: "2024", sortOrder: 13 },
      { category: "Publications", zhTitle: "《从 TypeScript 到类型系统》", zhSubtitle: "前端技术期刊 / 专栏", enTitle: "\"From TypeScript to Type Systems\"", enSubtitle: "Frontend Tech Journal / Column", year: "2023", sortOrder: 14 },
      { category: "Publications", zhTitle: "《微服务架构设计模式》", zhSubtitle: "InfoQ 中国 / 系列文章", enTitle: "\"Microservices Design Patterns\"", enSubtitle: "InfoQ China / Article Series", year: "2023", sortOrder: 15 },
      { category: "Publications", zhTitle: "《数据库工程实践指南》", zhSubtitle: "开发者头条 / 专题", enTitle: "\"Database Engineering Practice Guide\"", enSubtitle: "Dev Headline / Feature", year: "2022", sortOrder: 16 },
    ];

    for (const entry of seedCv) {
      await getDb().insert(cvEntries).values(entry);
    }
    console.log(`  Seeded ${seedCv.length} CV entries`);
  } else {
    console.log(`  ${existingCv.length} CV entries already exist`);
  }

  // 5. Seed site settings
  const existingSettings = await getDb().select().from(siteSettings);
  if (existingSettings.length === 0) {
    await getDb().insert(siteSettings).values({
      id: 1,
      avatarImage: "/images/portrait.jpg",
    });
    console.log("  Seeded site settings");
  } else {
    console.log("  Site settings already exists");
  }

  console.log("Seed complete!");
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
