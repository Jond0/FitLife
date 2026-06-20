"use client"

import { useEffect, useState } from "react"
import { ShoppingList, ShoppingListItem } from "@prisma/client"
import { useProfileStore } from "@/store/useProfileStore"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { ShoppingCart, CheckCircle, AlertTriangle, Loader2 } from "lucide-react"

type ListWithItems = ShoppingList & { items: ShoppingListItem[] }

const CATEGORY_ORDER = [
  "Fruits & Légumes",
  "Viandes & Charcuterie",
  "Crèmerie & Œufs",
  "Épicerie sèche",
  "Boulangerie & Féculents",
  "Surgelés",
  "Hygiène & Divers"
]

const CATEGORY_ICONS: Record<string, string> = {
  "Fruits & Légumes": "🥦",
  "Viandes & Charcuterie": "🥩",
  "Crèmerie & Œufs": "🧀",
  "Épicerie sèche": "🥫",
  "Boulangerie & Féculents": "🍞",
  "Surgelés": "❄️",
  "Hygiène & Divers": "🧴"
}

export default function CoursesPage() {
  const { profileId } = useProfileStore()
  const [list, setList] = useState<ListWithItems | null>(null)
  const [loading, setLoading] = useState(true)
  const [generating, setGenerating] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (profileId) {
      fetchList()
    }
  }, [profileId])

  const fetchList = async () => {
    try {
      setLoading(true)
      const res = await fetch(`/api/shopping-list/current?profileId=${profileId}`)
      if (res.ok) {
        const data = await res.json()
        setList(data)
      } else {
        setList(null)
      }
    } catch (err) {
      console.error(err)
      setError("Erreur lors de la récupération de la liste.")
    } finally {
      setLoading(false)
    }
  }

  const generateList = async () => {
    if (!profileId) return
    try {
      setGenerating(true)
      setError(null)
      // On génère pour le début de semaine courant (Lundi)
      const date = new Date()
      const day = date.getDay()
      const diff = date.getDate() - day + (day === 0 ? -6 : 1)
      const weekStart = new Date(date.setDate(diff))
      weekStart.setHours(0, 0, 0, 0)

      const res = await fetch('/api/shopping-list/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ profileId, weekStart: weekStart.toISOString() })
      })

      if (res.ok) {
        const data = await res.json()
        setList(data)
      } else {
        const err = await res.json()
        setError(err.error || "Impossible de générer la liste (Vérifiez qu'un plan de repas existe pour cette semaine).")
      }
    } catch (err) {
      console.error(err)
      setError("Erreur serveur lors de la génération.")
    } finally {
      setGenerating(false)
    }
  }

  const toggleItem = async (itemId: string, checked: boolean) => {
    if (!list) return
    
    // Mise à jour optimiste
    setList({
      ...list,
      items: list.items.map(item => item.id === itemId ? { ...item, checked } : item)
    })

    try {
      await fetch(`/api/shopping-list/items/${itemId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ checked })
      })
    } catch (err) {
      console.error("Échec de la mise à jour :", err)
      // Rollback
      setList({
        ...list,
        items: list.items.map(item => item.id === itemId ? { ...item, checked: !checked } : item)
      })
    }
  }

  if (!profileId) return <div className="p-6">Veuillez configurer un profil.</div>

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    )
  }

  if (!list) {
    return (
      <div className="flex flex-col items-center justify-center h-full space-y-6 text-center px-4 py-12">
        <div className="bg-primary/10 p-6 rounded-full">
          <ShoppingCart className="h-12 w-12 text-primary" />
        </div>
        <h1 className="text-2xl font-bold">Votre liste de courses est vide</h1>
        <p className="text-muted-foreground max-w-md">
          Générez votre liste automatiquement à partir du plan de repas de la semaine.
        </p>
        
        {error && <p className="text-destructive font-medium">{error}</p>}

        <Button onClick={generateList} disabled={generating} size="lg">
          {generating && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Générer ma liste
        </Button>
      </div>
    )
  }

  // Grouper les items
  const groupedItems = list.items.reduce((acc, item) => {
    const cat = item.category || "Autre"
    if (!acc[cat]) acc[cat] = []
    acc[cat].push(item)
    return acc
  }, {} as Record<string, ShoppingListItem[]>)

  // Trier les catégories selon CATEGORY_ORDER
  const sortedCategories = Object.keys(groupedItems).sort((a, b) => {
    let indexA = CATEGORY_ORDER.indexOf(a)
    let indexB = CATEGORY_ORDER.indexOf(b)
    if (indexA === -1) indexA = 999
    if (indexB === -1) indexB = 999
    return indexA - indexB
  })

  const totalChecked = list.items.filter(i => i.checked).length
  const progress = Math.round((totalChecked / list.items.length) * 100) || 0

  // Logique du budget (basé sur un budget cible récupéré ou calculé)
  const estimatedCost = list.totalEstimatedCost;
  // Par défaut on considère que list.budgetDelta indique le dépassement. 
  // Donc le budget initial est estimatedCost - budgetDelta
  const initialBudget = estimatedCost - list.budgetDelta; 
  const budgetRatio = initialBudget > 0 ? estimatedCost / initialBudget : 0;
  
  let budgetColor = "bg-green-500";
  let budgetText = "text-green-500";
  if (budgetRatio > 0.8 && budgetRatio <= 1) {
    budgetColor = "bg-orange-500";
    budgetText = "text-orange-500";
  } else if (budgetRatio > 1) {
    budgetColor = "bg-red-500";
    budgetText = "text-red-500";
  }

  const handleCopyList = () => {
    const textToCopy = list.items.map(item => `- [${item.checked ? 'x' : ' '}] ${item.ingredientName} (${item.quantity} ${item.unit})`).join('\n');
    navigator.clipboard.writeText(`Ma liste de courses :\n\n${textToCopy}`);
    toast.success("Liste copiée dans le presse-papiers !");
  };

  const handleExportBring = () => {
    const itemsList = list.items.map(item => `${item.quantity} ${item.unit} ${item.ingredientName}`).join('\n');
    navigator.clipboard.writeText(itemsList);
    toast.success("Format Bring! copié ! Collez-le directement dans l'application Bring!.");
  };

  const handleCheckAll = async () => {
    setLoading(true);
    try {
      // Simuler une mise à jour globale
      setList({
        ...list,
        items: list.items.map(item => ({ ...item, checked: true }))
      });
      // Idéalement un seul appel API, mais ici on va boucler (en vrai, il faudrait un endpoint PATCH /api/shopping-list/current/check-all)
      toast.success("Tous les articles ont été cochés.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 max-w-2xl mx-auto pb-24">
      {/* Sticky Header Mobile-First */}
      <div className="sticky top-0 z-40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 pb-4 pt-4 border-b">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold tracking-tight">Courses</h1>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={handleCheckAll}>
              <CheckCircle className="h-4 w-4 md:mr-2" />
              <span className="hidden md:inline">Tout cocher</span>
            </Button>
            <Button variant="default" size="sm" onClick={generateList} disabled={generating}>
              {generating ? <Loader2 className="h-4 w-4 animate-spin" /> : "Regénérer"}
            </Button>
          </div>
        </div>
      </div>

      <Card className="p-4 bg-muted/30">
        <div className="flex justify-between items-end mb-2">
          <div>
            <p className="text-sm font-medium text-muted-foreground">Progression</p>
            <p className="text-2xl font-bold">{totalChecked} / {list.items.length}</p>
          </div>
          <div className="text-right">
            <p className="text-sm font-medium text-muted-foreground">Budget ({initialBudget}€)</p>
            <p className={`text-xl font-bold ${budgetText}`}>{estimatedCost.toFixed(2)} €</p>
          </div>
        </div>
        
        <div className="w-full bg-secondary rounded-full h-3 mt-4 overflow-hidden">
          <div className={`${budgetColor} h-full transition-all duration-500`} style={{ width: `${Math.min(budgetRatio * 100, 100)}%` }}></div>
        </div>

        {list.overBudget && (
          <div className="mt-4 space-y-2">
            <div className="flex items-center gap-2 text-destructive text-sm font-medium bg-destructive/10 p-2 rounded-md">
              <AlertTriangle className="h-4 w-4 flex-shrink-0" />
              Budget dépassé de {list.budgetDelta.toFixed(2)} €
            </div>
            <p className="text-xs text-muted-foreground italic pl-2">Suggestion: Remplacez certaines viandes rouges par des légumineuses ou du poulet, ou privilégiez des légumes de saison moins chers.</p>
          </div>
        )}

        <div className="flex justify-end gap-2 mt-4 pt-4 border-t">
          <Button variant="secondary" size="sm" onClick={handleCopyList}>Copier</Button>
          <Button variant="secondary" size="sm" onClick={handleExportBring}>Export Bring!</Button>
        </div>
      </Card>

      {error && <p className="text-destructive font-medium text-sm">{error}</p>}

      <div className="space-y-6">
        {sortedCategories.map(category => {
          const items = groupedItems[category]
          const icon = CATEGORY_ICONS[category] || "🛒"
          
          return (
            <div key={category} className="space-y-3">
              <h2 className="text-lg font-semibold flex items-center gap-2 border-b pb-1">
                <span>{icon}</span> {category}
              </h2>
              <div className="grid gap-2">
                {items.map(item => (
                  <label 
                    key={item.id} 
                    className={`flex items-start justify-between p-3 rounded-lg border transition-colors cursor-pointer ${
                      item.checked ? "bg-muted/50 border-muted opacity-60" : "bg-card hover:bg-accent/50 shadow-sm"
                    }`}
                  >
                    <div className="flex items-start gap-3 w-full">
                      <div className="pt-0.5">
                        <input
                          type="checkbox"
                          className="w-6 h-6 rounded border-primary/50 text-primary focus:ring-primary accent-primary"
                          checked={item.checked}
                          onChange={(e) => toggleItem(item.id, e.target.checked)}
                        />
                      </div>
                      <div className="grid gap-0.5 flex-1">
                        <span className={`font-medium text-base ${item.checked ? "line-through text-muted-foreground" : ""}`}>
                          {item.ingredientName}
                        </span>
                        <span className="text-sm text-muted-foreground">
                          {item.quantity} {item.unit}
                        </span>
                        {item.recipeNames && item.recipeNames.length > 0 && (
                          <span className="text-xs text-muted-foreground/70 italic mt-0.5 line-clamp-2">
                            Recettes : {item.recipeNames.join(', ')}
                          </span>
                        )}
                      </div>
                    </div>
                    <span className="text-sm font-medium whitespace-nowrap ml-4 pt-1">
                      {item.estimatedCost.toFixed(2)} €
                    </span>
                  </label>
                ))}
              </div>
            </div>
          )
        })}
      </div>

      {progress === 100 && list.items.length > 0 && (
        <div className="flex flex-col items-center justify-center p-8 bg-green-500/10 text-green-600 rounded-xl mt-8 shadow-sm">
          <CheckCircle className="h-12 w-12 mb-2" />
          <p className="font-bold text-lg">Courses terminées !</p>
          <p className="text-sm opacity-80">Bravo, vous avez tout pris.</p>
        </div>
      )}
    </div>
  )
}
