"use client";

import { useEffect, useState } from "react";
import { useProfileStore } from "@/store/useProfileStore";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { User, Target, Dumbbell, AlertTriangle, Scale, Loader2 } from "lucide-react";
import { format } from "date-fns";

export default function ProfilPage() {
  const { profileId } = useProfileStore();
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [newWeight, setNewWeight] = useState("");

  const loadProfile = async () => {
    try {
      const res = await fetch(`/api/profiles/${profileId}`);
      if (res.ok) {
        const data = await res.json();
        setProfile({
          ...data,
          weight: data.weightKg,
          height: data.heightCm,
          dietaryExclusions: data.dietaryExclusions?.join(", ") || "",
          targetDate: data.targetDate ? format(new Date(data.targetDate), "yyyy-MM-dd") : ""
        });
      }
    } catch (err) {
      toast.error("Erreur de chargement du profil");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (profileId) {
      loadProfile();
    }
  }, [profileId]);

  const handleChange = (e: any) => {
    setProfile({ ...profile, [e.target.name]: e.target.value });
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const payload = {
        ...profile,
        height: Number(profile.height),
        weight: Number(profile.weight),
        targetWeight: profile.targetWeight ? Number(profile.targetWeight) : null,
        defaultSessionTime: profile.defaultSessionTime ? Number(profile.defaultSessionTime) : null,
        dietaryExclusions: profile.dietaryExclusions.split(",").map((s: string) => s.trim()).filter((s: string) => s),
        targetDate: profile.targetDate ? new Date(profile.targetDate).toISOString() : null,
      };

      const res = await fetch(`/api/profiles/${profileId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        toast.success("Profil mis à jour !");
        loadProfile(); // Reload to get fresh data
      } else {
        toast.error("Erreur lors de la sauvegarde");
      }
    } catch (err) {
      toast.error("Erreur de connexion");
    } finally {
      setSaving(false);
    }
  };

  const handleAddWeight = async () => {
    if (!newWeight) return;
    try {
      const res = await fetch("/api/weight-entries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ profileId, weight: Number(newWeight), date: new Date().toISOString() })
      });
      if (res.ok) {
        toast.success("Poids ajouté !");
        setNewWeight("");
        // On update the current weight too
        setProfile({ ...profile, weight: Number(newWeight) });
        handleSave();
      }
    } catch (err) {
      toast.error("Erreur lors de l'ajout du poids");
    }
  };

  if (loading) {
    return <div className="flex justify-center p-12"><Loader2 className="h-8 w-8 animate-spin" /></div>;
  }

  if (!profile) return <div>Profil introuvable</div>;

  // IMC = Poids (kg) / Taille (m)²
  const imc = profile.height ? (profile.weight / Math.pow(profile.height / 100, 2)).toFixed(1) : 0;
  let imcStatus = "";
  if (Number(imc) < 18.5) imcStatus = "Insuffisance pondérale";
  else if (Number(imc) < 25) imcStatus = "Poids normal";
  else if (Number(imc) < 30) imcStatus = "Surpoids";
  else imcStatus = "Obésité";

  return (
    <div className="space-y-6 pb-12 max-w-3xl mx-auto">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Mon Profil</h1>
        <p className="text-muted-foreground">Gérez vos informations, objectifs et exclusions alimentaires.</p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="h-5 w-5 text-primary" />
              Informations Personnelles
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Nom</Label>
              <Input name="name" value={profile.name} onChange={handleChange} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Poids (kg)</Label>
                <Input name="weight" type="number" value={profile.weight} onChange={handleChange} />
              </div>
              <div className="space-y-2">
                <Label>Taille (cm)</Label>
                <Input name="height" type="number" value={profile.height} onChange={handleChange} />
              </div>
            </div>
            <div className="p-3 bg-muted/50 rounded-lg flex justify-between items-center">
              <div>
                <p className="font-medium text-sm">IMC actuel : {imc}</p>
                <p className="text-xs text-muted-foreground">{imcStatus}</p>
              </div>
              <Scale className="h-6 w-6 text-primary opacity-50" />
            </div>
            
            <div className="space-y-2 pt-2 border-t border-border mt-4">
              <Label>Nouvelle pesée</Label>
              <div className="flex gap-2">
                <Input type="number" step="0.1" placeholder="Ex: 75.5" value={newWeight} onChange={e => setNewWeight(e.target.value)} />
                <Button variant="secondary" onClick={handleAddWeight}>Ajouter</Button>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Target className="h-5 w-5 text-primary" />
              Objectifs
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Objectif principal</Label>
              <Select value={profile.goal} onValueChange={v => setProfile({ ...profile, goal: v })}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="LOSE_WEIGHT">Perte de poids</SelectItem>
                  <SelectItem value="GAIN_MUSCLE">Prise de masse</SelectItem>
                  <SelectItem value="MAINTAIN">Maintien</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Poids cible (kg)</Label>
                <Input name="targetWeight" type="number" value={profile.targetWeight || ""} onChange={handleChange} placeholder="Ex: 70" />
              </div>
              <div className="space-y-2">
                <Label>Date cible</Label>
                <Input name="targetDate" type="date" value={profile.targetDate} onChange={handleChange} />
              </div>
            </div>
            <div className="space-y-2 pt-2 border-t border-border mt-4">
              <Label className="flex items-center gap-2">
                <Dumbbell className="h-4 w-4" /> Temps par défaut (Sport)
              </Label>
              <Select value={String(profile.defaultSessionTime || 45)} onValueChange={v => setProfile({ ...profile, defaultSessionTime: Number(v) })}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="20">20 min (Express)</SelectItem>
                  <SelectItem value="30">30 min (Court)</SelectItem>
                  <SelectItem value="45">45 min (Standard)</SelectItem>
                  <SelectItem value="60">60 min+ (Complet)</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-orange-500" />
              Nutrition & Exclusions
            </CardTitle>
            <CardDescription>Indiquez vos intolérances ou régimes particuliers.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Régime (Général)</Label>
              <Select value={profile.dietType} onValueChange={v => setProfile({ ...profile, dietType: v })}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="OMNIVORE">Omnivore</SelectItem>
                  <SelectItem value="VEGETARIAN">Végétarien</SelectItem>
                  <SelectItem value="VEGAN">Végan</SelectItem>
                  <SelectItem value="PESCATARIAN">Pescétarien</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Exclusions alimentaires (séparées par des virgules)</Label>
              <Input name="dietaryExclusions" value={profile.dietaryExclusions} onChange={handleChange} placeholder="Ex: gluten, arachide, lactose..." />
              <p className="text-xs text-muted-foreground mt-1">Ces mots-clés seront utilisés pour filtrer les recettes lors de la génération automatique du plan de repas.</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="flex justify-end">
        <Button size="lg" onClick={handleSave} disabled={saving}>
          {saving ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : null}
          Enregistrer les modifications
        </Button>
      </div>
    </div>
  );
}
