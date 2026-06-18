export default function DashboardPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border bg-card text-card-foreground shadow">
          <div className="p-6 flex flex-row items-center justify-between space-y-0 pb-2">
            <h3 className="tracking-tight text-sm font-medium">Séance prévue</h3>
          </div>
          <div className="p-6 pt-0">
            <div className="text-2xl font-bold">Haut du corps</div>
            <p className="text-xs text-muted-foreground">45 min • Intensité moyenne</p>
          </div>
        </div>
        <div className="rounded-xl border bg-card text-card-foreground shadow">
          <div className="p-6 flex flex-row items-center justify-between space-y-0 pb-2">
            <h3 className="tracking-tight text-sm font-medium">Budget Courses</h3>
          </div>
          <div className="p-6 pt-0">
            <div className="text-2xl font-bold">85,50 €</div>
            <p className="text-xs text-muted-foreground">sur 100,00 € max</p>
          </div>
        </div>
        <div className="rounded-xl border bg-card text-card-foreground shadow">
          <div className="p-6 flex flex-row items-center justify-between space-y-0 pb-2">
            <h3 className="tracking-tight text-sm font-medium">Repas du soir</h3>
          </div>
          <div className="p-6 pt-0">
            <div className="text-2xl font-bold">Poulet Brocolis</div>
            <p className="text-xs text-muted-foreground">Batch cooking (Jour 2)</p>
          </div>
        </div>
        <div className="rounded-xl border bg-card text-card-foreground shadow">
          <div className="p-6 flex flex-row items-center justify-between space-y-0 pb-2">
            <h3 className="tracking-tight text-sm font-medium">État général</h3>
          </div>
          <div className="p-6 pt-0">
            <div className="text-2xl font-bold text-green-500">En forme</div>
            <p className="text-xs text-muted-foreground">Dernière maj: ce matin</p>
          </div>
        </div>
      </div>
    </div>
  );
}
