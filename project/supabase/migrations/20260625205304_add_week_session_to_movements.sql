/*
# Ajout semaine et type de séance aux mouvements

Ajoute deux colonnes à la table `movements` pour enregistrer
lors d'une perception :
- `week_number` : numéro de semaine ISO (1-53) pour laquelle le matériel est perçu
- `week_year`   : année correspondant à cette semaine (pour éviter ambiguïté en début/fin d'année)
- `session_type`: libellé libre du type de séance (ex: "Paraclub de l'Esclaverie", "Mimizan")
*/

ALTER TABLE movements
  ADD COLUMN IF NOT EXISTS week_number integer,
  ADD COLUMN IF NOT EXISTS week_year   integer,
  ADD COLUMN IF NOT EXISTS session_type text;
