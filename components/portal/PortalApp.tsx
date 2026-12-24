"use client";

import { useEffect, useState } from "react";
import type { BlogRecord } from "@/lib/blog-types";
import { portalApi, portalStorage } from "@/lib/portal-api";
import { LoginGate } from "./LoginGate";
import { PortalDashboard } from "./PortalDashboard";
import { BlogEditor } from "./BlogEditor";

export function PortalApp() {
  const [authState, setAuthState] = useState<"checking" | "guest" | "auth">("checking");
  const [editing, setEditing] = useState<BlogRecord | "new" | null>(null);

  useEffect(() => {
    const token = portalStorage.getToken();
    if (!token) {
      queueMicrotask(() => setAuthState("guest"));
      return;
    }
    portalApi
      .verify()
      .then(() => setAuthState("auth"))
      .catch(() => {
        portalStorage.clearToken();
        setAuthState("guest");
      });
  }, []);

  if (authState === "checking") {
    return (
      <main className="min-h-screen flex items-center justify-center bg-[#FFF2E6] text-[#3A2A26] font-baloo text-lg">
        Verifying session...
      </main>
    );
  }

  if (authState === "guest") {
    return <LoginGate onAuthenticated={() => setAuthState("auth")} />;
  }

  if (editing) {
    return (
      <BlogEditor
        initialBlog={editing === "new" ? null : editing}
        onClose={() => setEditing(null)}
        onSaved={() => setEditing(null)}
      />
    );
  }

  return (
    <PortalDashboard
      onCreateNew={() => setEditing("new")}
      onEdit={(blog) => setEditing(blog)}
      onLogout={() => {
        portalStorage.clearToken();
        setAuthState("guest");
      }}
    />
  );
}
