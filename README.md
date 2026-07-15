# Valimmo

Site immobilier statique publié sur GitHub Pages, avec données et administration sécurisée fournies par Supabase.

## Mise en service

1. Créer un projet sur [Supabase](https://supabase.com/).
2. Dans **SQL Editor**, exécuter `supabase/schema.sql`, puis `supabase/seed.sql`.
3. Dans **Authentication > Users**, créer l’utilisateur administrateur. L’inscription publique doit rester désactivée.
4. Dans **Project Settings > API**, copier l’URL du projet et la clé publique `anon`.
5. Renseigner ces deux valeurs dans `js/config.js`.
6. Publier le dépôt sur GitHub Pages, puis ouvrir `/admin/`.

La clé `anon` est conçue pour être publique. Les opérations sensibles sont protégées par l’authentification et les règles RLS. Ne jamais placer la clé `service_role` dans ce dépôt.

## Administration

- création, modification et suppression des biens ;
- locations, ventes et commerces ;
- publication, masquage et statuts ;
- téléversement des photos, DPE et GES ;
- deux locations existantes importées par le script d’initialisation.

## Développement local

Les modules JavaScript nécessitent un serveur HTTP local :

```sh
python3 -m http.server 8080
```

Puis ouvrir `http://localhost:8080/`.
