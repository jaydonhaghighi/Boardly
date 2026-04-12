"use client";

import { Toaster } from "sonner";
import { AuthProvider } from "@/components/providers/auth-provider";
import { WorkspaceProvider } from "@/components/providers/workspace-provider";
import { ProjectProvider } from "@/components/providers/project-provider";

export function AppProviders({ children }: { children: React.ReactNode }) {
  return (
    <AuthProvider>
      <WorkspaceProvider>
        <ProjectProvider>
          {children}
          <Toaster
            richColors
            position="top-right"
            toastOptions={{
              style: {
                background: "#fffaf3",
                border: "1px solid rgba(98,76,50,0.14)",
                color: "#3f2d1f",
              },
            }}
          />
        </ProjectProvider>
      </WorkspaceProvider>
    </AuthProvider>
  );
}
