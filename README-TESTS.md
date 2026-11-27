# WAPI POCKET V5

Cette livraison repart de `WAPI_POCKET_V4_CONNECTED` et conserve ses connexions à WAPILOT, Supabase, Microsoft 365, Google Agenda et OptiPro.

## Principales évolutions

- Navigation latérale mobile animée, organisée comme WAPILOT, avec accès aux modules métier.
- Sélecteur de copropriété tactile dans la barre supérieure, avec recherche par nom, code, adresse, code postal ou ville et retour à toutes les copropriétés autorisées.
- Fiche copropriété mobile alimentée par le profil WAPILOT : adresse, BCE, cadastre, IBAN, codes d’entrée, assurance, prestataires, exercice, lots, contacts et notes.
- Conservation des modules connectés existants : mails, agenda, tâches, sinistres, mutations, contrats, factures fournisseurs, DL Technik, notes, photos, visites et kilométrage.
- Assistant IA dans le détail d’un mail : résumé, analyse métier et propositions d’actions.
- Analyse IA d’une pièce jointe de mail et proposition de classement, sans écriture automatique.
- Préremplissage d’une tâche depuis une proposition IA et conservation du lien vers le mail source.
- Ajout d’actions, d’échéances et d’éléments d’historique depuis le traitement mobile d’une tâche.
- Facture fournisseur présentée avec le PDF original en premier, puis les données à vérifier et les actions OptiPro existantes.
- Module Factures fournisseurs V5.03 remanié : filtres par statut, noms fournisseurs, analyse Gemini visible, formulaire unique sous le PDF, recherche dans les référentiels OptiPro et contrôles avant préparation/envoi.
- Accès mobile aux modules complémentaires via les tables WAPILOT autorisées par les politiques Supabase/RLS.
- PWA et cache hors ligne mis à jour pour la V5.

## Sécurité fonctionnelle conservée

- Aucune proposition IA n’est exécutée automatiquement.
- Les envois de mails, modifications métier et opérations OptiPro restent soumis à une action humaine.
- Les données disponibles dépendent de la session, des droits utilisateur, du portefeuille et des règles RLS existantes.
- Les fonctions Edge existantes ne sont ni remplacées ni redéployées dans cette livraison.

## Contrôles réalisés

- Contrôle de syntaxe Node de tous les fichiers JavaScript : réussi.
- Contrôle des chemins de scripts et feuilles de style dans `index.html` : réussi.
- Contrôle des ressources et versions du service worker : réussi.
- Contrôle du maintien des confirmations avant traitement et envoi OptiPro : réussi par inspection du code.
- Contrôle de l’absence d’écriture automatique par l’assistant IA : réussi par inspection du code.
- Contrôle de l’existence des fonctions Edge utilisées dans le projet Supabase : réussi.

## Vérifications restantes avec une session autorisée

1. Connexion réelle avec un compte WAPILOT et contrôle du portefeuille visible.
2. Ouverture d’un mail réel, résumé IA, analyse d’une pièce jointe et préremplissage d’une tâche/sinistre/mutation.
3. Ouverture d’une facture réelle, affichage du PDF signé, données Gemini et envoi de test vers OptiPro.
4. Capture photo/caméra et synchronisation d’une note depuis un smartphone physique.
5. Contrôle de chaque module selon les rôles et les politiques RLS du compte de test.

Le lancement doit se faire depuis un serveur HTTP(S), et non en ouvrant directement `index.html` avec `file://`, afin que le service worker, les modules et les appels distants fonctionnent correctement.
