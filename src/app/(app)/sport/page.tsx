"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { Dumbbell, Flame, CheckCircle, Activity, Timer, Play, Check, VideoOff } from "lucide-react";
import { toast } from "sonner";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { useSportStore } from "@/store/useSportStore";
import { getExercises } from "@/app/actions/sport";
import { Badge } from "@/components/ui/badge";

const getYoutubeId = (url: string) => {
  if (!url) return null;
  const match = url.match(/(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|watch\?.+&v=))([^&?]+)/);
  return match ? match[1] : null;
};

export default function SportPage() {
  const { 
    energyLevel, setEnergyLevel, 
    pain, setPain, 
    sessionAdapted, setSessionAdapted, 
    sessionStarted, setSessionStarted 
  } = useSportStore();
  
  const [mounted, setMounted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [completedExercises, setCompletedExercises] = useState<number[]>([]);
  const [dbExercises, setDbExercises] = useState<any[]>([]);

  useEffect(() => {
    setMounted(true);
    // On fetch tout et on mélangera côté client
    getExercises().then(setDbExercises);
  }, []);

  if (!mounted) return null;

  const handleAdaptSession = async () => {
    setIsLoading(true);
    try {
      const res = await fetch("/api/daily-condition", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ energyLevel, painArea: pain })
      });
      const data = await res.json();
      
      if (data.success) {
        toast.success(data.message);
        setSessionAdapted(true);
      } else {
        toast.error("Erreur lors de l'adaptation de la séance.");
      }
    } catch (error) {
      toast.error("Erreur réseau.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleStartSession = () => {
    setSessionStarted(true);
    toast("C'est parti ! Bonne séance 💪");
  };

  const handleEndSession = () => {
    setSessionStarted(false);
    setCompletedExercises([]);
    toast.success("Félicitations ! Séance terminée. 🎉");
  };

  const toggleExercise = (index: number) => {
    setCompletedExercises(prev => 
      prev.includes(index) ? prev.filter(i => i !== index) : [...prev, index]
    );
  };

  const getRandomExercises = (exercises: any[], category: string, min: number, max: number) => {
    const filtered = exercises.filter(e => e.category === category);
    const count = Math.floor(Math.random() * (max - min + 1)) + min;
    return filtered.sort(() => 0.5 - Math.random()).slice(0, count);
  };

  // Logique d'affichage
  let displayExercises: any[] = [];
  if (dbExercises.length > 0) {
    if (sessionAdapted) {
      // Séance adaptée: 4 à 6 exos de mobilité/gainage
      const mob = getRandomExercises(dbExercises, "Mobilité", 3, 4);
      const core = getRandomExercises(dbExercises, "Gainage", 1, 2);
      displayExercises = [...mob, ...core];
    } else {
      // Séance normale: 6 à 8 exos de musculation
      const upper = getRandomExercises(dbExercises, "Renforcement Haut", 3, 4);
      const lower = getRandomExercises(dbExercises, "Renforcement Bas", 2, 3);
      const core = getRandomExercises(dbExercises, "Gainage", 1, 1);
      displayExercises = [...upper, ...lower, ...core];
      if (displayExercises.length === 0) {
         // Fallback si la db n'est pas encore parfaite
         displayExercises = dbExercises.slice(0, 6);
      }
    }
  }

  // Fallback si la base de données est vide
  if (displayExercises.length === 0) {
    displayExercises = sessionAdapted ? [
      { name: "Étirements dos", reps: "3x 45s", images: ["/exercises/stretching.png"] },
      { name: "Mobilité épaules", reps: "3x 12", images: ["/exercises/stretching.png"] },
      { name: "Gainage statique", reps: "3x 30s", images: [] }
    ] : [
      { name: "Pompes", reps: "4x 12", videoUrl: "https://www.youtube.com/watch?v=IODxDxX7oi4" },
      { name: "Squats", reps: "4x 15", videoUrl: "https://www.youtube.com/watch?v=dCHLUtf--pg" }
    ];
  }

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold tracking-tight">Sport</h1>
      <p className="text-muted-foreground">Planning adaptatif et séances de la semaine.</p>
      
      <div className="grid gap-6 md:grid-cols-2">
        {/* Séance du jour */}
        <Card>
          <CardHeader>
            <div className="flex justify-between items-start">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <Dumbbell className="h-5 w-5 text-primary" />
                  {sessionStarted ? "Séance en cours" : "Séance du jour"}
                </CardTitle>
                <CardDescription className="mt-1">
                  {sessionAdapted ? "Séance de récupération active" : "Full Body - Force & Hypertrophie"}
                </CardDescription>
              </div>
              {sessionAdapted && (
                <Badge variant="secondary" className="bg-yellow-500/10 text-yellow-600 border-yellow-500/20">
                  Séance adaptée
                </Badge>
              )}
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex gap-4 text-sm text-muted-foreground">
              <div className="flex items-center gap-1">
                <Timer className="h-4 w-4" />
                {sessionAdapted ? "20-30 min" : "45-60 min"}
              </div>
              <div className="flex items-center gap-1">
                <Flame className="h-4 w-4" />
                {sessionAdapted ? "Faible intensité" : "Haute intensité"}
              </div>
            </div>
            
            <div className="space-y-3">
              <h4 className="font-medium text-sm">Exercices ({displayExercises.length}) :</h4>
              <ul className="text-sm space-y-4">
                {displayExercises.map((exo, index) => {
                  const isDone = completedExercises.includes(index);
                  const videoId = getYoutubeId(exo.videoUrl);

                  return (
                    <li 
                      key={exo.id || index} 
                      className={`flex flex-col gap-3 p-3 rounded-md border ${isDone ? 'bg-muted/50 border-muted' : 'border-border'}`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <CheckCircle className={`h-4 w-4 flex-shrink-0 ${isDone ? 'text-green-500' : 'text-muted-foreground'}`} />
                          <span className={isDone ? 'line-through text-muted-foreground font-medium' : 'font-medium'}>{exo.name}</span>
                        </div>
                        <div className="flex items-center">
                          <span className="text-muted-foreground text-xs whitespace-nowrap">{exo.reps || "4 séries"}</span>
                          {sessionStarted && (
                            <Button 
                              variant="ghost" 
                              size="sm" 
                              className="h-8 w-8 p-0 ml-3 rounded-full flex-shrink-0"
                              onClick={() => toggleExercise(index)}
                            >
                              <Check className={`h-5 w-5 ${isDone ? 'text-green-500' : 'text-muted-foreground'}`} />
                            </Button>
                          )}
                        </div>
                      </div>
                      
                      {/* Affichage des images (Option A) */}
                      {sessionStarted && !isDone && exo.images && exo.images.length > 0 ? (
                        <div className="flex gap-2 mt-2 w-full overflow-hidden">
                          {exo.images.map((imgUrl: string, idx: number) => (
                            <div key={idx} className="relative flex-1 aspect-square rounded-md overflow-hidden bg-white border">
                              <Image 
                                src={imgUrl} 
                                alt={`${exo.name} étape ${idx + 1}`} 
                                fill 
                                className="object-contain p-2"
                                unoptimized={imgUrl.startsWith('http')}
                              />
                            </div>
                          ))}
                        </div>
                      ) : sessionStarted && !isDone && (
                        <div className="w-full h-24 mt-2 rounded-md border border-dashed flex flex-col items-center justify-center bg-muted/30">
                          <span className="text-muted-foreground text-xs">Aucune image disponible</span>
                        </div>
                      )}

                      {sessionStarted && !isDone && exo.instructions && (
                        <p className="text-xs text-muted-foreground mt-3 bg-muted/50 p-2 rounded-md leading-relaxed">
                          {exo.instructions}
                        </p>
                      )}
                    </li>
                  )
                })}
              </ul>
            </div>
          </CardContent>
          <CardFooter>
            {!sessionStarted ? (
              <Button className="w-full" onClick={handleStartSession}>
                <Play className="h-4 w-4 mr-2" /> Démarrer la séance
              </Button>
            ) : (
              <Button className="w-full bg-green-600 hover:bg-green-700 text-white" onClick={handleEndSession}>
                Terminer la séance
              </Button>
            )}
          </CardFooter>
        </Card>

        {/* État du jour */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Activity className="h-5 w-5 text-primary" />
              État du jour
            </CardTitle>
            <CardDescription>Ajustez votre état pour adapter le programme</CardDescription>
          </CardHeader>
          <CardContent>
            <form className="space-y-6">
              <div className="space-y-3">
                <Label>Niveau d'énergie (1-5)</Label>
                <div className="relative w-full flex flex-col gap-2">
                  <input
                    type="range"
                    min="1"
                    max="5"
                    step="1"
                    value={energyLevel}
                    onChange={(e) => setEnergyLevel(Number(e.target.value))}
                    disabled={sessionStarted}
                    className="w-full h-2 bg-muted rounded-lg appearance-none cursor-pointer accent-primary"
                  />
                  <div className="text-xs text-muted-foreground text-right">
                    Niveau {energyLevel}
                  </div>
                </div>
              </div>
              
              <div className="space-y-3">
                <Label>Douleur ou gêne ?</Label>
                <Select value={pain} onValueChange={(val) => setPain(val || "aucune")} disabled={sessionStarted}>
                  <SelectTrigger>
                    <SelectValue placeholder="Sélectionnez une zone" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="aucune">Aucune</SelectItem>
                    <SelectItem value="genou">Genou</SelectItem>
                    <SelectItem value="dos">Dos</SelectItem>
                    <SelectItem value="epaule">Épaule</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <Button 
                type="button" 
                onClick={handleAdaptSession} 
                variant="secondary" 
                className="w-full" 
                disabled={isLoading}
              >
                {isLoading ? "Adaptation en cours..." : "Adapter ma séance"}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

