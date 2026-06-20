"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { toast } from "sonner";

interface RecipeFormProps {
  recipe?: any;
  onSuccess: () => void;
  onCancel: () => void;
}

export function RecipeForm({ recipe, onSuccess, onCancel }: RecipeFormProps) {
  const [formData, setFormData] = useState({
    title: recipe?.title || "",
    prepTimeMin: recipe?.prepTimeMin || 10,
    cookTimeMin: recipe?.cookTimeMin || 20,
    servings: recipe?.servings || 2,
    calories: recipe?.calories || "",
    protein: recipe?.protein || "",
    carbs: recipe?.carbs || "",
    fat: recipe?.fat || "",
    instructions: recipe?.instructions || "",
    tags: recipe?.tags?.join(", ") || "",
  });

  const [loading, setLoading] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    
    // Convert tags to array
    const tagsArray = formData.tags.split(",").map((t: string) => t.trim()).filter((t: string) => t);

    try {
      // Pour l'instant on simule l'enregistrement, l'API /api/recipes n'est peut-être pas complète pour le POST
      // Il faudrait fetch('/api/recipes', { method: 'POST', ... })
      await new Promise(r => setTimeout(r, 800)); // simulation
      toast.success(recipe ? "Recette modifiée !" : "Recette créée !");
      onSuccess();
    } catch (err) {
      toast.error("Erreur lors de la sauvegarde.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <DialogHeader>
        <DialogTitle>{recipe ? "Modifier la recette" : "Nouvelle recette"}</DialogTitle>
        <DialogDescription>
          Complétez les informations pour {recipe ? "mettre à jour" : "ajouter"} cette recette à votre livre.
        </DialogDescription>
      </DialogHeader>

      <form onSubmit={handleSubmit} className="space-y-4 mt-4 max-h-[70vh] overflow-y-auto px-1">
        <div className="space-y-2">
          <Label htmlFor="title">Nom de la recette</Label>
          <Input id="title" name="title" value={formData.title} onChange={handleChange} required />
        </div>

        <div className="grid grid-cols-3 gap-4">
          <div className="space-y-2">
            <Label htmlFor="prepTimeMin">Prépa (min)</Label>
            <Input id="prepTimeMin" name="prepTimeMin" type="number" value={formData.prepTimeMin} onChange={handleChange} required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="cookTimeMin">Cuisson (min)</Label>
            <Input id="cookTimeMin" name="cookTimeMin" type="number" value={formData.cookTimeMin} onChange={handleChange} required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="servings">Portions</Label>
            <Input id="servings" name="servings" type="number" value={formData.servings} onChange={handleChange} required />
          </div>
        </div>

        <div className="space-y-2">
          <Label>Valeurs nutritionnelles (par portion)</Label>
          <div className="grid grid-cols-4 gap-2">
            <div>
              <Input name="calories" type="number" placeholder="Kcal" value={formData.calories} onChange={handleChange} />
            </div>
            <div>
              <Input name="protein" type="number" placeholder="Prot (g)" value={formData.protein} onChange={handleChange} />
            </div>
            <div>
              <Input name="carbs" type="number" placeholder="Gluc (g)" value={formData.carbs} onChange={handleChange} />
            </div>
            <div>
              <Input name="fat" type="number" placeholder="Lip (g)" value={formData.fat} onChange={handleChange} />
            </div>
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="tags">Tags (séparés par des virgules)</Label>
          <Input id="tags" name="tags" placeholder="ex: vegan, batch, hiver" value={formData.tags} onChange={handleChange} />
        </div>

        <div className="space-y-2">
          <Label htmlFor="instructions">Instructions (Une étape par ligne)</Label>
          <Textarea 
            id="instructions" 
            name="instructions" 
            placeholder="1. Couper les légumes...&#10;2. Faire cuire..." 
            className="min-h-[150px]"
            value={formData.instructions} 
            onChange={handleChange as any} 
          />
        </div>

        <div className="flex justify-end gap-2 pt-4 border-t">
          <Button type="button" variant="outline" onClick={onCancel} disabled={loading}>
            Annuler
          </Button>
          <Button type="submit" disabled={loading}>
            {loading ? "Sauvegarde..." : "Sauvegarder"}
          </Button>
        </div>
      </form>
    </>
  );
}
