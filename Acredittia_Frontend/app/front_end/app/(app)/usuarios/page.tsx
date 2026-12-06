"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import * as Api from "@/lib/cliente";
import OpsProviders from "@/components/ops/OpsProviders";
import UsuariosView from "@/components/ops/UsuariosView";

export default function UsuariosPage() {
  const router = useRouter();

  useEffect(() => {
    if (Api.currentUser()?.role !== "admin") router.replace("/dashboard");
  }, [router]);

  if (Api.currentUser()?.role !== "admin") return null;

  return (
    <OpsProviders>
      <UsuariosView />
    </OpsProviders>
  );
}
