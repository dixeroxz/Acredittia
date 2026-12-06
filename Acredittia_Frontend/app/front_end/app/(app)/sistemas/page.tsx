"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import * as Api from "@/lib/cliente";
import OpsProviders from "@/components/ops/OpsProviders";
import SistemasView from "@/components/ops/SistemasView";

export default function SistemasPage() {
  const router = useRouter();

  useEffect(() => {
    if (Api.currentUser()?.role !== "admin") router.replace("/dashboard");
  }, [router]);

  if (Api.currentUser()?.role !== "admin") return null;

  return (
    <OpsProviders>
      <SistemasView />
    </OpsProviders>
  );
}
