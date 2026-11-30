# Seuil. — Plateforme métier de courtage en financement

> **Étude de cas · Stage Full Stack Optimia**  
> Prototype interactif complet (100 % front-end, données fictives, aucune base de données ni authentification).  
> **Document confidentiel** — conçu pour illustrer l'expérience utilisateur de bout en bout autour d'un dossier de crédit immobilier des particuliers (*Camille & Yanis Lefèvre*).

---

## 1. Vision & Problème résolu

Un cabinet de courtage (*Aubépine Courtage*) jongle habituellement entre plusieurs outils, ressaisit les données, informe ses apporteurs à la main et analyse des relevés bancaires ligne par ligne.

**Seuil.** unifie tout le cycle sur **un seul dossier partagé en temps réel** entre trois espaces synchronisés :

| Acteur | Persona | Rôle & Périmètre dans l'application |
| :--- | :--- | :--- |
| **Apporteur d'affaires** | Théo Marchetti (*Horizon Immobilier*) | Simule la capacité d'emprunt, crée une opportunité (avec consentement), suit 6 jalons macro et sa rémunération. **N'accède jamais aux pièces ni aux vigilances internes.** |
| **Courtier** | Nadia Benali (*Aubépine Courtage*) | Pilote le pipeline (15 étapes), traite le radar de vigilance, contrôle les lectures IA, édite l'avis de faisabilité, envoie le mandat, compare les offres bancaires et suit la facturation. |
| **Dirigeant du cabinet** | Vue **Pilotage KPI** (Courtier) | Suit le volume financé actif, le taux de transformation (actifs vs archivés), les honoraires encaissés/en attente, les commissions apporteurs et les délais moyens. |
| **Client (& co-emprunteur)** | Camille & Yanis Lefèvre | Complète le questionnaire projet, dépose les justificatifs, remplace une pièce floue, signe le mandat et l'offre de prêt, et suit l'avancement simplifié en 7 jalons. |
| **Banques** | Atlantique, Sillon, Quais | Reçoivent le dossier monté par messagerie sans accès direct à la plateforme. |
| **Assistant(e)** | *(Choix V2)* | Les relances et la préparation sont intégrées au poste courtier en V1 ; la séparation de rôle est documentée dans `/choix`. |

---

## 2. Les 3 règles métier verrouillées

Ces règles sont implémentées et bloquées directement dans le store Zustand (`lib/store/dossier.store.ts` & `lib/domain/rules.ts`) :

- **`R1` — Pas de mandat avant l'avis :** Le mandat de courtage ne peut être envoyé ni signé tant que l'avis de faisabilité n'est pas validé.
- **`R2` — L'IA écrit au crayon, la courtière signe à l'encre :** Aucune valeur extraite par l'IA n'alimente le calcul d'endettement tant qu'elle n'a pas été explicitement **validée** ou **corrigée** par le courtier. En cas de document flou, l'IA signale l'impossibilité de lecture sans inventer de chiffre.
- **`R3` — Rémunération après encaissement :** La commission de l'apporteur reste bloquée tant que les honoraires du cabinet n'ont pas été encaissés.

---

## 3. Parcours complet : 15 étapes métier & séquences guidées

La barre de progression en haut (`ProgressTrack`) et la barre de narration en bas (`NarratorBar`) sont synchronisées sur les **15 étapes métier** du dossier (avec deux séquences *bis* pour le questionnaire client et le cas difficile de pièce illisible).

