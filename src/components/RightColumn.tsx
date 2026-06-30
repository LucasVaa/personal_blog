import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useLanguage } from "../contexts/LanguageContext";
import { useAuth } from "@/hooks/useAuth";
import { trpc } from "@/providers/trpc";
import ImageUpload from "./ImageUpload";

gsap.registerPlugin(ScrollTrigger);

interface CVItem {
  category: string;
  title: string;
  subtitle?: string;
  year: string;
}

const fallbackCvData: Record<string, CVItem[]> = {
  zh: [
    { category: "Education", title: "上海交通大学", subtitle: "计算机科学与技术 / 硕士", year: "2018 - 2021" },
    { category: "Education", title: "浙江大学", subtitle: "软件工程 / 学士", year: "2014 - 2018" },
    { category: "Employment", title: "云智科技", subtitle: "高级后端工程师 / 上海", year: "2023 - 至今" },
    { category: "Employment", title: "星链网络", subtitle: "全栈工程师 / 杭州", year: "2021 - 2023" },
    { category: "Employment", title: "极客邦科技", subtitle: "前端开发工程师 / 实习", year: "2020 - 2021" },
    { category: "Projects", title: "Go-Micro 微服务框架", subtitle: "开源项目 / GitHub 2.3k Stars", year: "2024" },
    { category: "Projects", title: "DevCLI 开发者脚手架", subtitle: "内部工具链 / 团队级应用", year: "2023" },
    { category: "Projects", title: "TypeSafe ORM 工具", subtitle: "TypeScript 类型安全的数据库工具", year: "2023" },
    { category: "Skills", title: "Go / Rust / Node.js", subtitle: "后端语言栈", year: "精通" },
    { category: "Skills", title: "React / TypeScript / Next.js", subtitle: "前端技术栈", year: "精通" },
    { category: "Skills", title: "PostgreSQL / Redis / Kafka", subtitle: "数据与消息中间件", year: "熟练" },
    { category: "Skills", title: "Docker / Kubernetes / AWS", subtitle: "云原生与 DevOps", year: "熟练" },
    { category: "Publications", title: "《Rust 并发编程实战》", subtitle: "异步出版社 / 技术书籍", year: "2024" },
    { category: "Publications", title: "《从 TypeScript 到类型系统》", subtitle: "前端技术期刊 / 专栏", year: "2023" },
    { category: "Publications", title: "《微服务架构设计模式》", subtitle: "InfoQ 中国 / 系列文章", year: "2023" },
    { category: "Publications", title: "《数据库工程实践指南》", subtitle: "开发者头条 / 专题", year: "2022" },
  ],
  en: [
    { category: "Education", title: "Shanghai Jiao Tong University", subtitle: "Computer Science / M.S.", year: "2018 - 2021" },
    { category: "Education", title: "Zhejiang University", subtitle: "Software Engineering / B.S.", year: "2014 - 2018" },
    { category: "Employment", title: "CloudMind Technologies", subtitle: "Senior Backend Engineer / Shanghai", year: "2023 - Present" },
    { category: "Employment", title: "StarLink Network", subtitle: "Full-Stack Engineer / Hangzhou", year: "2021 - 2023" },
    { category: "Employment", title: "GeekBang Tech", subtitle: "Frontend Developer / Intern", year: "2020 - 2021" },
    { category: "Projects", title: "Go-Micro Framework", subtitle: "Open Source / GitHub 2.3k Stars", year: "2024" },
    { category: "Projects", title: "DevCLI Scaffold Tool", subtitle: "Internal Toolchain / Team-wide Adoption", year: "2023" },
    { category: "Projects", title: "TypeSafe ORM Tool", subtitle: "TypeScript Type-Safe Database Tool", year: "2023" },
    { category: "Skills", title: "Go / Rust / Node.js", subtitle: "Backend Language Stack", year: "Expert" },
    { category: "Skills", title: "React / TypeScript / Next.js", subtitle: "Frontend Tech Stack", year: "Expert" },
    { category: "Skills", title: "PostgreSQL / Redis / Kafka", subtitle: "Data & Messaging Middleware", year: "Proficient" },
    { category: "Skills", title: "Docker / Kubernetes / AWS", subtitle: "Cloud Native & DevOps", year: "Proficient" },
    { category: "Publications", title: "\"Practical Rust Concurrency\"", subtitle: "Async Press / Technical Book", year: "2024" },
    { category: "Publications", title: "\"From TypeScript to Type Systems\"", subtitle: "Frontend Tech Journal / Column", year: "2023" },
    { category: "Publications", title: "\"Microservices Design Patterns\"", subtitle: "InfoQ China / Article Series", year: "2023" },
    { category: "Publications", title: "\"Database Engineering Practice Guide\"", subtitle: "Dev Headline / Feature", year: "2022" },
  ],
};

