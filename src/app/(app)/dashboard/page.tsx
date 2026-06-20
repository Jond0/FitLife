"use client";

import { useEffect, useState } from "react";
import { useProfileStore } from "@/store/useProfileStore";
import { useSportStore } from "@/store/useSportStore";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Dumbbell, ShoppingCart, Utensils, Target, Flame, Calendar, Activity } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import Link from "next/link";
import { format } from "date-fns";
import { fr } from "date-fns/locale";

export default function DashboardPage() {
  const { profileId } = useProfileStore();
  const { sessionStarted, sessionDetails, availableTime } = useSportStore();
  const [greeting, setGreeting] = useState("Bonjour");
  const [profile, setProfile] = useState<any>(null);
  const [shoppingList, setShoppingList] = useState<any>(null);
  
  // Fake adherence
  const adherence = 75; 

  useEffect(() => {
    const hour = new Date().getHours();
    if (hour < 12) setGreeting("Bonjour");
    else if (hour < 18) setGreeting("Bon après-midi");
    else setGreeting("Bonsoir");

    if (profileId) {
      fetch(`/api/profiles/${profileId}`).then(r => r.json()).then(setProfile);
      fetch(`/api/shopping-list/current?profileId=${profileId}`).then(r => {
        if(r.ok) return r.json();
        return null;
      }).then(setShoppingList);
    }
  }, [profileId]);

  if (!profileId) return null;

  return (
    <div className="space-y-6 pb-12">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">{greeting}, {profile?.name || "Sportif"} !</h1>
        <p className="text-muted-foreground capitalize">{format(new Date(), "EEEE d MMMM", { locale: fr })}</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        
        {/* Bloc Aujourd'hui (Séance) */}
        <Card className="col-span-1 md:col-span-2 bg-gradient-to-br from-primary/10 to-transparent border-primary/20">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-lg">
              <Dumbbell className="h-5 w-5 text-primary" />
              Séance du jour
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col gap-2">
              <div className="text-2xl font-bold">{sessionDetails?.title || "Full Body - Force"}</div>
              <div className="flex gap-4 text-sm text-muted-foreground mt-1">
                <span className="flex items-center gap-1"><Activity className="h-4 w-4" /> {sessionDetails?.durationMin || availableTime || 45} min</span>
                <span className="flex items-center gap-1"><Flame className="h-4 w-4 text-orange-500" /> {sessionDetails?.intensity || "Haute"}</span>
              </div>
              <Link href="/sport" className="text-sm text-primary font-medium mt-2 hover:underline">
                {sessionStarted ? "Reprendre la séance" : "Voir le programme"} &rarr;
              </Link>
            </div>
          </CardContent>
        </Card>

        {/* Bloc Repas (Kcal) */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-lg">
              <Utensils className="h-5 w-5 text-green-500" />
              Repas du jour
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col gap-1">
              <div className="text-2xl font-bold">~2100 kcal</div>
              <p className="text-sm text-muted-foreground">Objectif: 2200 kcal</p>
              <div className="mt-2 h-2 w-full bg-muted rounded-full overflow-hidden">
                <div className="h-full bg-green-500 w-[95%]"></div>
              </div>
              <Link href="/nutrition" className="text-xs text-primary font-medium mt-3 hover:underline">
                Voir les repas &rarr;
              </Link>
            </div>
          </CardContent>
        </Card>

        {/* Bloc Budget Semaine */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-lg">
              <ShoppingCart className="h-5 w-5 text-blue-500" />
              Budget Courses
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col gap-1">
              {shoppingList ? (
                <>
                  <div className="text-2xl font-bold">{shoppingList.totalEstimatedCost.toFixed(2)} €</div>
                  <p className="text-sm text-muted-foreground">sur {profile?.weeklyBudget || 100} €</p>
                  <div className="mt-2 h-2 w-full bg-muted rounded-full overflow-hidden">
                    <div className={`h-full ${shoppingList.overBudget ? 'bg-red-500' : 'bg-blue-500'}`} style={{ width: `${Math.min((shoppingList.totalEstimatedCost / (profile?.weeklyBudget || 100)) * 100, 100)}%` }}></div>
                  </div>
                </>
              ) : (
                <>
                  <div className="text-xl font-medium text-muted-foreground">Non généré</div>
                  <p className="text-sm text-muted-foreground">Générez votre liste pour voir le budget.</p>
                </>
              )}
              <Link href="/courses" className="text-xs text-primary font-medium mt-3 hover:underline">
                Gérer les courses &rarr;
              </Link>
            </div>
          </CardContent>
        </Card>

      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {/* Adhérence Hebdo */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Target className="h-5 w-5 text-purple-500" />
              Adhérence de la semaine
            </CardTitle>
            <CardDescription>Votre régularité sur les objectifs sportifs et nutritionnels.</CardDescription>
          </CardHeader>
          <CardContent className="flex items-center gap-6">
            {/* Simple CSS Ring for progression */}
            <div className="relative h-24 w-24 flex items-center justify-center rounded-full bg-muted">
              <svg className="absolute inset-0 h-full w-full transform -rotate-90">
                <circle cx="48" cy="48" r="40" stroke="currentColor" strokeWidth="8" fill="transparent" className="text-muted" />
                <circle 
                  cx="48" cy="48" r="40" stroke="currentColor" strokeWidth="8" fill="transparent" 
                  className="text-purple-500 transition-all duration-1000 ease-in-out" 
                  strokeDasharray="251.2" 
                  strokeDashoffset={251.2 - (251.2 * adherence) / 100} 
                  strokeLinecap="round" 
                />
              </svg>
              <div className="text-xl font-bold">{adherence}%</div>
            </div>
            <div className="space-y-2">
              <div className="text-sm">
                <span className="font-semibold">Sport :</span> 3/4 séances
              </div>
              <div className="text-sm">
                <span className="font-semibold">Nutrition :</span> 10/14 repas parfaits
              </div>
              <p className="text-xs text-muted-foreground italic">"Vous êtes sur la bonne voie !"</p>
            </div>
          </CardContent>
        </Card>

        {/* Historique Poids ou autre placeholder rapide */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5 text-orange-500" />
              Prochaines étapes
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-4 text-sm">
              <li className="flex items-start gap-3">
                <div className="h-2 w-2 mt-1.5 rounded-full bg-orange-500" />
                <div>
                  <p className="font-medium">Pesée hebdomadaire</p>
                  <p className="text-muted-foreground text-xs">Demain matin à jeun</p>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <div className="h-2 w-2 mt-1.5 rounded-full bg-blue-500" />
                <div>
                  <p className="font-medium">Courses (Drive)</p>
                  <p className="text-muted-foreground text-xs">Samedi après-midi</p>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <div className="h-2 w-2 mt-1.5 rounded-full bg-green-500" />
                <div>
                  <p className="font-medium">Meal Prep</p>
                  <p className="text-muted-foreground text-xs">Dimanche - 2h prévues</p>
                </div>
              </li>
            </ul>
          </CardContent>
        </Card>
      </div>

    </div>
  );
}
