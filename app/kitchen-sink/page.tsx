'use client';
import React from 'react';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Pill } from '../../components/ui/Pill';
import { NumberCounter } from '../../components/ui/NumberCounter';
import { Avatar } from '../../components/ui/Avatar';
import { Tooltip } from '../../components/ui/Tooltip';
import { Field } from '../../components/ui/Field';
import { Skeleton } from '../../components/ui/Skeleton';
import { EmptyState } from '../../components/ui/EmptyState';
import { Kbd } from '../../components/ui/Kbd';

export default function KitchenSinkPage() {
  return (
    <div className="min-h-screen bg-brume p-8">
      <h1 className="text-2xl font-display font-semibold text-encre mb-8">
        Cuisine — Composants de base
      </h1>

      <section className="mb-10">
        <h2 className="text-lg font-semibold text-encre mb-4">Boutons</h2>
        <div className="flex flex-wrap gap-3">
          <Button variant="primary">Action principale</Button>
          <Button variant="secondary">Action secondaire</Button>
          <Button variant="ghost">Action discrète</Button>
          <Button variant="danger">Action critique</Button>
          <Button variant="primary" loading>Chargement…</Button>
          <Button
            variant="primary"
            disabled
            disabledReason="R1 : l'avis de faisabilité n'est pas encore validé."
          >
            Désactivé avec raison
          </Button>
        </div>
      </section>

      <section className="mb-10">
        <h2 className="text-lg font-semibold text-encre mb-4">Pastilles de statut</h2>
        <div className="flex flex-wrap gap-2">
          <Pill variant="neutre">Neutre</Pill>
          <Pill variant="en-cours">En cours</Pill>
          <Pill variant="ok">Terminé</Pill>
          <Pill variant="attention">En attente</Pill>
          <Pill variant="bloque">Bloqué</Pill>
          <Pill variant="ia">Lu par l'IA</Pill>
        </div>
      </section>

      <section className="mb-10">
        <h2 className="text-lg font-semibold text-encre mb-4">Cartes</h2>
        <div className="grid grid-cols-3 gap-4">
          <Card variant="flat" className="p-4">
            <p className="text-sm text-encre">Carte plate</p>
          </Card>
          <Card variant="raised" className="p-4">
            <p className="text-sm text-encre">Carte surélevée</p>
          </Card>
          <Card variant="interactive" className="p-4" onClick={() => alert('Clic!')}>
            <p className="text-sm text-encre">Carte interactive</p>
          </Card>
        </div>
      </section>

      <section className="mb-10">
        <h2 className="text-lg font-semibold text-encre mb-4">Avatars</h2>
        <div className="flex gap-3 items-center">
          <Avatar name="Nadia Benali" size="sm" />
          <Avatar name="Nadia Benali" size="md" />
          <Avatar name="Nadia Benali" size="lg" />
          <Avatar name="Théo Marchetti" size="md" />
          <Avatar name="Camille Lefèvre" size="md" />
          <Avatar name="Léa Perrin" size="md" />
        </div>
      </section>

      <section className="mb-10">
        <h2 className="text-lg font-semibold text-encre mb-4">Infobulle</h2>
        <div className="flex gap-4">
          <Tooltip content="Voici une infobulle explicative.">
            <button className="text-sm text-lagon underline">Survolez-moi</button>
          </Tooltip>
          <Tooltip content="R1 : disponible après validation de l'avis de faisabilité." side="bottom">
            <button className="text-sm text-brique underline">Règle R1</button>
          </Tooltip>
        </div>
      </section>

      <section className="mb-10">
        <h2 className="text-lg font-semibold text-encre mb-4">Champs</h2>
        <div className="grid grid-cols-2 gap-4 max-w-xl">
          <Field label="Montant emprunté" htmlFor="montant">
            <input
              id="montant"
              type="text"
              defaultValue="285 000 €"
              className="border border-trait rounded-[var(--r-sm)] px-3 py-2 text-sm bg-papier text-encre focus-visible:shadow-[var(--focus)] outline-none"
            />
          </Field>
          <Field label="Durée" htmlFor="duree" error="La durée ne peut pas dépasser 25 ans.">
            <input
              id="duree"
              type="text"
              defaultValue="30 ans"
              className="border border-brique rounded-[var(--r-sm)] px-3 py-2 text-sm bg-papier text-encre"
            />
          </Field>
        </div>
      </section>

      <section className="mb-10">
        <h2 className="text-lg font-semibold text-encre mb-4">Squelettes</h2>
        <div className="flex flex-col gap-2 max-w-xs">
          <Skeleton variant="block" />
          <Skeleton variant="line" />
          <Skeleton variant="line" width="60%" />
        </div>
      </section>

      <section className="mb-10">
        <h2 className="text-lg font-semibold text-encre mb-4">État vide</h2>
        <EmptyState
          message="Aucune relance à faire aujourd'hui."
          action={{ label: 'Voir tous les dossiers', onClick: () => {} }}
        />
      </section>

      <section className="mb-10">
        <h2 className="text-lg font-semibold text-encre mb-4">Compteur animé</h2>
        <div className="flex gap-8">
          <div>
            <p className="text-xs text-encre-60 mb-1">Montant</p>
            <p className="text-3xl font-display font-bold text-encre">
              <NumberCounter value={285000} format="euros" />
            </p>
          </div>
          <div>
            <p className="text-xs text-encre-60 mb-1">Taux d'endettement</p>
            <p className="text-3xl font-display font-bold text-sauge">
              <NumberCounter value={0.299} format="pct" />
            </p>
          </div>
        </div>
      </section>

      <section className="mb-10">
        <h2 className="text-lg font-semibold text-encre mb-4">Raccourcis clavier</h2>
        <div className="flex gap-2 items-center text-sm text-encre-60">
          <Kbd>→</Kbd> Suivant ·
          <Kbd>←</Kbd> Précédent ·
          <Kbd>Espace</Kbd> Suivant ·
          <Kbd>Échap</Kbd> Revenir ·
          <Kbd>R</Kbd> Réinitialiser ·
          <Kbd>P</Kbd> Notes ·
          <Kbd>M</Kbd> Mouvement
        </div>
      </section>
    </div>
  );
}
