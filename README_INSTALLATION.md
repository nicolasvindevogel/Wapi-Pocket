# WAPILOT Mobile — By Wapi-Syndik
Version 1.0.2 • 28 décembre 2026 • application mobile indépendante

## Démarrer sans installation de dépendances
Décompressez l'archive dans un dossier séparé de WAPILOT Desktop.
Avec Node.js 20+ : ouvrez un terminal à la racine du dossier et tapez :
`npm run dev`
Ouvrez http://127.0.0.1:8080 dans Chrome. Ne pas ouvrir index.html par double-clic (les modules ES et le service worker nécessitent HTTP/HTTPS).
Le bouton « Découvrir l'interface » ouvre un aperçu autonome présentant des données fictives. Les opérations de cet aperçu ne touchent pas aux services.
Le mode connecté utilise votre compte WAPILOT existant, les mêmes API et les permissions Supabase. Il travaille sur les données réelles : ne cliquez pas sur une action d'envoi comptable ou de mail simplement pour la tester.

## Déploiement PWA indépendant sur Cloudflare Pages
1. Créez un nouveau projet Pages distinct de WAPILOT Desktop.
2. Téléversez le CONTENU du dossier public/ (index.html doit être à la racine publiée), sans remplacer le site de production existant. En mode Git, utilisez public comme dossier de sortie et aucun build (ou npm run build et dist comme sortie).
3. Testez le lien HTTPS sur smartphone. Vous pouvez ensuite configurer un sous-domaine dédié, par exemple mobile.wapisyndik.com.
4. Safari iOS : Partager → Ajouter à l’écran d’accueil. Android Chrome : menu → Installer l’application.
5. Les mises à jour du service worker sont versionnées. Fermez puis rouvrez la PWA après un déploiement. Incrémentez CACHE dans sw.js lors de chaque future version.

## Fonctions disponibles
- Accueil orienté journée de travail, priorités et raccourcis ; navigation tactile, thème sombre, animations désactivables.
- Portefeuille : fiches copropriétés, tâches, sinistres, contacts, documents ; lecture de dossiers techniques, travaux/devis, mutations et journal lorsque les sources sont accessibles.
- Tâches : création, notes, prochaine action et statut. Sinistres : création, notes, suivi et échéances. Mode visite : compte rendu enregistré sous forme de tâche.
- Agenda Google personnel : lecture des événements et création de rendez-vous en heure belge.
- Mails Microsoft 365 personnels : lecture, réponse simple et marquage lu/non lu.
- Gestion IA : lecture, synchronisation, analyse et validation de propositions simples (réponse, relance, tâche) ; réservée à l'adresse pilote existante. Dossiers complexes / pièces jointes sortantes : utiliser Desktop.
- Assistant IA : questions et réponses textuelles sur les services existants ; les actions complexes proposées par l'assistant restent Desktop.
- Factures fournisseurs : import PDF ou photo convertie en PDF, contrôle d'empreinte, aperçu du PDF, analyse Gemini sur confirmation, propositions de champs, règles existantes, préparation serveur et envoi natif confirmé. Ventilation multi-ACP, frais privatifs, récupération Peppol, reprise technique et opérations de passerelle : Desktop.
- GED : lecture des dossiers/documents et dépôt de fichier ou photographie.
- Mode aperçu isolé, sans accès ni envoi aux services.

## Architecture / limites
Les fichiers publics utilisent JavaScript ES modules, CSS et HTML sans framework ni dépendances de build. Supabase JS est chargé via le CDN existant. Le fichier config.js ne comprend que la configuration publique du client, pas de secret. Le compte authentifié, les RLS et les contrôles serveurs existants restent indispensables.
Aucun nouveau schéma SQL, aucune modification Edge Function, aucune modification de l'extension Chrome, aucun déploiement production et aucun remplacement de WAPILOT Desktop V10.83.45. Les données connectées sont cependant bien les mêmes et les modifications autorisées sont réelles.
Le service worker conserve seulement le squelette statique de l'application ; aucun dossier, PDF, mail ou réponse IA utilisateur n'est mis en cache. Pas de mode hors connexion pour les données sensibles, de notifications push ni de synchronisation de fond dans cette première version. Certaines actions sont volontairement limitées à Desktop.
La disponibilité exacte des lectures et écritures dépend de la configuration réelle (RLS, périmètre, API, quotas, configuration Google et Microsoft). Les tests de ce paquet sont exécutés avec données fictives / DOM simulé ; pas de validation sur le compte de production ni de rendu visuel réel dans un navigateur. À valider en premier sur un smartphone, puis sur quelques dossiers sans envoi.
Les URLs de documents sont signées temporairement. Ne pas les partager. Le mode connecté exige une connexion internet.
Aucune clé Gemini n’est stockée dans les fichiers de la PWA. Les appels utilisent les services existants, selon leurs quotas et conditions.

