'use client';
import React, { useEffect, useState } from 'react';
import { ScrollTrigger } from '@/lib/gsap/register';
import { Card } from '@/components/ui/Card';
import { Pill } from '@/components/ui/Pill';
import { CheckCircle2, Clock, Shield, AlertTriangle, Cpu, ChevronRight } from 'lucide-react';

interface Section {
  id: string;
  title: string;
  icon: React.ReactNode;
  content: React.ReactNode;
}

export default function ChoixPage() {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    // ScrollTrigger pour les apparitions sobres des blocs
    if (typeof window !== 'undefined') {
      const ctx = { revert: () => {} };
      return () => ctx.revert();
    }
  }, []);

  if (!mounted) return null;

  return (
    <div className="min-h-screen bg-brume">
      {/* En-tête */}
      <header className="bg-papier border-b border-trait sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-6 py-4 flex items-center justify-between">
          <div>
            <span className="text-xl font-display font-bold text-encre">Seuil</span>
            <span className="ml-3 text-sm text-encre-60">— Mes choix</span>
          </div>
          <a href="/" className="text-sm text-lagon hover:underline flex items-center gap-1">
            ← Revenir à la démo
          </a>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-6 py-12 space-y-12">

        {/* Intro */}
        <section>
          <h1 className="text-3xl font-display font-bold text-encre mb-3">
            Mes choix de conception
          </h1>
          <p className="text-base text-encre-60 leading-relaxed max-w-2xl">
            Ce document explique les décisions prises pour construire Seuil — ce qui est dans la V1,
            ce qui est prévu ensuite, les risques identifiés, les hypothèses faites,
            et comment je construirais ce que je montre.
          </p>
        </section>

        {/* V1 vs Plus tard */}
        <section>
          <h2 className="text-xl font-semibold font-display text-encre mb-6 flex items-center gap-2">
            <CheckCircle2 size={20} className="text-sauge" aria-hidden />
            Dans la V1 · et plus tard
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr className="border-b border-trait">
                  <th className="text-left py-3 pr-4 text-encre-60 font-medium">Domaine</th>
                  <th className="text-left py-3 pr-4 text-encre font-medium">V1 (prototype)</th>
                  <th className="text-left py-3 text-encre-80 font-medium">Plus tard</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-trait">
                {[
                  ['Parcours', 'Étapes 1–12 + épilogue 13–15', 'Gestion complète des abandons et refus, retours en arrière'],
                  ['Rôles', 'Courtier, client, apporteur', 'Dirigeant (pilotage, CA), assistante dédiée'],
                  ['IA', 'Lecture des relevés, renommage, relances proposées, alertes, lecture des offres', 'Relances automatiques sous règles, apprentissage des corrections'],
                  ['Règles', 'Visibles en lecture seule', 'Configurables par cabinet (moteur de règles) — rend la plateforme revendable'],
                  ['Documents', 'Dépôt simulé', 'Vraie GED : versions, antivirus, expiration des pièces'],
                  ['Signature', 'Tracé simulé', 'Signature électronique qualifiée (prestataire à choisir)'],
                  ['Mobile', 'App apporteur + espace client responsive', 'App native, notifications push'],
                ].map(([domaine, v1, plus]) => (
                  <tr key={domaine}>
                    <td className="py-3 pr-4 font-medium text-encre">{domaine}</td>
                    <td className="py-3 pr-4 text-encre-80">{v1}</td>
                    <td className="py-3 text-encre-60">{plus}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Risques */}
        <section>
          <h2 className="text-xl font-semibold font-display text-encre mb-6 flex items-center gap-2">
            <AlertTriangle size={20} className="text-ambre" aria-hidden />
            Risques et garde-fous
          </h2>
          <div className="grid grid-cols-1 gap-4">
            {[
              {
                titre: 'Réglementaire et données',
                desc: 'Données bancaires = très sensibles (RGPD). Obligations du courtage. Hébergement et durée de conservation à cadrer avant de construire.',
                gravite: 'Élevée',
              },
              {
                titre: "Qualité de lecture des pièces",
                desc: "Relevés photographiés, formats de banques variés. Il faut un jeu d'évaluation réel avant de promettre un gain de temps chiffré.",
                gravite: 'Moyenne',
              },
              {
                titre: 'Adoption',
                desc: "Le courtier doit gagner du temps dès la première semaine, sinon il retourne à ses outils. La V1 doit supprimer au moins une ressaisie évidente.",
                gravite: 'Élevée',
              },
              {
                titre: 'Règles mal comprises',
                desc: "Si on formalise mal les règles « dans la tête des courtiers », l'outil bloque à tort et perd la confiance.",
                gravite: 'Moyenne',
              },
              {
                titre: 'Complexité de la 3D',
                desc: "La scène Triptyque est un outil de présentation, pas l'interface de production. Ne pas confondre les deux.",
                gravite: 'Faible',
              },
            ].map((r) => (
              <Card key={r.titre} variant="flat" className="p-4">
                <div className="flex items-start gap-3">
                  <div className="flex-1">
                    <p className="font-medium text-encre text-sm">{r.titre}</p>
                    <p className="text-sm text-encre-60 mt-1 leading-relaxed">{r.desc}</p>
                  </div>
                  <Pill variant={r.gravite === 'Élevée' ? 'bloque' : r.gravite === 'Moyenne' ? 'attention' : 'neutre'}>
                    {r.gravite}
                  </Pill>
                </div>
              </Card>
            ))}
          </div>
        </section>

        {/* Hypothèses */}
        <section>
          <h2 className="text-xl font-semibold font-display text-encre mb-6 flex items-center gap-2">
            <Clock size={20} className="text-encre-60" aria-hidden />
            Hypothèses métier
          </h2>
          <Card variant="flat" className="p-5">
            <ul className="space-y-3 text-sm">
              {[
                'Seuil d\'endettement du cabinet : 35 % assurance incluse (repère courant, à confirmer avec Optimia).',
                'Délai de réflexion de 10 jours avant acceptation de l\'offre (à confirmer).',
                'Rémunération de l\'apporteur : montant fixe par dossier (exemple : 1 400 €), versé après encaissement des honoraires.',
                "Une assistante relance les pièces mais ne valide pas les lectures IA ni l'avis de faisabilité.",
                "L'apporteur ne voit aucun montant détaillé ni aucune pièce.",
                'Le client voit 7 étapes, pas 15.',
                "Une banque ne répond que par e-mail ; le courtier saisit ou valide la lecture de l'offre.",
              ].map((h) => (
                <li key={h} className="flex items-start gap-2 text-encre-80">
                  <ChevronRight size={14} className="mt-0.5 text-encre-60 shrink-0" aria-hidden />
                  {h}
                </li>
              ))}
            </ul>
          </Card>
          <p className="text-xs text-encre-60 mt-3">
            Ces hypothèses sont à confirmer avec Optimia. Elles sont déclarées franchement ici et à l'oral.
          </p>
        </section>

        {/* Raisonnement technique */}
        <section>
          <h2 className="text-xl font-semibold font-display text-encre mb-6 flex items-center gap-2">
            <Cpu size={20} className="text-lagon" aria-hidden />
            Comment je le construirais
          </h2>
          <div className="space-y-6">
            <div>
              <h3 className="font-medium text-encre mb-3">Architecture front-end</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-sm border-collapse">
                  <thead>
                    <tr className="border-b border-trait">
                      <th className="text-left py-2 pr-4 text-encre-60 font-medium">Brique</th>
                      <th className="text-left py-2 text-encre-60 font-medium">Rôle</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-trait">
                    {[
                      ['Domaine', 'Types, 15 étapes, règles R1/R2/R3, calculs : TypeScript pur, sans UI, testable'],
                      ['Store', 'Un seul état partagé par les trois vues (courtier, client, apporteur), sauvegardé dans le navigateur'],
                      ['Données fictives', 'Dossiers, pièces, relevés, banques — tout inventé, dans lib/data/'],
                      ['Composants', 'Une coquille et des écrans par acteur (courtier, client, apporteur)'],
                      ['Animation', 'Timelines GSAP, jetons de mouvement, mouvement réduit obligatoire'],
                    ].map(([brique, role]) => (
                      <tr key={brique}>
                        <td className="py-2 pr-4 font-medium text-encre">{brique}</td>
                        <td className="py-2 text-encre-60">{role}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div>
              <h3 className="font-medium text-encre mb-3">Lecture IA : principe</h3>
              <ol className="space-y-2 text-sm text-encre-80">
                {[
                  "Prétraitement de l'image (redressement, détection de flou — c'est ce qui déclenche la consigne « photo floue »).",
                  "Extraction structurée : chaque valeur est un triplet (champ, valeur, source repérable). Sans source → lecture refusée.",
                  "Score de confiance. Sous 60 % → action « À refaire ».",
                  "La lecture naît au crayon (en attente). Rien ne touche les calculs avant validation du courtier (R2).",
                  "Les corrections du courtier servent de jeu d'évaluation pour mesurer la qualité de lecture.",
                ].map((step, i) => (
                  <li key={i} className="flex gap-3">
                    <span className="font-semibold text-lagon shrink-0">{i + 1}.</span>
                    {step}
                  </li>
                ))}
              </ol>
            </div>

            <div>
              <h3 className="font-medium text-encre mb-3">Ce qui est simulé — ce qui est réel</h3>
              <div className="grid grid-cols-2 gap-4">
                <Card variant="flat" className="p-4">
                  <p className="text-xs font-semibold text-crayon uppercase tracking-wide mb-2">Simulé</p>
                  <ul className="space-y-1 text-sm text-encre-60">
                    <li>Lectures IA (pré-enregistrées)</li>
                    <li>Relances et e-mails générés</li>
                    <li>Documents (exemples fictifs)</li>
                    <li>Envoi de messages</li>
                  </ul>
                </Card>
                <Card variant="flat" className="p-4">
                  <p className="text-xs font-semibold text-sauge uppercase tracking-wide mb-2">Réel</p>
                  <ul className="space-y-1 text-sm text-encre-80">
                    <li>Calculs financiers (mensualité, endettement, coût total)</li>
                    <li>Règles R1, R2, R3 (gardes dans le store)</li>
                    <li>États de l'interface</li>
                    <li>Persistence localStorage</li>
                  </ul>
                </Card>
              </div>
            </div>
          </div>
        </section>

        {/* Outils IA */}
        <section>
          <h2 className="text-xl font-semibold font-display text-encre mb-6 flex items-center gap-2">
            <Shield size={20} className="text-encre-60" aria-hidden />
            Outils IA utilisés
          </h2>
          <Card variant="flat" className="p-5">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-trait">
                  <th className="text-left py-2 pr-4 text-encre-60 font-medium">Outil</th>
                  <th className="text-left py-2 pr-4 text-encre-60 font-medium">Usage réel</th>
                  <th className="text-left py-2 text-encre-60 font-medium">Ce que j'ai vérifié</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-trait">
                <tr>
                  <td className="py-3 pr-4 font-medium text-encre">Antigravity (Claude)</td>
                  <td className="py-3 pr-4 text-encre-60">Génération du cahier de réalisation, des composants React, des données fictives, des règles R1–R3</td>
                  <td className="py-3 text-encre-60">Calculs financiers (vérifiés manuellement avec les chiffres du fil rouge), logique des règles, cohérence des données</td>
                </tr>
              </tbody>
            </table>
            <p className="text-xs text-encre-60 mt-4 italic">
              Règle : si l'IA a proposé un écran, je peux dire pourquoi il est là et ce qu'il résout.
            </p>
          </Card>
        </section>

        {/* Pied de page */}
        <footer className="border-t border-trait pt-8 text-center text-xs text-encre-60">
          <p>Seuil — Prototype interactif · Étude de cas Optimia · Novembre 2026</p>
          <p className="mt-1">Données inventées. Aucune donnée réelle. Aucun appel réseau. Tout reste dans le navigateur.</p>
        </footer>
      </main>
    </div>
  );
}