| Séquence | Étape (/ 15) | Titre | Acteur en focus | Action interactive clé | Règle |
| :---: | :---: | :--- | :--- | :--- | :---: |
| `E01` | **01** | Opportunité | Apporteur | Simuler le prêt (*Crédit immo / conso / pro*) et cliquer sur **Créer l'opportunité** | — |
| `E02` | **02** | Qualifiée | Courtier | Ouvrir le dossier *Lefèvre* depuis **Aujourd'hui** | — |
| `E02b` | **02 bis** | Questionnaire client | Client | Compléter situation, nature du bien, revenus/charges et **Valider le questionnaire** | — |
| `E03` | **03** | Premières pièces | Client | Cliquer sur **Déposer mes pièces** (envoi du lot initial de 14 justificatifs) | — |
| `E04` | **03 bis** | Pièce illisible *(cas difficile)* | Client / Courtier | L'IA détecte le relevé d'octobre de Yanis flou (38 %) → **Reprendre la photo** | `R2` |
| `E05` | **04** | Avis de faisabilité | Courtier | Dans **Analyse**, **Valider** les lectures IA puis **Valider l'avis** (endettement 29,9 %) | `R2` |
| `E06` | **05** | Mandat signé | Client | Cliquer sur **Signer le mandat** (déverrouillé par l'avis validé) | `R1` |
| `E07` | **06** | Dossier complet | Courtier | Vérifier les 14/14 pièces et cliquer sur **Valider le montage** | — |
| `E08` | **07** | Monté | Courtier | Relire la synthèse / note de présentation et **Envoyer aux 3 banques** | — |
| `E09` | **08** | Envoyé aux banques | Courtier | Suivre l'envoi aux 3 établissements et **Enregistrer les 3 offres** | — |
| `E10` | **09** | Offres reçues | Courtier | Comparer taux, mensualités et coût total puis **Retenir Banque Atlantique (3,35 %)** | `R2` |
| `E11` | **10** | Accord retenu | Courtier | Cliquer sur **Éditer l'offre officielle** | — |
| `E12` | **11** | Offre éditée | Client | Consulter l'offre éditée et cliquer sur **Accuser réception de l'offre** | — |
| `E13` | **12** | Signé | Client | Après le délai légal de 10 jours, cliquer sur **Signer électroniquement l'offre** | — |
| `E14` | **13** | Débloqué | Courtier / Apporteur | Confirmer le déblocage notaire → **Encaisser honoraires (2 850 €)** *(R3 encore verrouillée avant paiement)* | `R3` |
| `E15` | **14** | Facturé | Apporteur / Courtier | Honoraires encaissés → R3 débloquée, **Verser la commission (1 400 €)** | `R3` |
| `E16` | **15** | Clos | Apporteur | Dossier clôturé et prime de 1 400 € affichée **Versée** | `R3` |

### Cas alternatifs : Refus bancaire & Abandon client
Un dossier peut s'arrêter en cours de route (refus des banques, endettement excessif ou annulation client) :
- **Dossiers pré-chargés :** *Rémi Martin* (refusé à l'étape 9, endettement 42 %) et *Laura Simon* (abandonné à l'étape 3).
- **Archivage en direct :** bouton **Archiver** (`Classer comme Refusé` / `Classer comme Abandonné`) dans l'en-tête de chaque fiche dossier, consultable dans **Courtier → Aujourd'hui / Dossiers → Archivés**.

---

## 4. Ergonomie & Fonctionnalités de présentation

- **Scène triptyque interactive (`/`) :** affiche simultanément l'Apporteur, le Courtier et le Client.
- **Bascule Mobile ↔ PC (`DeviceToggle` + GSAP) :** les espaces *Apporteur* et *Client* peuvent basculer entre un rendu **iPhone interactif** (cliquable en modale mobile) et un rendu **Laptop** ; l'espace *Courtier* est présenté dans un châssis **LaptopShell** avec mise à l'échelle automatique (`ResizeObserver`).
- **Modes `Démo` et `Explorer` :**
  - **Guide du flux :** modale récapitulant les 17 séquences, la matrice de visibilité par acteur, les 3 règles et les cas de refus/abandon.
  - **Guide pas à pas :** bandeau contextuel indiquant où cliquer à chaque étape.
  - **Raccourcis clavier :** `←` / `→` (précédent/suivant), `1` / `2` / `3` (focus plein écran par rôle), `Échap` (fermer modale/focus), `R` (réinitialiser).
- **Multi-pôles :** sélecteur *Crédit immobilier*, *Crédit conso* et *Financement pro* synchronisé dans le store sur chaque dossier.

---

## 5. Stack technique & Routes

- **Framework :** Next.js `16.4.6` (App Router, Turbopack, export statique) & React `19.3.0`
- **Langage & Styles :** TypeScript strict, Tailwind CSS v4 (`@container` queries), Radix UI (`Dialog`, `Popover`, `Tabs`, `Tooltip`), Lucide Icons
- **État & Animations :** Zustand `5.1.0` (persistance `localStorage`), GSAP `3.15.1` (`@gsap/react`, respect de `prefers-reduced-motion`)

### Routes disponibles
- `/` — Scène triptyque principale (présentation 3 acteurs)
- `/apporteur` — Portail Apporteur plein écran
- `/courtier` — Espace Courtier & Pilotage KPI plein écran
- `/client` — Espace Client plein écran
- `/choix` — Arbitrages produit V1 vs V2 et hypothèses métier

---

## 6. Lancer le projet en local

```bash
# Installer les dépendances
npm install

# Lancer le serveur de développement
npm run dev

# Vérifier le lint et le build de production
npm run lint
npm run build
```

Ouvrir [http://localhost:3000](http://localhost:3000).
