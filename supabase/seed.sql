insert into public.properties (
  legacy_id, category, transaction, title, city, property_type, surface,
  rent, deposit, fees, charges, description, images, dpe_url, ges_url,
  status, visible
) values
(
  1, 'location', 'location', 'Maison avec jardin', 'St Urbain', 'Maison', 89.71,
  550, 550, 225, 100,
  $description$Située à Saint-Urbain, cette maison de village d’environ 89,71 m² habitables propose une organisation fonctionnelle et des volumes agréables. Au rez-de-chaussée : entrée, cuisine, salon/séjour lumineux avec insert à bois, salle d’eau et WC indépendant. À l’étage : deux chambres et un palier pouvant accueillir un espace bureau. Terrasse, jardin clos et dépendance.$description$,
  '["https://res.cloudinary.com/dirrz1kiw/image/upload/v1772169157/CUISINE_EQUIPEE.jpg_ejgahz.avif","https://res.cloudinary.com/dirrz1kiw/image/upload/v1772169158/SALON.jpg_cyvi9v.avif","https://res.cloudinary.com/dirrz1kiw/image/upload/v1772169171/CHBRE.jpg_luc2t1.avif","https://res.cloudinary.com/dirrz1kiw/image/upload/v1772169158/CHBRE2.jpg_n0gmlx.avif","https://res.cloudinary.com/dirrz1kiw/image/upload/v1772169169/TERRASSE.jpg_pt1awj.avif","https://res.cloudinary.com/dirrz1kiw/image/upload/v1772169157/EXT.jpg_qvmacl.avif","https://res.cloudinary.com/dirrz1kiw/image/upload/v1772169157/EXTERIEUR_PAL.jpg_wbb0sy.avif"]'::jsonb,
  'https://res.cloudinary.com/dirrz1kiw/image/upload/v1772169169/2021DPEc168GESc20outilsimmo_PNG.png-2_tfom6i.avif',
  'https://res.cloudinary.com/dirrz1kiw/image/upload/v1772169168/2021GESc20outilsimmo_PNG.png-2_jvyydf.avif',
  'disponible', true
),
(
  2, 'location', 'location', 'Duplex', 'Joinville', 'Appartement', 135,
  550, 550, 275, 0,
  $description$Dans un quartier agréable, proche de tous les commerces, appartement de 135 m² habitables. Au rez-de-chaussée : entrée pouvant faire office de bureau, vaste cuisine équipée, salon/séjour lumineux, salle d’eau et WC. À l’étage : trois grandes chambres dont une avec point d’eau et une buanderie. Au niveau inférieur : chaufferie, ateliers, cave et cellier. Stationnement devant l’appartement.$description$,
  '["https://res.cloudinary.com/dirrz1kiw/image/upload/v1772175793/32dda856da7172a609882a62a812a35cd955d8ea.jpg_vi79s9.avif","https://res.cloudinary.com/dirrz1kiw/image/upload/v1772175775/sdb_revisitee.jpg_fxvblh.avif","https://res.cloudinary.com/dirrz1kiw/image/upload/v1772175768/cuisine_r%C3%A9nov%C3%A9e.jpg_syvupu.avif","https://res.cloudinary.com/dirrz1kiw/image/upload/v1772175768/07ee7536695b0d4a4f3a6480111c96008dc60199.jpg_fuvnrj.avif"]'::jsonb,
  'https://res.cloudinary.com/dirrz1kiw/image/upload/v1772175791/DPE_en_JPEG.jpg_shl3vk.avif',
  'https://res.cloudinary.com/dirrz1kiw/image/upload/v1772175792/GES_EN_JPEG.jpg_zmc5h7.avif',
  'disponible', true
)
on conflict (category, legacy_id) where legacy_id is not null do update set
  title = excluded.title,
  city = excluded.city,
  property_type = excluded.property_type,
  surface = excluded.surface,
  rent = excluded.rent,
  deposit = excluded.deposit,
  fees = excluded.fees,
  charges = excluded.charges,
  description = excluded.description,
  images = excluded.images,
  dpe_url = excluded.dpe_url,
  ges_url = excluded.ges_url,
  status = excluded.status,
  visible = excluded.visible;

