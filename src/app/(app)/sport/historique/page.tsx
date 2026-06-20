"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import { CalendarDays, Flame, Timer, TrendingUp, Filter } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';

export default function HistoriqueSportPage() {
  const [sessions, setSessions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterType, setFilterType] = useState("all");

  useEffect(() => {
    async function fetchSessions() {
      try {
        const res = await fetch("/api/workout-sessions?profileId=dummy-id");
        if (res.ok) {
          const data = await res.json();
          setSessions(data);
        }
      } catch (e) {
        console.error("Failed to fetch sessions");
      } finally {
        setLoading(false);
      }
    }
    fetchSessions();
  }, []);

  const filteredSessions = filterType === "all" ? sessions : sessions.filter(s => s.type.includes(filterType));

  // Prepare chart data (group by date)
  const chartData = filteredSessions.reduce((acc, session) => {
    const date = format(new Date(session.date), "dd/MM");
    const existing = acc.find((d: any) => d.date === date);
    if (existing) {
      existing.duration += session.durationMin;
    } else {
      acc.push({ date, duration: session.durationMin });
    }
    return acc;
  }, []).reverse().slice(0, 7); // 7 last days

  if (loading) {
    return <div className="p-8 text-center text-muted-foreground">Chargement de l'historique...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Historique</h1>
          <p className="text-muted-foreground">Suivez votre progression et vos séances passées.</p>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-primary" />
              Volume d'entraînement (7 derniers jours)
            </CardTitle>
          </CardHeader>
          <CardContent className="h-64">
            {chartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#333" />
                  <XAxis dataKey="date" stroke="#888" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis stroke="#888" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(val) => `${val}m`} />
                  <Tooltip 
                    cursor={{fill: 'transparent'}}
                    contentStyle={{ backgroundColor: '#1f2937', borderColor: '#374151', borderRadius: '8px' }}
                  />
                  <Bar dataKey="duration" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} name="Durée (min)" />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-muted-foreground">
                Pas assez de données pour le graphique.
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Filter className="h-5 w-5 text-primary" />
              Filtres
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Type de séance</label>
              <Select value={filterType} onValueChange={(val) => setFilterType(val || "ALL")}>
                <SelectTrigger>
                  <SelectValue placeholder="Tous les types" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tous les types</SelectItem>
                  <SelectItem value="Hypertrophie">Force / Hypertrophie</SelectItem>
                  <SelectItem value="HIIT">Cardio / HIIT</SelectItem>
                  <SelectItem value="Adaptée">Séance Adaptée</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div className="pt-4 border-t border-border mt-4">
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm text-muted-foreground">Total séances :</span>
                <span className="font-bold">{filteredSessions.length}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Temps total :</span>
                <span className="font-bold">{filteredSessions.reduce((a, b) => a + b.durationMin, 0)} min</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="space-y-4">
        <h2 className="text-xl font-semibold">Liste des séances</h2>
        {filteredSessions.length === 0 ? (
          <p className="text-muted-foreground">Aucune séance trouvée.</p>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {filteredSessions.map((session: any) => (
              <Card key={session.id}>
                <CardHeader className="pb-2">
                  <div className="flex justify-between items-start">
                    <CardTitle className="text-lg">{session.type}</CardTitle>
                    <Badge variant={session.intensity === "Haute" ? "destructive" : "secondary"}>
                      {session.intensity}
                    </Badge>
                  </div>
                  <CardDescription className="flex items-center gap-1 mt-1">
                    <CalendarDays className="h-3 w-3" />
                    {format(new Date(session.date), "EEEE d MMMM yyyy", { locale: fr })}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex gap-4 text-sm text-muted-foreground">
                    <div className="flex items-center gap-1">
                      <Timer className="h-4 w-4" />
                      {session.durationMin} min
                    </div>
                    {session.rpe && (
                      <div className="flex items-center gap-1">
                        <Flame className="h-4 w-4" />
                        RPE: {session.rpe}/10
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
