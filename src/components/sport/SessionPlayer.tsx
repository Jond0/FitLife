"use client";

import { useState, useEffect } from "react";
import { X, Play, Pause, ChevronRight, CheckCircle2, Timer, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";

interface Exercise {
  id: string;
  name: string;
  videoUrl?: string;
  reps?: string;
  instructions?: string;
}

interface SessionPlayerProps {
  exercises: Exercise[];
  onClose: () => void;
  onComplete: () => void;
}

const getYoutubeId = (url: string) => {
  if (!url) return null;
  const match = url.match(/(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|watch\?.+&v=))([^&?]+)/);
  return match ? match[1] : null;
};

export function SessionPlayer({ exercises, onClose, onComplete }: SessionPlayerProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [mode, setMode] = useState<"prepare" | "work" | "rest">("prepare");
  const [timeLeft, setTimeLeft] = useState(10); // 10s prep

  const currentExercise = exercises[currentIndex];
  const isLast = currentIndex === exercises.length - 1;

  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (timeLeft > 0) {
      timer = setTimeout(() => setTimeLeft(t => t - 1), 1000);
    } else {
      // Transition d'état
      if (mode === "prepare") {
        setMode("work");
      } else if (mode === "rest") {
        nextExercise();
      }
    }
    return () => clearTimeout(timer);
  }, [timeLeft, mode]);

  const startRest = () => {
    if (isLast) {
      onComplete();
      onClose();
    } else {
      setMode("rest");
      setTimeLeft(30); // 30s de repos par défaut (on pourrait le lire depuis l'exo)
    }
  };

  const nextExercise = () => {
    if (!isLast) {
      setCurrentIndex(c => c + 1);
      setMode("prepare");
      setTimeLeft(10);
    }
  };

  const skipTimer = () => {
    setTimeLeft(0);
  };

  const videoId = getYoutubeId(currentExercise?.videoUrl || "");

  return (
    <div className="fixed inset-0 z-50 bg-black text-white flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-gray-800">
        <div className="flex items-center gap-4">
          <span className="text-gray-400 text-sm">
            Exo {currentIndex + 1} / {exercises.length}
          </span>
          <Progress value={((currentIndex + 1) / exercises.length) * 100} className="w-32 h-2" />
        </div>
        <Button variant="ghost" size="icon" onClick={onClose} className="text-gray-400 hover:text-white hover:bg-gray-800">
          <X className="w-6 h-6" />
        </Button>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col items-center justify-center p-6 text-center">
        
        {mode === "prepare" && (
          <div className="space-y-6 animate-in fade-in zoom-in duration-300">
            <h2 className="text-4xl font-bold text-gray-300">Préparez-vous</h2>
            <p className="text-2xl text-primary">{currentExercise.name}</p>
            <div className="text-8xl font-black text-white my-8">{timeLeft}</div>
            <Button size="lg" onClick={skipTimer} className="bg-white/10 hover:bg-white/20 text-white">
              Passer
            </Button>
          </div>
        )}

        {mode === "rest" && (
          <div className="space-y-6 animate-in fade-in zoom-in duration-300">
            <h2 className="text-4xl font-bold text-gray-300">Repos</h2>
            <p className="text-xl text-gray-400">À suivre : {exercises[currentIndex + 1]?.name}</p>
            <div className="text-8xl font-black text-white my-8">{timeLeft}</div>
            <Button size="lg" onClick={skipTimer} className="bg-white/10 hover:bg-white/20 text-white">
              Passer le repos
            </Button>
          </div>
        )}

        {mode === "work" && (
          <div className="w-full max-w-4xl flex flex-col h-full py-4 animate-in fade-in duration-500">
            <h2 className="text-3xl font-bold mb-2">{currentExercise.name}</h2>
            <p className="text-xl text-primary mb-6">{currentExercise.reps || "Exécuter les séries"}</p>
            
            <div className="flex-1 bg-gray-900 rounded-xl overflow-hidden relative border border-gray-800">
              {videoId ? (
                <iframe
                  className="absolute inset-0 w-full h-full"
                  src={`https://www.youtube.com/embed/${videoId}?autoplay=1&mute=1&loop=1&playlist=${videoId}`}
                  title={currentExercise.name}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                ></iframe>
              ) : (
                <div className="absolute inset-0 flex flex-col items-center justify-center text-gray-500">
                  <AlertCircle className="w-16 h-16 mb-4 opacity-50" />
                  <p>Aucune vidéo disponible pour cet exercice.</p>
                </div>
              )}
            </div>
            
            {currentExercise.instructions && (
              <p className="mt-6 text-gray-400 max-w-2xl mx-auto text-sm leading-relaxed">
                {currentExercise.instructions}
              </p>
            )}

            <div className="mt-8">
              <Button size="lg" onClick={startRest} className="w-full md:w-auto text-lg px-12 py-6 bg-primary hover:bg-primary/90 text-primary-foreground">
                <CheckCircle2 className="w-6 h-6 mr-2" />
                {isLast ? "Terminer la séance" : "Série terminée"}
              </Button>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
