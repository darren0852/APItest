import Link from "next/link";

const protocols = [
  { name: "OpenAI Chat Completions", path: "/v1/chat/completions" },
  { name: "Anthropic Messages", path: "/v1/messages" },
  { name: "OpenAI Responses", path: "/v1/responses" },
];

const groups = [
  { name: "Kimi（月之暗面）", desc: "K2.6 / K2.7 Code / K3 系列，长上下文与代码能力突出。" },
  { name: "智谱 GLM", desc: "GLM-5.x 系列，高性价比，中文能力优秀。" },
  { name: "MiniMax", desc: "M3 系列，多模态与高速响应。" },
  { name: "DeepSeek", desc: "V4 系列，推理与代码能力业界领先。" },
];

const features = [
  { title: "多协议统一网关", desc: "OpenAI、Anthropic 两套 SDK 都能直接接入，无需改代码，只换 Base URL 和 Key。" },
  { title: "按 Token 精确计费", desc: "输入 / 输出 / 缓存读写分列计价，费用实时在 Portal 可查，账本每笔可审计。" },
  { title: "MYR 本币结算", desc: "全站马来西亚林吉特计价，余额、充值、账单一目了然，无需为汇率烦恼。" },
  { title: "余额 + 套餐双轨", desc: "按量付费或订阅套餐自由选择，企业用户可申请月结。" },
  { title: "独立 API Key 管理", desc: "每个 Key 可单独设置限额、速率、并发与过期时间，团队协作安全可控。" },
  { title: "本地化服务", desc: "马来西亚团队运营，支持 WhatsApp / Email 直接联系，中文英文马来语服务。" },
];

const steps = [
  { step: "01", title: "注册 Portal 账户", desc: "邮箱注册，一分钟开通，无需信用卡。" },
  { step: "02", title: "充值或订阅套餐", desc: "支持本地转账方式，余额与套餐均可使用。" },
  { step: "03", title: "创建 Key 开始调用", desc: "复制 Base URL 与 API Key，替换你现在使用的供应商地址即可。" },
];

