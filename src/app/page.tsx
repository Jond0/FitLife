"use client";

import { useProfileStore } from "@/store/useProfileStore";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Dumbbell, Loader2 } from "lucide-react";
import { Profile } from "@prisma/client";

export default function Home() {
  const router = useRouter();
  const { profileId, setProfileId } = useProfileStore();
  const [mounted, setMounted] = useState(false);
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setMounted(true);
    if (profileId) {
      router.push("/dashboard");
    } else {
      fetchProfiles();
    }
  }, [profileId, router]);

  const fetchProfiles = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/profiles");
      if (res.ok) {
        const data = await res.json();
        setProfiles(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectProfile = (id: string) => {
    setProfileId(id);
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
          {loading ? (
            <div className="flex justify-center p-4">
              <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
            </div>
          ) : profiles.length > 0 ? (
            profiles.map(profile => (
              <button 
                key={profile.id}
                onClick={() => handleSelectProfile(profile.id)}
                className="flex items-center justify-between rounded-xl border bg-card p-4 shadow-sm transition-colors hover:bg-muted"
              >
                <div className="text-left">
                  <div className="font-semibold">{profile.name}</div>
                  <div className="text-sm text-muted-foreground capitalize">
                    Objectif: {profile.goal.replace('_', ' ')}
                  </div>
                </div>
              </button>
            ))
          ) : (
            <div className="text-center text-sm text-muted-foreground">
              Aucun profil trouvé dans la base de données.
            </div>
          )}
          
          <button 
            className="flex items-center justify-center rounded-xl border border-dashed p-4 text-sm font-medium text-muted-foreground transition-colors hover:border-primary hover:text-primary"
            onClick={() => alert("La création de profil n'est pas encore implémentée. Merci de choisir le profil Admin.")}
          >
            + Créer un nouveau profil
          </button>
        </div>
      </div>
    </div>
  );
}