export default function RightColumn() {
  const { language } = useLanguage();
  const { isAdmin } = useAuth();
  const artFrameRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);
  const utils = trpc.useUtils();

  const { data: cvDataDb } = trpc.cv.list.useQuery();
  const createCv = trpc.cv.create.useMutation({ onSuccess: () => utils.cv.list.invalidate() });
  const updateCv = trpc.cv.update.useMutation({ onSuccess: () => utils.cv.list.invalidate() });
  const deleteCv = trpc.cv.delete.useMutation({ onSuccess: () => utils.cv.list.invalidate() });

  const [editingId, setEditingId] = useState<number | null>(null);
  const [editForm, setEditForm] = useState({ category: "", zhTitle: "", zhSubtitle: "", enTitle: "", enSubtitle: "", year: "" });
  const [isAdding, setIsAdding] = useState(false);

  useEffect(() => {
    if (!artFrameRef.current || !imageRef.current) return;
    const tween = gsap.to(imageRef.current, {
      y: -40,
      ease: "none",
      scrollTrigger: {
        trigger: artFrameRef.current,
        start: "top bottom",
        end: "bottom top",
        scrub: true,
      },
    });
    return () => {
      if (tween.scrollTrigger) tween.scrollTrigger.kill();
      tween.kill();
    };
  }, []);

  // Transform DB entries to grouped format
  const dbItems = cvDataDb ?? [];
  const useDb = dbItems.length > 0;

  const items = useDb
    ? dbItems.map((e) => ({
        category: e.category,
        title: language === "zh" ? e.zhTitle : e.enTitle,
        subtitle: language === "zh" ? (e.zhSubtitle || undefined) : (e.enSubtitle || undefined),
        year: e.year,
        id: e.id,
      }))
    : fallbackCvData[language].map((e, i) => ({ ...e, id: i }));

  const sections = items.reduce<Record<string, typeof items>>((acc, item) => {
    if (!acc[item.category]) acc[item.category] = [];
    acc[item.category].push(item);
    return acc;
  }, {});

  const sectionOrder = ["Education", "Employment", "Projects", "Skills", "Publications"];

  const startEdit = (item: (typeof items)[0]) => {
    const dbItem = dbItems.find((d) => d.id === item.id);
    if (dbItem) {
      setEditForm({
        category: dbItem.category,
        zhTitle: dbItem.zhTitle,
        zhSubtitle: dbItem.zhSubtitle || "",
        enTitle: dbItem.enTitle,
        enSubtitle: dbItem.enSubtitle || "",
        year: dbItem.year,
      });
      setEditingId(item.id);
      setIsAdding(false);
    }
  };

  const startAdd = () => {
    setEditForm({ category: "Education", zhTitle: "", zhSubtitle: "", enTitle: "", enSubtitle: "", year: "" });
    setIsAdding(true);
    setEditingId(null);
  };

  const saveEdit = () => {
    if (isAdding) {
      createCv.mutate({ ...editForm, sortOrder: dbItems.length + 1 });
    } else if (editingId !== null) {
      updateCv.mutate({ id: editingId, ...editForm });
    }
    setIsAdding(false);
    setEditingId(null);
  };

  return (
    <aside
      className="sticky top-0 h-screen overflow-y-auto"
      style={{ width: "25%", minWidth: "280px" }}
    >
      <div className="p-6 pb-24">
        <div className="flex items-center justify-between">
          <h2 style={{ fontSize: "12px", fontWeight: 400, letterSpacing: "0.05em", textTransform: "uppercase", color: "var(--text-grey)", marginBottom: "48px", lineHeight: 1.4 }}>
            CV (ARCHIVE)
          </h2>
          {isAdmin && (
            <button onClick={startAdd} style={{ fontSize: "10px", color: "var(--text-grey)", background: "none", border: "none", cursor: "pointer", fontFamily: "'Space Mono', monospace", marginBottom: "48px" }}>
              + ADD
            </button>
          )}
        </div>

        <AvatarSection />

        {(isAdding || editingId !== null) && (
          <div className="mb-6 p-3" style={{ border: "1px solid var(--border-light)" }}>
            <div className="space-y-2">
              {[
                { key: "category", ph: "Category" },
                { key: "zhTitle", ph: "ZH Title" },
                { key: "zhSubtitle", ph: "ZH Subtitle" },
                { key: "enTitle", ph: "EN Title" },
                { key: "enSubtitle", ph: "EN Subtitle" },
                { key: "year", ph: "Year" },
              ].map((f) => (
                <input
                  key={f.key}
                  placeholder={f.ph}
                  value={editForm[f.key as keyof typeof editForm]}
                  onChange={(e) => setEditForm({ ...editForm, [f.key]: e.target.value })}
                  style={{
                    width: "100%",
                    fontSize: "11px",
                    padding: "6px 8px",
                    border: "1px solid var(--border-light)",
                    outline: "none",
                    background: "transparent",
                    color: "var(--text-charcoal)",
                    fontFamily: "'Space Mono', monospace",
                  }}
                />
              ))}
            </div>
            <div className="flex gap-2 mt-2">
              <button onClick={saveEdit} style={{ fontSize: "10px", padding: "3px 10px", background: "#FFFFFF", color: "#1A1A1A", border: "none", cursor: "pointer", fontFamily: "'Space Mono', monospace" }}>SAVE</button>
              <button onClick={() => { setIsAdding(false); setEditingId(null); }} style={{ fontSize: "10px", padding: "3px 10px", background: "none", border: "1px solid var(--border-light)", cursor: "pointer", fontFamily: "'Space Mono', monospace", color: "var(--text-charcoal)" }}>CANCEL</button>
            </div>
          </div>
        )}

        {sectionOrder.map((category) => {
          const sectionItems = sections[category];
          if (!sectionItems || sectionItems.length === 0) return null;
          return (
            <div key={category} style={{ borderBottom: "1px solid var(--border-light)", paddingBottom: "16px", marginBottom: "16px" }}>
              {sectionItems.map((item, idx) => (
                <div key={item.id} className="flex gap-4" style={{ marginBottom: idx < sectionItems.length - 1 ? "16px" : "0" }}>
                  {idx === 0 && <span style={{ fontSize: "12px", fontWeight: 400, color: "var(--text-charcoal)", lineHeight: 1.6, flexShrink: 0, width: "80px" }}>{category}</span>}
                  {idx > 0 && <span style={{ width: "80px", flexShrink: 0 }} />}
                  <div className="flex-1 relative group">
                    <p style={{ fontSize: "12px", lineHeight: 1.6, color: "var(--text-charcoal)", whiteSpace: "pre-line" }}>{item.title}</p>
                    {item.subtitle && <p style={{ fontSize: "12px", lineHeight: 1.6, color: "var(--text-grey)", whiteSpace: "pre-line" }}>{item.subtitle}</p>}
                    <p style={{ fontSize: "12px", lineHeight: 1.6, color: "var(--text-charcoal)" }}>{item.year}</p>
                    {isAdmin && useDb && (
                      <div className="flex gap-2 mt-1">
                        <button onClick={() => startEdit(item)} style={{ fontSize: "9px", color: "var(--text-grey)", background: "none", border: "none", cursor: "pointer", fontFamily: "'Space Mono', monospace" }}>EDIT</button>
                        <button onClick={() => { if (confirm("Delete?")) deleteCv.mutate({ id: item.id }); }} style={{ fontSize: "9px", color: "#E74C3C", background: "none", border: "none", cursor: "pointer", fontFamily: "'Space Mono', monospace" }}>DEL</button>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          );
        })}

        <p style={{ fontSize: "11px", color: "var(--text-grey)", marginTop: "32px" }}>Last Updated 2025.06</p>
      </div>
    </aside>
  );
}

function AvatarSection() {
  const { isAdmin } = useAuth();
  const utils = trpc.useUtils();
  const artFrameRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);
  const [editingAvatar, setEditingAvatar] = useState(false);

  const { data: settings } = trpc.settings.get.useQuery();
  const updateSettings = trpc.settings.update.useMutation({
    onSuccess: () => utils.settings.get.invalidate(),
  });

  const avatarUrl = settings?.avatarImage || "/images/portrait.jpg";

  useEffect(() => {
    if (!artFrameRef.current || !imageRef.current) return;
    const tween = gsap.to(imageRef.current, {
      y: -40,
      ease: "none",
      scrollTrigger: {
        trigger: artFrameRef.current,
        start: "top bottom",
        end: "bottom top",
        scrub: true,
      },
    });
    return () => {
      if (tween.scrollTrigger) tween.scrollTrigger.kill();
      tween.kill();
    };
  }, [avatarUrl]);

  return (
    <div className="mb-10">
      <div ref={artFrameRef} style={{ border: "1px solid var(--border-light)", boxShadow: "0px 4px 15px rgba(0,0,0,0.08)", overflow: "hidden", aspectRatio: "1 / 1", width: "100%" }}>
        <img ref={imageRef} src={avatarUrl} alt="Portrait" className="block" style={{ width: "100%", height: "100%", objectFit: "cover" }} loading="lazy" />
      </div>
      {isAdmin && (
        <div className="mt-2">
          {editingAvatar ? (
            <div className="p-2" style={{ border: "1px solid var(--border-light)" }}>
              <ImageUpload
                value={avatarUrl}
                onChange={(url) => updateSettings.mutate({ avatarImage: url })}
                label="Avatar"
                variant="light"
              />
              <button
                onClick={() => setEditingAvatar(false)}
                style={{ fontSize: "10px", marginTop: "8px", padding: "3px 10px", background: "none", border: "1px solid var(--border-light)", cursor: "pointer", fontFamily: "'Space Mono', monospace", color: "var(--text-charcoal)" }}
              >
                CLOSE
              </button>
            </div>
          ) : (
            <button
              onClick={() => setEditingAvatar(true)}
              style={{ fontSize: "10px", color: "var(--text-grey)", background: "none", border: "none", cursor: "pointer", fontFamily: "'Space Mono', monospace" }}
            >
              EDIT AVATAR
            </button>
          )}
        </div>
      )}
    </div>
  );
}