export default function Home() {
  return (
    <div style={{ minHeight: "100vh", background: "var(--bg)" }}>
      <header style={{ position: "sticky", top: 0, zIndex: 50, background: "var(--surface-2)", backdropFilter: "blur(12px)", borderBottom: "1px solid var(--line)" }}>
        <nav style={{ maxWidth: 1120, margin: "0 auto", padding: "14px 20px", display: "flex", alignItems: "center", gap: 18 }}>
          <Link href="/" style={{ display: "flex", alignItems: "center", gap: 10, textDecoration: "none" }}>
            <span style={{ width: 30, height: 30, borderRadius: 9, background: "linear-gradient(135deg, var(--brand), var(--cyan))", color: "#fff", display: "inline-flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: 14 }}>V</span>
            <span style={{ color: "var(--ink-strong)", fontWeight: 700, fontSize: 17 }}>Vemix</span>
          </Link>
          <div style={{ flex: 1 }} />
          <Link href="/models" style={{ color: "var(--ink-muted)", textDecoration: "none", fontSize: 14 }}>模型广场</Link>
          <Link href="/docs" style={{ color: "var(--ink-muted)", textDecoration: "none", fontSize: 14 }}>接口文档</Link>
          <Link href="/login" style={{ color: "var(--ink-strong)", textDecoration: "none", fontSize: 14 }}>登录</Link>
          <Link href="/register" className="button button-primary" style={{ padding: "8px 16px", fontSize: 13 }}>注册 Portal</Link>
        </nav>
      </header>

      <section style={{ maxWidth: 1120, margin: "0 auto", padding: "72px 20px 40px", textAlign: "center" }}>
        <span className="badge badge-info">马来西亚本土 AI API 中转站</span>
        <h1 style={{ fontSize: 42, lineHeight: 1.25, margin: "18px auto 0", maxWidth: 760, color: "var(--ink-strong)" }}>
          一个 API Key，接入所有主流大模型
        </h1>
        <p style={{ color: "var(--ink-muted)", fontSize: 17, margin: "16px auto 26px", maxWidth: 640 }}>
          Kimi · 智谱 GLM · MiniMax · DeepSeek 全系列，兼容 OpenAI 与 Anthropic 协议。
          用 MYR 按量计费，Portal 实时查用量，本地团队服务。
        </p>
        <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
          <Link href="/register" className="button button-primary" style={{ padding: "12px 26px", fontSize: 15 }}>免费注册开始使用</Link>
          <Link href="/login" className="button button-secondary" style={{ padding: "12px 26px", fontSize: 15 }}>登录 Portal</Link>
          <Link href="/docs" className="button button-secondary" style={{ padding: "12px 26px", fontSize: 15 }}>查看接入文档</Link>
        </div>
        <div style={{ display: "flex", gap: 28, justifyContent: "center", marginTop: 30, color: "var(--ink-muted)", fontSize: 13, flexWrap: "wrap" }}>
          <span><b style={{ color: "var(--ink-strong)" }}>15+</b> 模型在售</span>
          <span><b style={{ color: "var(--ink-strong)" }}>3</b> 个标准 API 端点</span>
          <span><b style={{ color: "var(--ink-strong)" }}>MYR</b> 全站计价</span>
          <span><b style={{ color: "var(--ink-strong)" }}>99.9%</b> 网关可用性目标</span>
        </div>
      </section>

      <section style={{ maxWidth: 1120, margin: "0 auto", padding: "12px 20px 48px" }}>
        <div className="card" style={{ padding: "18px 22px", display: "flex", gap: 16, alignItems: "center", flexWrap: "wrap", justifyContent: "center" }}>
          {protocols.map((p) => (
            <span key={p.path} style={{ fontFamily: "var(--font-mono)", fontSize: 12.5, padding: "8px 14px", borderRadius: 9, background: "rgba(255,255,255,.6)", border: "1px solid var(--line)", color: "var(--ink-muted)" }}>
              <b style={{ color: "var(--brand)" }}>POST</b>
              <span style={{ margin: "0 8px", color: "var(--ink-faint)" }}>|</span>
              {`https://api.vemixapp.com`}{p.path}
            </span>
          ))}
        </div>
      </section>

      <section style={{ maxWidth: 1120, margin: "0 auto", padding: "0 20px 48px" }}>
        <h2 style={{ textAlign: "center", fontSize: 26, color: "var(--ink-strong)", marginBottom: 24 }}>四大模型家族，持续上新</h2>
        <div className="grid grid-2" style={{ gap: 14 }}>
          {groups.map((g) => (
            <div className="card" key={g.name} style={{ padding: 20 }}>
              <div style={{ fontWeight: 650, color: "var(--ink-strong)", marginBottom: 6 }}>{g.name}</div>
              <p style={{ color: "var(--ink-muted)", fontSize: 13.5, margin: 0 }}>{g.desc}</p>
            </div>
          ))}
        </div>
        <div style={{ textAlign: "center", marginTop: 18 }}>
          <Link href="/models" className="button button-secondary" style={{ padding: "10px 20px", fontSize: 13.5 }}>查看完整模型与实时定价 →</Link>
        </div>
      </section>

      <section style={{ maxWidth: 1120, margin: "0 auto", padding: "0 20px 48px" }}>
        <h2 style={{ textAlign: "center", fontSize: 26, color: "var(--ink-strong)", marginBottom: 24 }}>为什么选择 Vemix</h2>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(280px,1fr))", gap: 14 }}>
          {features.map((f) => (
            <div className="card" key={f.title} style={{ padding: 20 }}>
              <div style={{ fontWeight: 650, color: "var(--ink-strong)", marginBottom: 6 }}>{f.title}</div>
              <p style={{ color: "var(--ink-muted)", fontSize: 13.5, margin: 0, lineHeight: 1.6 }}>{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section style={{ maxWidth: 1120, margin: "0 auto", padding: "0 20px 48px" }}>
        <h2 style={{ textAlign: "center", fontSize: 26, color: "var(--ink-strong)", marginBottom: 24 }}>三步开始使用</h2>
        <div className="grid grid-2" style={{ gap: 14 }}>
          {steps.map((s) => (
            <div className="card" key={s.step} style={{ padding: 20, display: "flex", gap: 14, alignItems: "flex-start" }}>
              <span style={{ fontSize: 22, fontWeight: 800, color: "var(--brand)" }}>{s.step}</span>
              <div>
                <div style={{ fontWeight: 650, color: "var(--ink-strong)", marginBottom: 4 }}>{s.title}</div>
                <p style={{ color: "var(--ink-muted)", fontSize: 13.5, margin: 0 }}>{s.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section style={{ maxWidth: 1120, margin: "0 auto", padding: "0 20px 56px" }}>
        <div className="card" style={{ padding: 28 }}>
          <div className="badge badge-accent" style={{ marginBottom: 12 }}>关于我们</div>
          <h2 style={{ fontSize: 22, color: "var(--ink-strong)", margin: "0 0 14px" }}>Vemix — 马来西亚本土 AI 服务商</h2>
          <p style={{ color: "var(--ink-muted)", fontSize: 14, lineHeight: 1.8, maxWidth: 720, margin: "0 0 18px" }}>
            Vemix 在马来西亚运营 AI API 中转站，把主流大模型以标准协议、透明价格提供给开发者与企业。
            我们提供本币计价、本地支付方式与中文/马来语客户支持，帮助企业快速把 AI 能力接入自己的产品。
          </p>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(220px,1fr))", gap: 14 }}>
            <div style={{ padding: 14, borderRadius: 10, background: "var(--brand-light)" }}>
              <div style={{ fontSize: 11, color: "var(--ink-muted)", marginBottom: 4 }}>服务时间</div>
              <div style={{ color: "var(--ink-strong)", fontSize: 14 }}>周一至周六 · 10:00 - 22:00 (MYT)</div>
            </div>
            <div style={{ padding: 14, borderRadius: 10, background: "var(--brand-light)" }}>
              <div style={{ fontSize: 11, color: "var(--ink-muted)", marginBottom: 4 }}>联系邮箱</div>
              <div style={{ color: "var(--ink-strong)", fontSize: 14 }}>support@vemixapp.com</div>
            </div>
            <div style={{ padding: 14, borderRadius: 10, background: "var(--brand-light)" }}>
              <div style={{ fontSize: 11, color: "var(--ink-muted)", marginBottom: 4 }}>所在地</div>
              <div style={{ color: "var(--ink-strong)", fontSize: 14 }}>马来西亚</div>
            </div>
          </div>
        </div>
      </section>

      <section style={{ maxWidth: 820, margin: "0 auto", padding: "0 20px 72px", textAlign: "center" }}>
        <div className="card" style={{ padding: "36px 24px", background: "linear-gradient(135deg, var(--brand), var(--brand-dark))", border: "none" }}>
          <h2 style={{ color: "#fff", fontSize: 26, margin: "0 0 10px" }}>准备好接入了吗？</h2>
          <p style={{ color: "rgba(255,255,255,.8)", margin: "0 0 20px" }}>注册即送试用额度，几分钟内发出第一个请求。</p>
          <Link href="/register" className="button" style={{ background: "#fff", color: "var(--brand-dark)", padding: "12px 26px", fontSize: 15 }}>立即免费注册</Link>
        </div>
      </section>

      <footer style={{ borderTop: "1px solid var(--line)", background: "var(--surface)" }}>
        <div style={{ maxWidth: 1120, margin: "0 auto", padding: "22px 20px", display: "flex", gap: 18, alignItems: "center", flexWrap: "wrap", color: "var(--ink-muted)", fontSize: 13 }}>
          <span>© 2026 Vemix · Malaysia</span>
          <Link href="/docs" style={{ color: "var(--ink-muted)" }}>接口文档</Link>
          <Link href="/models" style={{ color: "var(--ink-muted)" }}>模型广场</Link>
          <Link href="/login" style={{ color: "var(--ink-muted)" }}>Portal 登录</Link>
          <span style={{ marginLeft: "auto" }}>Base URL: https://api.vemixapp.com</span>
        </div>
      </footer>
    </div>
  );
}