## Préparer une application Android plus tard
Le fichier capacitor.config.json prépare le chemin vers Capacitor. Le code est prévu pour être empaqueté à partir de dist/ (`npm run build`).
Étape future : installer Capacitor et Android, ajouter une plateforme Android, synchroniser dist, configurer les permissions et liens/authentification, tester puis signer l'APK/AAB via Android Studio. Les SDK et plugins natifs ne sont pas inclus actuellement. La passerelle Chrome n'est pas ajoutée par un APK.
Il n'y a pas de frais de publication pour utiliser la PWA depuis un lien HTTPS sur le smartphone.

## Tests locaux
`npm test` : vérifications de logique, portefeuille, dates Europe/Brussels, structure PDF et navigation de l'aperçu (26 vues), parcours simulé tâche/facture/mail.
`npm run build` : copie des assets dans dist/ pour publication ou futur emballage Capacitor.

## Mise à jour V1.0.1
- Logo officiel et jeux d'icônes intégrés directement dans l'interface : plus de dépendance à un chargement SVG externe. Les icônes de l'écran d'accueil restent dans assets/.
- Champs de référence des factures recherchables sur téléphone (fournisseur, compte, clé, exercice, TVA, copropriété). Le choix conserve l'identifiant réel.
- Proposition de libellé et prestation OCR, comptes proposés par le mode account_match de Gemini, limité au référentiel réel classe 6. Les propositions restent soumises à confirmation et sauvegarde ; aucune écriture OptiPro automatique.
- Fiche copropriété complète en consultation, depuis le profil canonique : identité, contacts, assurances, contrats et intervenants renseignés, comptabilité, codes d'accès et notes.
- Filtrage par gestionnaire : Mes copropriétés, toutes les copropriétés accessibles, gestionnaires autorisés, sans gestionnaire. Ceci est un filtre de consultation, pas une extension des autorisations.
- Publiez/remplacez **le contenu complet de public/** dans le projet PWA déjà créé. Ne remplacez pas WAPILOT Desktop. Après publication, fermez complètement la PWA puis relancez-la (et actualisez la page si nécessaire) pour charger le nouveau service worker.

## Version 1.0.2 — Mails, agenda, tâches et sinistres
- Mails : boîte Microsoft 365 et dossiers attribués, recherche serveur, pagination, non lus, lecture du corps et pièces jointes, nouveau message, réponse / réponse à tous, transfert, brouillon, déplacement, archive et corbeille. Les images distantes ne sont pas chargées automatiquement. Les mails liés à un dossier peuvent être relus ; les réponses depuis celui-ci sont tracées après confirmation Microsoft.
- Classement : mail complet au format EML (avec pièces jointes), dépôt GED par dossier existant ou nouveau, association/création de tâche et sinistre avec copie des PJ ; classement d'une PJ dans travaux/devis, ascenseurs, prévention incendie (communs et exigences existantes), factures fournisseurs (PDF).
- Agenda : jour, 5 jours, semaine, mois, équipe ; choix du calendrier autorisé, invités, liaison aux dossiers pris en charge (tâche, sinistre, fiche copropriété, mutation, travaux, ascenseur, incendie, mail). Modification date/heure/durée, suppression des événements modifiables, congés et fériés 08h à 18h en jours ouvrés. Les événements récurrents, journées entières et copies d'invitation ne sont pas modifiés depuis le mobile.
- Dossiers : onglets suivi, fiche, documents, mails, contacts. Sous-actions de tâches, notes, statut, prochaine action, priorité, gestionnaire, pièces jointes, suivi technique et assurance du sinistre, historique et contacts existants. Les fonctions spécialisées de Desktop (découpage PDF par pages, exigences incendie privatives, mutations directes depuis un mail, édition d'annuaire, signatures riches et réglages Outlook spécifiques, déplacement tactile par glisser-redimensionner, tous les types de liens et séries d'événements) ne sont pas intégralement transposées dans cette livraison.
- Compatibilité : réutilisation des Edge Functions et tables identifiées dans Desktop V10.83.45. Pas de migration Supabase, pas de déploiement Desktop, pas de changement dans les flux de facturation/extraits. Les tests Node couvrent les vues en aperçu et les contrats de requête simulés ; les droits/RLS et réponses réelles doivent être validés en local avec votre compte avant publication. Aucun mail, événement, import ni dossier réel n'a été créé pendant les tests.
