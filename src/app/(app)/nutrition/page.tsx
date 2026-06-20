"use client";

import { Utensils, Info, Server, Heart, Search } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { fetchMealieRecipes } from "@/app/actions/mealie";
import { getRecipes, getFavoriteRecipeIds, toggleFavorite, getDefaultProfile } from "@/app/actions/recipes";
import { useEffect, useState, useMemo } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

import { RecipeDetail } from "@/components/nutrition/RecipeDetail";
import { RecipeForm } from "@/components/nutrition/RecipeForm";

export default function NutritionPage() {
  const [mealieRecipes, setMealieRecipes] = useState<any[]>([]);
  const [mealieError, setMealieError] = useState<string | null>(null);
  
  const [dbRecipes, setDbRecipes] = useState<any[]>([]);
  const [favoriteIds, setFavoriteIds] = useState<string[]>([]);
  const [profileId, setProfileId] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [isFormOpen, setIsFormOpen] = useState(false);

  const loadData = async () => {
    // Load Mealie
    fetchMealieRecipes().then(res => {
      if (res.success) setMealieRecipes(res.items);
      else setMealieError(res.error || "Erreur");
    });

    // Load DB Recipes
    const prof = await getDefaultProfile();
    if (prof) {
      setProfileId(prof.id);
      const recipes = await getRecipes(prof.id);
      setDbRecipes(recipes);
      const favs = await getFavoriteRecipeIds(prof.id);
      setFavoriteIds(favs);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  const handleToggleFavorite = async (recipeId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!profileId) return;
    const isFav = favoriteIds.includes(recipeId);
    
    // Optimistic UI update
    setFavoriteIds(prev => isFav ? prev.filter(id => id !== recipeId) : [...prev, recipeId]);
    
    await toggleFavorite(profileId, recipeId, isFav);
    if (!isFav) toast.success("Ajouté aux favoris !");
  };

  const filteredDbRecipes = useMemo(() => {
    return dbRecipes.filter(r => r.title.toLowerCase().includes(search.toLowerCase()) || r.tags.some((t: string) => t.toLowerCase().includes(search.toLowerCase())));
  }, [dbRecipes, search]);

  const renderRecipeItem = (recipe: any) => {
    const isFav = favoriteIds.includes(recipe.id);
    return (
      <li key={recipe.id} className="flex justify-between items-center border-b pb-4 last:border-0 last:pb-0">
        <div className="flex-1 pr-4">
          <div className="flex items-center gap-2">
            <div className="font-medium text-lg">{recipe.title}</div>
            <button onClick={(e) => handleToggleFavorite(recipe.id, e)} className="text-muted-foreground hover:text-red-500 transition-colors">
              <Heart className={`h-5 w-5 ${isFav ? 'fill-red-500 text-red-500' : ''}`} />
            </button>
          </div>
          <div className="text-xs text-muted-foreground mt-1.5 flex flex-wrap gap-2">
            <span className="bg-primary/10 text-primary px-2 py-0.5 rounded-full font-medium">{recipe.calories || '?'} kcal</span>
            <span className="bg-muted px-2 py-0.5 rounded-full">{recipe.protein || '?'}g P</span>
            <span className="bg-muted px-2 py-0.5 rounded-full">{recipe.carbs || '?'}g G</span>
            <span className="bg-muted px-2 py-0.5 rounded-full">{recipe.fat || '?'}g L</span>
          </div>
          {recipe.tags && recipe.tags.length > 0 && (
            <div className="text-xs text-muted-foreground mt-2 flex flex-wrap gap-1 text-primary/70 font-medium">
              {recipe.tags.map((t: string) => <span key={t}>#{t}</span>)}
            </div>
          )}
        </div>
        <Dialog>
          {/* @ts-ignore - Radix UI typing issue with asChild */}
          <DialogTrigger asChild>
            <Button variant="outline" size="sm">Voir</Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[550px]">
            <RecipeDetail 
              recipe={recipe} 
              isFav={isFav} 
              onToggleFavorite={(e) => handleToggleFavorite(recipe.id, e)} 
            />
          </DialogContent>
        </Dialog>
      </li>
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Nutrition</h1>
          <p className="text-muted-foreground">Découvrez des recettes saines et gérez vos repas.</p>
        </div>
        <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
          {/* @ts-ignore - Radix UI typing issue with asChild */}
          <DialogTrigger asChild>
            <Button>+ Nouvelle Recette</Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[600px]">
            <RecipeForm 
              onCancel={() => setIsFormOpen(false)} 
              onSuccess={() => { setIsFormOpen(false); loadData(); }} 
            />
          </DialogContent>
        </Dialog>
      </div>
      
      <Tabs defaultValue="toutes" className="w-full">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-4">
          <TabsList>
            <TabsTrigger value="toutes">Toutes les recettes</TabsTrigger>
            <TabsTrigger value="favoris">Mes Favoris</TabsTrigger>
          </TabsList>
          <div className="relative w-full sm:w-64">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input 
              type="search" 
              placeholder="Rechercher (ex: batch)..." 
              className="pl-8" 
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
        </div>

        <TabsContent value="toutes" className="mt-0">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Utensils className="h-5 w-5 text-primary" />
                Livre de recettes FitLife
              </CardTitle>
              <CardDescription>{dbRecipes.length} recettes équilibrées disponibles</CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="space-y-4">
                {filteredDbRecipes.map(renderRecipeItem)}
                {filteredDbRecipes.length === 0 && <p className="text-sm text-muted-foreground">Aucune recette trouvée.</p>}
              </ul>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="favoris" className="mt-0">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Heart className="h-5 w-5 text-red-500 fill-red-500" />
                Mes Recettes Favorites
              </CardTitle>
              <CardDescription>Vos plats préférés à portée de main</CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="space-y-4">
                {filteredDbRecipes.filter(r => favoriteIds.includes(r.id)).map(renderRecipeItem)}
                {filteredDbRecipes.filter(r => favoriteIds.includes(r.id)).length === 0 && (
                  <p className="text-sm text-muted-foreground">Vous n'avez pas encore de favoris.</p>
                )}
              </ul>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Mealie Recipes */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Server className="h-5 w-5 text-primary" />
            Recettes depuis Mealie
          </CardTitle>
          <CardDescription>Vos recettes importées</CardDescription>
        </CardHeader>
        <CardContent>
          {mealieError ? (
            <div className="text-sm text-destructive bg-destructive/10 p-3 rounded">
              Impossible de se connecter à Mealie. L'API est peut-être inaccessible. ({mealieError})
            </div>
          ) : mealieRecipes.length === 0 ? (
            <div className="text-sm text-muted-foreground italic">Aucune recette trouvée sur votre instance Mealie. Importez-en une via l'interface Mealie.</div>
          ) : (
            <ul className="space-y-4 text-sm">
              {mealieRecipes.map((recipe: any) => (
                <li key={recipe.id} className="flex justify-between items-center border-b pb-2">
                  <div>
                    <div className="font-medium">{recipe.name}</div>
                    <div className="text-xs text-muted-foreground">{recipe.recipeYield} portion(s)</div>
                  </div>
                  <Dialog>
                    {/* @ts-ignore - Radix UI typing issue with asChild */}
                    <DialogTrigger asChild>
                      <Button variant="outline" size="sm">Voir</Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>{recipe.name}</DialogTitle>
                        <DialogDescription>{recipe.description}</DialogDescription>
                      </DialogHeader>
                      <div className="p-4 text-sm text-muted-foreground">
                        {recipe.totalTime && <p>Temps total : {recipe.totalTime}</p>}
                      </div>
                    </DialogContent>
                  </Dialog>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
