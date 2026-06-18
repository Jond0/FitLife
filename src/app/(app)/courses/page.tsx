export default function CoursesPage() {
  const budget = 100;
  const currentCost = 115.50;
  const overBudget = currentCost > budget;

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold tracking-tight">Liste de Courses</h1>
      
      {overBudget && (
        <div className="rounded-lg border border-destructive/50 bg-destructive/10 p-4 text-destructive">
          <p className="font-semibold">Attention, le budget est dépassé de {(currentCost - budget).toFixed(2)} €</p>
          <p className="text-sm mt-1">Essayez de substituer certains ingrédients par des équivalents moins chers.</p>
        </div>
      )}

      <div className="rounded-xl border bg-card p-6 shadow">
        <h2 className="text-xl font-semibold mb-4">Rayon Légumes</h2>
        <ul className="space-y-2 text-sm">
          <li className="flex items-center gap-2">
            <input type="checkbox" className="h-4 w-4" />
            <span>Brocolis (2 kg) - ~5.00 €</span>
          </li>
        </ul>
      </div>
    </div>
  );
}
