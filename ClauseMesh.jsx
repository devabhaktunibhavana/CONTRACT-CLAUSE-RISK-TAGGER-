import { useEffect, useMemo, useState } from "react";
import "./App.css";

const DEMO_ACCOUNT = {
  name: "Demo User",
  email: "demo@clausemesh.com",
  password: "Demo123",
};

const DEFAULT_WORKSPACES = [
  {
    id: "construction",
    name: "ABC Construction",
    type: "Construction",
    icon: "🏗️",
    contracts: 24,
  },
  {
    id: "finance",
    name: "Arjun Finance",
    type: "Lending & Finance",
    icon: "💰",
    contracts: 13,
  },
];

const recentContracts = [
  ["House Construction Agreement", "Construction", "High · 8.4", "Today", "high"],
  ["ABC Vendor Agreement", "Vendor", "Medium · 5.7", "Yesterday", "medium"],
  ["Contractor Services Agreement", "Services", "Low · 2.8", "3 days ago", "low"],
];

function App() {
  const [account, setAccount] = useState(() => {
    const saved = localStorage.getItem("clausemesh_account");
    return saved ? JSON.parse(saved) : null;
  });

  const [workspaces, setWorkspaces] = useState(() => {
    const saved = localStorage.getItem("clausemesh_workspaces");
    return saved ? JSON.parse(saved) : DEFAULT_WORKSPACES;
  });

  const [screen, setScreen] = useState("login");
  const [authMode, setAuthMode] = useState("signin");
  const [selectedWorkspace, setSelectedWorkspace] = useState(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const [contractType, setContractType] = useState("Construction Agreement");
  const [jurisdiction, setJurisdiction] = useState("India");
  const [verificationDone, setVerificationDone] = useState(false);
  const [paymentDone, setPaymentDone] = useState(false);
  const [selectedClause, setSelectedClause] = useState(null);
  const [reportReady, setReportReady] = useState(false);

  useEffect(() => {
    if (account) setScreen("workspace");
  }, []);

  useEffect(() => {
    localStorage.setItem("clausemesh_workspaces", JSON.stringify(workspaces));
  }, [workspaces]);

  const openWorkspace = (workspace) => {
    setSelectedWorkspace(workspace);
    setScreen("dashboard");
  };

  const logout = () => {
    setAccount(null);
    setSelectedWorkspace(null);
    setSelectedFile(null);
    setVerificationDone(false);
    setPaymentDone(false);
    setReportReady(false);
    localStorage.removeItem("clausemesh_account");
    setScreen("login");
  };

  const handleAuth = (e) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const name = String(form.get("name") || "").trim();
    const email = String(form.get("email") || "").trim().toLowerCase();
    const password = String(form.get("password") || "");

    if (!email || !password || (authMode === "signup" && !name)) {
      alert("Please complete all required fields.");
      return;
    }

    const stored = JSON.parse(localStorage.getItem("clausemesh_registered_users") || "[]");

    if (authMode === "signup") {
      if (stored.some((u) => u.email === email)) {
        alert("An account with this email already exists. Please sign in.");
        setAuthMode("signin");
        return;
      }

      const user = { name, email, password };
      localStorage.setItem(
        "clausemesh_registered_users",
        JSON.stringify([...stored, user])
      );
      localStorage.setItem("clausemesh_account", JSON.stringify(user));
      setAccount(user);
      setScreen("workspace");
      return;
    }

    const demo =
      email === DEMO_ACCOUNT.email && password === DEMO_ACCOUNT.password;

    const user = stored.find(
      (u) => u.email === email && u.password === password
    );

    if (!demo && !user) {
      alert(
        "Account not found. For the demo use demo@clausemesh.com / Demo123, or create a new account."
      );
      return;
    }

    const signedInUser = demo ? DEMO_ACCOUNT : user;
    localStorage.setItem("clausemesh_account", JSON.stringify(signedInUser));
    setAccount(signedInUser);
    setScreen("workspace");
  };

  const createWorkspace = (e) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const name = String(form.get("workspaceName") || "").trim();
    const type = String(form.get("workspaceType") || "General Business");
    const icon =
      type === "Construction"
        ? "🏗️"
        : type === "Lending & Finance"
        ? "💰"
        : "🏢";

    if (!name) {
      alert("Please enter a workspace name.");
      return;
    }

    const newWorkspace = {
      id: `${Date.now()}`,
      name,
      type,
      icon,
      contracts: 0,
    };

    setWorkspaces((current) => [...current, newWorkspace]);
    setSelectedWorkspace(newWorkspace);
    setScreen("dashboard");
  };

  const startAnalysis = () => {
    setSelectedFile(null);
    setVerificationDone(false);
    setPaymentDone(false);
    setReportReady(false);
    setSelectedClause(null);
    setScreen("analyzer");
  };

  const goToVerification = () => {
    if (!selectedFile) {
      alert("Please upload a contract first.");
      return;
    }
    setScreen("verification");
  };

  const verifyContract = () => {
    setVerificationDone(true);
    setScreen("Ś");
  };

  const payAndAnalyze = () => {
    setPaymentDone(true);
    setScreen("analysis");
  };

  const generateReport = () => {
    setReportReady(true);
    setScreen("report");
  };

  const workspaceName = selectedWorkspace?.name || "Workspace";
  const workspaceType = selectedWorkspace?.type || "General Business";

  if (screen === "login") {
    return (
      <div className="app">
        <div className="login-container">
          <div className="login-brand">
            <div className="brand-logo">C</div>
            <h1>ClauseMesh</h1>
            <p className="tagline">
              Understand your contracts
              <br />
              before they become problems.
            </p>
            <p className="description">
              AI-powered contract risk intelligence that helps businesses
              identify risks, understand their impact, and explore safer
              alternatives.
            </p>
            <div className="feature-list">
              <div><span>✓</span> Explain contract risks</div>
              <div><span>✓</span> Discover safer alternatives</div>
              <div><span>✓</span> Build an auditable review trail</div>
            </div>
          </div>

          <div className="login-card">
            <h2>{authMode === "signin" ? "Welcome back" : "Create your account"}</h2>
            <p className="login-subtitle">
              {authMode === "signin"
                ? "Sign in to continue to ClauseMesh"
                : "Start organizing your contract reviews"}
            </p>

            <form onSubmit={handleAuth}>
              {authMode === "signup" && (
                <>
                  <label>Full name</label>
                  <input name="name" placeholder="Your name" />
                </>
              )}

              <label>Email address</label>
              <input
                name="email"
                type="email"
                placeholder="you@example.com"
                autoComplete="email"
              />

              <label>Password</label>
              <input
                name="password"
                type="password"
                placeholder="Enter your password"
                autoComplete={authMode === "signin" ? "current-password" : "new-password"}
              />

              {authMode === "signin" && (
                <div className="login-options">
                  <label className="remember">
                    <input type="checkbox" /> Remember me
                  </label>
                  <button type="button" className="forgot-password">
                    Forgot password?
                  </button>
                </div>
              )}

              <button className="login-button" type="submit">
                {authMode === "signin" ? "Sign in" : "Create account"}
              </button>
            </form>

            <div className="signup">
              {authMode === "signin" ? "Don't have an account?" : "Already have an account?"}
              <button
                type="button"
                onClick={() =>
                  setAuthMode(authMode === "signin" ? "signup" : "signin")
                }
              >
                {authMode === "signin" ? "Create account" : "Sign in"}
              </button>
            </div>

            {authMode === "signin" && (
              <div className="demo-credentials">
                <strong>Hackathon demo</strong>
                <span>demo@clausemesh.com</span>
                <span>Demo123</span>
              </div>
            )}

            <div className="legal-note">
              AI-generated analysis is informational and does not replace
              professional legal advice.
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (screen === "workspace") {
    return (
      <div className="workspace-page">
        <div className="workspace-header">
          <div className="workspace-logo">C</div>
          <div>
            <h1>ClauseMesh</h1>
            <p>Welcome, {account?.name || "User"}</p>
          </div>
          <button className="logout-button" onClick={logout}>Sign out</button>
        </div>

        <div className="workspace-content">
          <div className="workspace-title-row">
            <div>
              <p className="eyebrow">YOUR WORKSPACES</p>
              <h2>Select a workspace</h2>
              <p className="workspace-description">
                Keep contracts, reviews and risk history separated by business area.
              </p>
            </div>
            <button className="create-button" onClick={() => setScreen("createWorkspace")}>
              + Create Workspace
            </button>
          </div>

          <div className="workspace-grid">
            {workspaces.map((item) => (
              <div className="workspace-card" key={item.id}>
                <div className="workspace-icon">{item.icon}</div>
                <h3>{item.name}</h3>
                <p>{item.type}</p>
                <div className="workspace-stats">
                  <strong>{item.contracts}</strong>
                  <span>contracts</span>
                </div>
                <button className="workspace-button" onClick={() => openWorkspace(item)}>
                  Open Workspace →
                </button>
              </div>
            ))}

            <div className="workspace-card create-card">
              <div className="create-icon">+</div>
              <h3>New workspace</h3>
              <p>Create a separate space for another business, team or contract type.</p>
              <button className="create-button" onClick={() => setScreen("createWorkspace")}>
                + Create Workspace
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (screen === "createWorkspace") {
    return (
      <div className="workspace-page">
        <div className="workspace-header">
          <button className="back-button" onClick={() => setScreen("workspace")}>
            ← Workspaces
          </button>
          <div className="workspace-logo">C</div>
        </div>

        <div className="create-workspace-page">
          <p className="eyebrow">NEW WORKSPACE</p>
          <h1>Create a workspace</h1>
          <p>
            Keep contracts, reports and risk history separated for each business area.
          </p>

          <form className="create-workspace-form" onSubmit={createWorkspace}>
            <label>Workspace name</label>
            <input
              name="workspaceName"
              placeholder="e.g. ABC Construction"
              autoFocus
            />

            <label>Business type</label>
            <select name="workspaceType">
              <option>Construction</option>
              <option>Lending & Finance</option>
              <option>General Business</option>
              <option>Professional Services</option>
            </select>

            <div className="workspace-preview">
              <span>✓</span>
              <div>
                <strong>Separate contract intelligence</strong>
                <p>
                  Contracts uploaded here stay organized under this workspace.
                </p>
              </div>
            </div>

            <button className="login-button" type="submit">
              Create Workspace →
            </button>
          </form>
        </div>
      </div>
    );
  }

  if (screen === "dashboard") {
    const isFinance = workspaceType === "Lending & Finance";

    return (
      <div className="dashboard-page">
        <aside className="sidebar">
          <div className="sidebar-logo">
            C <span>ClauseMesh</span>
          </div>

          <div className="workspace-label">CURRENT WORKSPACE</div>
          <button className="current-workspace" onClick={() => setScreen("workspace")}>
            {selectedWorkspace?.icon} {workspaceName} ▾
          </button>

          <nav>
            <button className="nav-item active">Overview</button>
            <button className="nav-item">Contracts</button>
            <button className="nav-item">Risk Reviews</button>
            <button className="nav-item">Reports</button>
          </nav>

          <div className="sidebar-bottom">
            <button className="nav-item" onClick={() => setScreen("workspace")}>
              ← Switch Workspace
            </button>
            <button className="nav-item" onClick={logout}>
              Sign out
            </button>
          </div>
        </aside>

        <main className="dashboard-main">
          <header className="dashboard-header">
            <div>
              <p className="eyebrow">{workspaceType.toUpperCase()} WORKSPACE</p>
              <h1>Good morning 👋</h1>
              <p className="dashboard-subtitle">
                {isFinance
                  ? "Review loan, security and financial agreements in one place."
                  : "Here's what's happening with your contracts."}
              </p>
            </div>
            <button className="analyze-button" onClick={startAnalysis}>
              + Analyze Contract
            </button>
          </header>

          <section className="stats-grid">
            <div className="stat-card"><span>Total Contracts</span><strong>{selectedWorkspace?.contracts || 0}</strong><small>In this workspace</small></div>
            <div className="stat-card"><span>High Risk</span><strong>6</strong><small>Need attention</small></div>
            <div className="stat-card"><span>Medium Risk</span><strong>11</strong><small>Worth reviewing</small></div>
            <div className="stat-card"><span>Low Risk</span><strong>7</strong><small>Lower concern</small></div>
          </section>

          <section className="contracts-section">
            <div className="section-heading">
              <div>
                <h2>Recent Contracts</h2>
                <p>Review the latest analyses in {workspaceName}.</p>
              </div>
              <button className="view-all">View all →</button>
            </div>

            <div className="contracts-table">
              <div className="table-header">
                <span>Contract</span><span>Type</span><span>Risk</span><span>Last reviewed</span>
              </div>

              {recentContracts.map(([name, type, risk, date, level]) => (
                <div className="contract-row" key={name}>
                  <div><strong>{name}</strong><small>Contract review</small></div>
                  <span>{type}</span>
                  <span className={`risk ${level}`}>{risk}</span>
                  <span>{date}</span>
                </div>
              ))}
            </div>
          </section>

          <section className="insight-card">
            <div className="insight-icon">✦</div>
            <div>
              <p className="eyebrow">CLAUSEMESH INSIGHT</p>
              <h3>Don't just detect risk. Understand it.</h3>
              <p>
                ClauseMesh identifies potentially risky clauses, explains why
                they matter, and helps users explore safer alternatives before negotiation.
              </p>
            </div>
          </section>
        </main>
      </div>
    );
  }

  if (screen === "analyzer") {
    return (
      <div className="analyzer-page">
        <header className="analyzer-header">
          <button className="back-button" onClick={() => setScreen("dashboard")}>
            ← {workspaceName}
          </button>
          <div className="analyzer-logo">C</div>
        </header>

        <main className="analyzer-content">
          <div className="analyzer-intro">
            <p className="eyebrow">CONTRACT REVIEW</p>
            <h1>Analyze a Contract</h1>
            <p>
              Upload a document, define its context, verify it, and then run a
              paid first-level AI risk review.
            </p>
          </div>

          <div className="analyzer-card">
            <div className="upload-area">
              <div className="upload-icon">↑</div>
              <h2>Upload your contract</h2>
              <p>Choose a PDF, DOC or DOCX contract from your computer.</p>

              <label className="browse-button">
                Browse files
                <input
                  type="file"
                  accept=".pdf,.doc,.docx"
                  hidden
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) setSelectedFile(file);
                  }}
                />
              </label>

              {selectedFile && (
                <div className="selected-file">
                  <span>📄</span>
                  <div>
                    <strong>{selectedFile.name}</strong>
                    <small>Ready for verification</small>
                  </div>
                </div>
              )}

              <small>PDF, DOC or DOCX · Maximum 10 MB</small>
            </div>

            <div className="contract-details">
              <div className="form-field">
                <label>Contract type</label>
                <select value={contractType} onChange={(e) => setContractType(e.target.value)}>
                  <option>Construction Agreement</option>
                  <option>Vendor Agreement</option>
                  <option>Loan Agreement</option>
                  <option>Employment Agreement</option>
                  <option>Service Agreement</option>
                  <option>Other</option>
                </select>
              </div>

              <div className="form-field">
                <label>Jurisdiction</label>
                <select value={jurisdiction} onChange={(e) => setJurisdiction(e.target.value)}>
                  <option>India</option>
                  <option>United States</option>
                  <option>United Kingdom</option>
                  <option>Other</option>
                </select>
              </div>
            </div>

            <div className="verification-note">
              <div className="verification-icon">✓</div>
              <div>
                <strong>Context verification comes first</strong>
                <p>
                  We verify the supplied contract context before charging for
                  and running the AI analysis.
                </p>
              </div>
            </div>

            <button className="continue-button" onClick={goToVerification}>
              Continue →
            </button>
          </div>
        </main>
      </div>
    );
  }

  if (screen === "verification") {
    return (
      <div className="verification-page">
        <header className="verification-header">
          <button className="back-button" onClick={() => setScreen("analyzer")}>
            ← Contract Analysis
          </button>
          <div className="analyzer-logo">C</div>
        </header>

        <main className="verification-content">
          <div className="verification-intro">
            <p className="eyebrow">VERIFICATION GATE</p>
            <h1>Verify Contract Context</h1>
            <p>
              Before ClauseMesh performs AI risk analysis, we verify the basic
              context of the agreement.
            </p>
          </div>

          <div className="verification-layout">
            <div className="verification-main">
              <div className="document-card">
                <div className="document-icon">📄</div>
                <div>
                  <strong>{selectedFile?.name}</strong>
                  <span>{contractType} · {jurisdiction}</span>
                </div>
              </div>

              <div className="checks-card">
                <h2>Contract context</h2>

                <div className="check-row"><span className="check-success">✓</span><div><strong>Contract type identified</strong><p>{contractType}</p></div></div>
                <div className="check-row"><span className="check-success">✓</span><div><strong>Jurisdiction selected</strong><p>{jurisdiction}</p></div></div>
                <div className="check-row"><span className="check-warning">!</span><div><strong>Parties require confirmation</strong><p>Parties mentioned in the agreement should be reviewed.</p></div></div>
                <div className="check-row"><span className="check-warning">!</span><div><strong>Effective date</strong><p>The agreement date will be checked before analysis.</p></div></div>
              </div>

              <button className="verify-button" onClick={verifyContract}>
                Verify Contract →
              </button>
            </div>

            <aside className="why-card">
              <div className="why-icon">✓</div>
              <h3>Why verify first?</h3>
              <p>
                AI risk analysis depends on the context supplied for an agreement.
              </p>
              <p>
                Verification is a readiness check, not a government legal approval.
              </p>
              <div className="verification-flow">
                <span>Contract</span><b>→</b><span>Context</span><b>→</b><span>Payment</span><b>→</b><span>Analysis</span>
              </div>
            </aside>
          </div>
        </main>
      </div>
    );
  }

  if (screen === "payment") {
    return (
      <div className="verification-page">
        <header className="verification-header">
          <button className="back-button" onClick={() => setScreen("verification")}>
            ← Verification
          </button>
          <div className="analyzer-logo">C</div>
        </header>

        <main className="verification-content">
          <div className="verification-intro">
            <p className="eyebrow">ONE-TIME ANALYSIS</p>
            <h1>Ready to analyze</h1>
            <p>
              Verification is complete. The next step represents the future
              x402-protected analysis request.
            </p>
          </div>

          <div className="verification-layout">
            <div className="verification-main">
              <div className="checks-card">
                <div className="result-status">
                  <div className="result-check">✓</div>
                  <div>
                    <strong>Contract context verified</strong>
                    <p>{selectedFile?.name} · {jurisdiction}</p>
                  </div>
                </div>

                <div className="payment-box">
                  <span>ANALYSIS FEE</span>
                  <strong>$0.50</strong>
                  <p>One-time payment per contract analysis. No subscription.</p>
                </div>

                <button className="verify-button" onClick={payAndAnalyze}>
                  Pay once & Analyze →
                </button>
              </div>
            </div>

            <aside className="why-card">
              <div className="why-icon">↗</div>
              <h3>x402-ready architecture</h3>
              <p>
                In the final backend, this button will call the x402-protected
                contract analysis endpoint.
              </p>
              <p>
                Algorand settlement can be connected here without changing the
                contract review screens.
              </p>
            </aside>
          </div>
        </main>
      </div>
    );
  }

  if (screen === "analysis") {
    const clauses = [
      {
        id: 8,
        title: "Unlimited indemnification",
        risk: "High",
        score: "8.7",
        reason: "The obligation is broad and does not clearly limit the user's financial exposure.",
        safer: "Limit indemnification to losses directly caused by negligence, breach or willful misconduct, subject to an agreed liability cap.",
      },
      {
        id: 14,
        title: "Unclear termination conditions",
        risk: "Medium",
        score: "6.1",
        reason: "Notice requirements and post-termination responsibilities are not clearly defined.",
        safer: "Define notice periods, termination events, payment obligations and transition duties.",
      },
      {
        id: 19,
        title: "Broad data-sharing permission",
        risk: "Medium",
        score: "5.8",
        reason: "The clause may allow wider sharing than necessary for the contract purpose.",
        safer: "Limit processing and sharing to defined purposes, recipients and retention requirements.",
      },
    ];

    return (
      <div className="analysis-page">
        <header className="analysis-header">
          <button className="back-button" onClick={() => setScreen("dashboard")}>
            ← {workspaceName}
          </button>
          <div className="analyzer-logo">C</div>
        </header>

        <main className="analysis-content">
          <div className="analysis-top">
            <div>
              <p className="eyebrow">AI CLAUSE INTELLIGENCE</p>
              <h1>Contract Risk Analysis</h1>
              <p>
                {selectedFile?.name} · {contractType} · {jurisdiction}
              </p>
            </div>
            <div className="analysis-status">Analysis complete</div>
          </div>

          <div className="risk-summary">
            <div className="risk-summary-card"><span>Overall Risk</span><strong>7.4/10</strong></div>
            <div className="risk-summary-card"><span>High Risk</span><strong>3</strong></div>
            <div className="risk-summary-card"><span>Medium Risk</span><strong>6</strong></div>
            <div className="risk-summary-card"><span>Clauses Reviewed</span><strong>24</strong></div>
          </div>

          {clauses.map((clause) => (
            <button
              className="clause-card"
              key={clause.id}
              onClick={() => setSelectedClause(clause.id === selectedClause ? null : clause.id)}
            >
              <div className="clause-header">
                <div>
                  <div className="clause-number">CLAUSE {clause.id}</div>
                  <h3>{clause.title}</h3>
                </div>
                <span className={`risk-badge ${clause.risk.toLowerCase()}`}>
                  {clause.risk.toUpperCase()} · {clause.score}
                </span>
              </div>

              {selectedClause === clause.id && (
                <div className="clause-content">
                  <div className="clause-original">
                    <span>WHY IT MATTERS</span>
                    <p>{clause.reason}</p>
                  </div>
                  <div className="risk-explanation">
                    <span>AI EXPLANATION</span>
                    <p>
                      The clause may shift disproportionate financial,
                      operational or legal exposure to one party.
                    </p>
                  </div>
                  <div className="safer-alternative">
                    <span>SAFER ALTERNATIVE DIRECTION</span>
                    <p>{clause.safer}</p>
                  </div>
                </div>
              )}
            </button>
          ))}

          <div className="report-card">
            <div>
              <p className="eyebrow">NEXT STEP</p>
              <h2>Turn the analysis into an actionable report.</h2>
              <p>
                Generate an executive summary, risk breakdown, priority clauses
                and recommended actions.
              </p>
            </div>
            <button className="analyze-button" onClick={generateReport}>
              Generate Report →
            </button>
          </div>
        </main>
      </div>
    );
  }

  if (screen === "report") {
    return (
      <div className="report-page">
        <header className="report-header">
          <button className="back-button" onClick={() => setScreen("analysis")}>
            ← Risk Analysis
          </button>
          <div className="analyzer-logo">C</div>
        </header>

        <main className="report-content">
          <div className="report-title">
            <div>
              <p className="eyebrow">CLAUSEMESH CONTRACT REPORT</p>
              <h1>Contract Risk Report</h1>
              <p>{selectedFile?.name || "Contract.pdf"}</p>
            </div>
            <div className="report-actions">
              <button className="secondary-button" onClick={() => window.print()}>
                Print / Save PDF
              </button>
            </div>
          </div>

          <section className="report-card-light">
            <div className="report-section-title">
              <span>01</span>
              <div><h2>Executive Summary</h2><p>Overall assessment of the contract.</p></div>
            </div>
            <div className="overall-risk">
              <div className="overall-score"><strong>7.4</strong><span>/ 10</span></div>
              <div>
                <span className="risk-badge high">HIGH ATTENTION</span>
                <p>
                  The agreement contains several clauses that may create
                  financial and operational exposure. The highest priority is
                  the indemnification provision.
                </p>
              </div>
            </div>
          </section>

          <section className="report-card-light">
            <div className="report-section-title">
              <span>02</span>
              <div><h2>Contract Information</h2></div>
            </div>
            <div className="report-info-grid">
              <div><span>CONTRACT TYPE</span><strong>{contractType}</strong></div>
              <div><span>JURISDICTION</span><strong>{jurisdiction}</strong></div>
              <div><span>WORKSPACE</span><strong>{workspaceName}</strong></div>
              <div><span>ANALYSIS TYPE</span><strong>AI Clause Review</strong></div>
            </div>
          </section>

          <section className="report-card-light">
            <div className="report-section-title">
              <span>03</span>
              <div><h2>Risk Breakdown</h2><p>Distribution of identified contract risks.</p></div>
            </div>
            <div className="report-risk-grid">
              <div className="report-risk high-box"><span>HIGH RISK</span><strong>3</strong><p>Priority review</p></div>
              <div className="report-risk medium-box"><span>MEDIUM RISK</span><strong>6</strong><p>Worth reviewing</p></div>
              <div className="report-risk low-box"><span>LOW / ACCEPTABLE</span><strong>15</strong><p>Lower concern</p></div>
            </div>
          </section>

          <section className="report-card-light">
            <div className="report-section-title">
              <span>04</span>
              <div><h2>Priority Clauses</h2><p>Clauses that deserve attention before signing.</p></div>
            </div>

            <div className="report-clause">
              <div className="report-clause-top">
                <div><span>CLAUSE 08</span><h3>Unlimited indemnification</h3></div>
                <span className="risk-badge high">HIGH · 8.7</span>
              </div>
              <div className="report-clause-grid">
                <div><span>WHY IT MATTERS</span><p>Broad language may create disproportionate financial exposure.</p></div>
                <div><span>SAFER DIRECTION</span><p>Use defined triggers, scope and a reasonable liability cap.</p></div>
              </div>
            </div>

            <div className="report-clause">
              <div className="report-clause-top">
                <div><span>CLAUSE 14</span><h3>Unclear termination conditions</h3></div>
                <span className="risk-badge medium">MEDIUM · 6.1</span>
              </div>
              <div className="report-clause-grid">
                <div><span>WHY IT MATTERS</span><p>Notice and post-termination responsibilities are unclear.</p></div>
                <div><span>SAFER DIRECTION</span><p>Define notice periods, triggers and transition responsibilities.</p></div>
              </div>
            </div>
          </section>

          <section className="report-card-light">
            <div className="report-section-title">
              <span>05</span>
              <div><h2>Recommended Actions</h2><p>Suggested next steps before signing.</p></div>
            </div>

            {[
              ["01", "Review indemnification", "Consider introducing a clearly defined liability scope and cap."],
              ["02", "Clarify termination conditions", "Define notice periods and responsibilities after termination."],
              ["03", "Review privacy language", "Make permitted use, recipients and retention requirements explicit."],
            ].map(([n, title, text]) => (
              <div className="recommendation" key={n}>
                <span>{n}</span>
                <div><strong>{title}</strong><p>{text}</p></div>
              </div>
            ))}
          </section>

          <div className="report-disclaimer">
            <strong>Important</strong>
            <p>
              This is an AI-assisted first-level contract review. It helps
              identify areas that may require attention and does not replace
              advice from a qualified legal professional.
            </p>
          </div>

          <div className="report-navigation">
            <button className="secondary-button" onClick={() => setScreen("analysis")}>
              ← Review Analysis
            </button>
            <button className="analyze-button" onClick={() => setScreen("dashboard")}>
              Back to Dashboard →
            </button>
          </div>
        </main>
      </div>
    );
  }

  return null;
}

export default App;