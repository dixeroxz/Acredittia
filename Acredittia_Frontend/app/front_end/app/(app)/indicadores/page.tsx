"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import * as Api from "@/lib/cliente";
import OpsProviders from "@/components/ops/OpsProviders";
import IndicadoresView from "@/components/ops/IndicadoresView";

export default function IndicadoresPage() {
  const router = useRouter();

  useEffect(() => {
    if (Api.currentUser()?.role !== "admin") router.replace("/dashboard");
  }, [router]);

  if (Api.currentUser()?.role !== "admin") return null;

  return (
    <OpsProviders>
      <IndicadoresView />
    </OpsProviders>
  );
}
