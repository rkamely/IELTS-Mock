"use client";
import { useState } from "react";
import { ChevronRight, History, LayoutDashboard, Menu } from "lucide-react";
import { Logo } from "@/components/branding/shared";
export function WorkspaceLayout({ book, view, onNavigate, children }) {
  const [mobile, setMobile] = useState(false);
  function navigate(next) {
    onNavigate(next);
    setMobile(false);
  }
  return (
    <div className="dashboard flex min-h-screen">
      <aside className={`sidebar ${mobile ? "open" : ""}`}>
        <Logo />
        <div className="nav-caption">WORKSPACE</div>
        <nav>
          <button
            className={view === "library" ? "active" : ""}
            onClick={() => navigate("library")}
          >
            <LayoutDashboard size={19} /> Practice library
          </button>
          <button
            className={view === "history" ? "active" : ""}
            onClick={() => navigate("history")}
          >
            <History size={19} /> My attempts
          </button>
        </nav>
        <div className="sidebar-bottom">
          <div className="small-card">
            <span className="online-dot" />
            <div>
              <b>{book.module} module</b>
              <p>{book.shortTitle}</p>
            </div>
          </div>
          <div className="profile">
            <span className="avatar">S</span>
            <div>
              <b>Self-study</b>
              <p>Personal workspace</p>
            </div>
          </div>
        </div>
      </aside>
      <main className="main min-w-0">
        <header className="topbar">
          <div>
            <button
              className="mobile-toggle"
              onClick={() => setMobile(!mobile)}
              aria-label="Menu"
              aria-expanded={mobile}
            >
              <Menu />
            </button>
            <span className="breadcrumb">
              Workspace <ChevronRight size={14} />{" "}
              <b>{view === "history" ? "My attempts" : "Practice library"}</b>
            </span>
          </div>
          <span className="local-badge">
            <span className="online-dot" /> Saved on this device
          </span>
        </header>
        <div className="content">{children}</div>
      </main>
    </div>
  );
}
