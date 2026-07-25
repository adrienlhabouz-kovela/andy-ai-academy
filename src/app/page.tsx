"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

import { LoadingState } from "@/components/ui";
import { useAppState } from "@/store/AppStateProvider";

/** Entry point: first run goes to onboarding, otherwise straight to the map. */
export default function Home() {
  const { state, ready } = useAppState();
  const router = useRouter();

  useEffect(() => {
    if (!ready) return;
    router.replace(state.child.onboarded ? "/parcours" : "/bienvenue");
  }, [ready, state.child.onboarded, router]);

  return <LoadingState />;
}
