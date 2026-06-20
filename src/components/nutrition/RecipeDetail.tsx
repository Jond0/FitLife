"use client";

import { useState } from "react";
import { Heart, CheckCircle2, Circle } from "lucide-react";
import { DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";

interface RecipeDetailProps {
  recipe: any;
  isFav: boolean;
  onToggleFavorite: (e: React.MouseEvent) => void;
}

export function RecipeDetail({ recipe, isFav, onToggleFavorite }: RecipeDetailProps) {
  // Parse instructions into steps if possible
  const rawSteps = recipe.instructions ? recipe.instructions.split('\n').filter((s: string) => s.trim().length > 0) : [];
  const [completedSteps, setCompletedSteps] = useState<number[]>([]);

  const toggleStep = (index: number) => {
    setCompletedSteps(prev => 
      prev.includes(index) ? prev.filter(i => i !== index) : [...prev, index]
    );
  };

  return (
    <>
      <DialogHeader>
        <DialogTitle className="flex justify-between items-center pr-6 text-xl">
          <span>{recipe.title}</span>
          <button onClick={onToggleFavorite}>
            <Heart className={`h-6 w-6 transition-colors ${isFav ? 'fill-red-500 text-red-500 hover:fill-red-600' : 'text-muted-foreground hover:text-red-500'}`} />
          </button>
        </DialogTitle>
        <DialogDescription>
          Temps total : {(recipe.prepTimeMin || 0) + (recipe.cookTimeMin || 0)} min • {recipe.servings} portions 
          {recipe.estimatedCost ? ` • ${recipe.estimatedCost}€ / portion` : ''}
        </DialogDescription>
      </DialogHeader>
      
      <div className="space-y-6 mt-2 max-h-[70vh] overflow-y-auto pr-2">
        {/* Macros */}
        <div className="flex gap-2 text-sm text-center">
          <div className="flex-1 bg-primary/10 text-primary p-3 rounded-lg flex flex-col justify-center">
            <span className="font-bold text-lg">{recipe.calories || '-'}</span>
            <span className="text-xs opacity-80">kcal</span>
          </div>
          <div className="flex-1 bg-muted p-3 rounded-lg flex flex-col justify-center">
            <span className="font-bold">{recipe.protein || '-'}g</span>
            <span className="text-xs text-muted-foreground">Protéines</span>
          </div>
          <div className="flex-1 bg-muted p-3 rounded-lg flex flex-col justify-center">
            <span className="font-bold">{recipe.carbs || '-'}g</span>
            <span className="text-xs text-muted-foreground">Glucides</span>
          </div>
          <div className="flex-1 bg-muted p-3 rounded-lg flex flex-col justify-center">
            <span className="font-bold">{recipe.fat || '-'}g</span>
            <span className="text-xs text-muted-foreground">Lipides</span>
          </div>
        </div>

        {/* Ingrédients (si dispo) */}
        {recipe.ingredients && recipe.ingredients.length > 0 && (
          <div>
            <h4 className="font-semibold text-lg mb-3">Ingrédients</h4>
            <ul className="space-y-2">
              {recipe.ingredients.map((ing: any, idx: number) => (
                <li key={idx} className="flex justify-between text-sm bg-muted/30 p-2 rounded">
                  <span>{ing.ingredient?.name || "Ingrédient"}</span>
                  <span className="text-muted-foreground">{ing.quantity} {ing.ingredient?.unit}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Instructions interactives */}
        {rawSteps.length > 0 && (
          <div>
            <h4 className="font-semibold text-lg mb-3">Préparation</h4>
            <div className="space-y-3">
              {rawSteps.map((step: string, index: number) => {
                const isDone = completedSteps.includes(index);
                // Enlever les numéros existants (ex: "1. ", "Etape 1:") si on veut un look propre
                const cleanStep = step.replace(/^(?:Étape\s*\d+\s*:|\d+[\.\)]\s*)/i, '').trim();
                
                return (
                  <div 
                    key={index} 
                    className={`flex items-start gap-3 p-3 rounded-lg border transition-all cursor-pointer ${
                      isDone ? 'bg-muted/50 border-muted opacity-60' : 'bg-card hover:bg-accent/50'
                    }`}
                    onClick={() => toggleStep(index)}
                  >
                    <div className="mt-0.5 text-primary">
                      {isDone ? <CheckCircle2 className="h-5 w-5" /> : <Circle className="h-5 w-5 text-muted-foreground" />}
                    </div>
                    <div>
                      <span className="font-medium text-sm block mb-1 text-primary/80">Étape {index + 1}</span>
                      <p className={`text-sm ${isDone ? 'line-through text-muted-foreground' : ''}`}>
                        {cleanStep}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </>
  );
}
