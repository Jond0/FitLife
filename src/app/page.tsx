"use client";

import { useProfileStore } from "@/store/useProfileStore";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Dumbbell } from "lucide-react";

export default function Home() {
  const router = useRouter();
  const { profileId, setProfileId } = useProfileStore();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    if (profileId) {
      router.push("/dashboard");
    }
  }, [profileId, router]);

  const handleSelectProfile = () => {
    setProfileId("profil-demo-123");
  };

  if (!mounted || profileId) return null;

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background p-4 text-foreground">
      <div className="mx-auto w-full max-w-md space-y-6">
        <div className="flex flex-col items-center space-y-2 text-center">
          <Dumbbell className="h-12 w-12 text-primary" />
          <h1 className="text-3xl font-bold tracking-tight">FitLife</h1>
          <p className="text-muted-foreground">Sélectionnez votre profil pour continuer</p>
        </div>

        <div className="grid gap-4">
          <button 
            onClick={handleSelectProfile}
            className="flex items-center justify-between rounded-xl border bg-card p-4 shadow-sm transition-colors hover:bg-muted"
          >
            <div className="text-left">
              <div className="font-semibold">Utilisateur Principal</div>
              <div className="text-sm text-muted-foreground">Objectif: Remise en forme</div>
            </div>
          </button>
          
          <button className="flex items-center justify-center rounded-xl border border-dashed p-4 text-sm font-medium text-muted-foreground transition-colors hover:border-primary hover:text-primary">
            + Créer un nouveau profil
          </button>
        </div>
      </div>
    </div>
  );
}
