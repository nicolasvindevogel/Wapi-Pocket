# WAPI POCKET V5.04

Cette version améliore le traitement mobile des factures fournisseurs.

- La copropriété déjà liée est affichée sous forme de fiche lisible. Le sélecteur reste accessible avec **Modifier**.
- Après une analyse Gemini, un rapprochement unique et suffisamment fiable sur le nom ou l'adresse peut préremplir la copropriété du brouillon.
- Les recherches OptiPro affichent des propositions tactiles pendant la frappe. Par exemple, `eau` fait remonter les comptes dont le numéro ou le libellé contient ce terme, comme **EAU PARTIES COMMUNES** lorsqu'il existe dans le catalogue de la copropriété.
- La validation humaine et la confirmation explicite avant l'envoi OptiPro sont conservées.

## Vérifications

- Syntaxe contrôlée sur tous les fichiers JavaScript avec `node --check`.
- Version des ressources et cache applicatif portés à V5.04.
- Aucun appel Gemini réel ni envoi OptiPro n'a été exécuté pendant la vérification locale.
