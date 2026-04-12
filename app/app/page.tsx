"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useWorkspace } from "@/components/providers/workspace-provider";

export default function AppIndexPage() {
  const router = useRouter();
  const { projects } = useWorkspace();

  useEffect(() => {
    if (projects[0]) {
      router.replace(`/app/project/${projects[0].id}/board`);
      return;
    }

    router.replace("/app/settings");
  }, [projects, router]);

  return null;
}
