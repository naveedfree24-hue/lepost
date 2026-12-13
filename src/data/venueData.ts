import type { PackageOffer } from '../types';

export const VENUE_ADDRESS = {
  street: '24 Rue de Vouillé',
  postalCode: '75015',
  city: 'Paris',
  full: '24 Rue de Vouillé, 75015 Paris',
  metro: 'Métro Convention (L12) · Plaisance (L13)',
  googleMapsUrl:
    'https://www.google.com/maps/search/?api=1&query=24+Rue+de+Vouill%C3%A9,+75015+Paris',
  googleMapsEmbedUrl:
    'https://maps.google.com/maps?q=24%20Rue%20de%20Vouill%C3%A9,%2075015%20Paris&t=&z=16&ie=UTF8&iwloc=&output=embed',
} as const;

export const VENUE_CAPACITY = {
  mainHallSeats: 40,
  summerTerraceSeats: 10,
  totalSummerSeats: 50,
} as const;

export const VENUE_IMAGES = {
  // Bright living interior visuals anchored on the actual venue (zero old WhatsApp photos)
  barCounterPeopleLiving: '/src/assets/images/bar_counter_people_living_1796924204030.jpg',
  diningHallLivingBright: '/src/assets/images/dining_hall_living_bright_1796924204399.jpg',
  chessTableValuable: '/src/assets/images/chess_table_valuable_1796924205588.jpg',
  espressoBarBright: '/src/assets/images/espresso_bar_bright_1796924205774.jpg',
  anilPortraitShining: '/src/assets/images/anil_portrait_shining_1796924205864.jpg',

  heroLivingHall: '/src/assets/images/dining_hall_living_bright_1796924204399.jpg',
  tapasCounterLiving: '/src/assets/images/tapas_counter_living_1796922564246.jpg',
  tapasPlatterCloseup: '/src/assets/images/tapas_platter_closeup_1796922564983.jpg',
  summerTerrace: '/src/assets/images/summer_terrace_paris_1796922567938.jpg',

  // Single bright 16:9 living ambiance video (Visite réelle removed)
  livingAmbianceVideo: '/assets/aistudio/lepost-living-ambiance.mp4',

  // Realistic food, pastry & bar photography (every single menu dish has its own dedicated photo)
  croqueMadame: '/src/assets/images/menu_croque_madame_monsieur_1797151824620.jpg',
  croqueMonsieurOnly: '/src/assets/images/menu_croque_monsieur_only_1797152231213.jpg',
  tartineSalade: '/src/assets/images/menu_tartine_salade_1797151827842.jpg',
  tartineJambonComte: '/src/assets/images/menu_tartine_jambon_comte_1797152229726.jpg',
  oeufsMayonnaise: '/src/assets/images/menu_oeufs_mayonnaise_1797152230954.jpg',
  camembertPetitsPlats: '/src/assets/images/menu_camembert_roti_petits_plats_1797151827071.jpg',
  omeletteSalade: '/src/assets/images/menu_omelette_salade_1797151826878.jpg',
  fondantChocolat: '/src/assets/images/menu_fondant_chocolat_1797151826449.jpg',
  cremeBrulee: '/src/assets/images/menu_creme_brulee_1797152230751.jpg',
  plancheMixte: '/src/assets/images/menu_planche_mixte_1797151826601.jpg',
  tartare: '/src/assets/images/tartare_polished_1796917156601.jpg',
  fishChips: '/src/assets/images/fish_chips_polished_1796917158936.jpg',
  cocktailLeFlorale: '/src/assets/images/menu_cocktail_le_florale_1797152229741.jpg',
  bierePressionBar: '/src/assets/images/menu_biere_pression_bar_1797152231170.jpg',
} as const;

export interface GalleryPhotoItem {
  id: string;
  src: string;
  title: string;
  meta: string;
  caption: string;
}

export const VENUE_GALLERY_PHOTOS: GalleryPhotoItem[] = [
  {
    id: 'comptoir-convives-reel',
    src: VENUE_IMAGES.barCounterPeopleLiving,
    title: 'Convives & Tapas devant le comptoir',
    meta: 'Comptoir inox · Pressions artisanales & cocktail Le Florale',
    caption: 'Nos clients réunis devant le comptoir autour des planches, croques et pressions fraîches.',
  },
  {
    id: 'soiree-salle-karaoke',
    src: VENUE_IMAGES.diningHallLivingBright,
    title: 'Karaoké convivial en salle (40 places)',
    meta: 'Restaurant & Scène ouverte · Aucune box fermée',
    caption: 'On dîne, on trinque et on chante tous ensemble dans la salle lumineuse de 40 couverts.',
  },
  {
    id: 'table-echecs-precieuse',
    src: VENUE_IMAGES.chessTableValuable,
    title: 'La Table d’Échecs côté verrière',
    meta: '24 Rue de Vouillé · Échiquier en libre accès',
    caption: 'Notre table bois avec jeu d’échecs à disposition : café espresso, tapas et partie entre amis.',
  },
  {
    id: 'anil-comptoir-rayonnant',
    src: VENUE_IMAGES.anilPortraitShining,
    title: 'Anil derrière son bar',
    meta: 'Accueil chaleureux · Machine Conti & sirops Monin',
    caption: 'Anil vous accueille au 24 Rue de Vouillé, du café du matin au dernier refrain.',
  },
  {
    id: 'comptoir-espresso-lumineux',
    src: VENUE_IMAGES.espressoBarBright,
    title: 'Comptoir Espresso & Petits plats chauds',
    meta: 'Croquettes, planches & espresso Conti',
    caption: 'Machine espresso Conti, bouteilles Monin et assiettes préparées minute au bar.',
  },
  {
    id: 'terrasse-ete-vouille',
    src: VENUE_IMAGES.summerTerrace,
    title: 'La Terrasse d’Été · 10 places',
    meta: '24 Rue de Vouillé · Beaux jours & déjeuner au soleil',
    caption: '4 tables bistro côté rue pour profiter d’une tartine salade, d’un croque ou d’un verre.',
  },
];

export const PACKAGE_OFFERS: PackageOffer[] = [
  {
    id: 'afterwork',
    title: 'Afterwork Tapas & Karaoké',
    tagline: 'Idéal dès 18h devant le comptoir ou en salle (sans supplément micro)',
    priceLabel: '19€ / pers.',
    pricePerPerson: 19,
    durationLabel: 'Apéro + micro ouvert',
    spaceType: 'salle_karaoke',
    recommended: true,
    highlights: [
      '1 cocktail signature « Le Florale » ou pinte pression artisanale (50 cl)',
      'Planches mixtes, croquettes ou camembert rôti à partager',
      'Accès libre au karaoké directement dans la salle principale (40 places)',
    ],
  },
  {
    id: 'diner_karaoke',
    title: 'Dîner Brasserie & Scène',
    tagline: 'Croque-Madame, Tartine Salade ou Tartare puis karaoké entre amis',
    priceLabel: '29€ / pers.',
    pricePerPerson: 29,
    durationLabel: 'Plat + Dessert + Chant',
    spaceType: 'salle_karaoke',
    highlights: [
      'Plat au choix (Croque-Madame, Tartine chèvre & salade, Tartare ou Fish & Chips)',
      'Dessert maison au choix (Fondant au chocolat & glace vanille ou Crème brûlée)',
      'Votre table réservée toute la soirée face au comptoir & karaoké',
    ],
  },
  {
    id: 'anniversaire',
    title: 'Formule Anniversaire en Salle',
    tagline: 'Grandes tablées festives jusqu’à 40 personnes en salle',
    priceLabel: '35€ / pers.',
    pricePerPerson: 35,
    durationLabel: 'Menu complet + fête',
    spaceType: 'salle_karaoke',
    highlights: [
      'Planches & tapas d’accueil + plat au choix + 2 consommations par invité',
      'Fondant au chocolat servi avec bougies et shot offert par Anil',
      'Dédicace musicale et micro ouvert pour souffler les bougies en chanson',
    ],
  },
  {
    id: 'terrasse_ete',
    title: 'Déjeuner & Apéro en Terrasse',
    tagline: 'Aux beaux jours : 10 places en terrasse sur Rue de Vouillé',
    priceLabel: 'À la carte · dès 13€',
    pricePerPerson: 13,
    durationLabel: 'Terrasse 10 places',
    spaceType: 'terrasse_ete',
    highlights: [
      '4 tables bistro en extérieur (jusqu’à 10 personnes en été)',
      'Tartines avec salade, Croque-Monsieur, cocktails & pressions fraîches',
      'Accès immédiat à la salle intérieure & jeu d’échecs',
    ],
  },
];

export type MenuCategory = 'croques_tartines' | 'petits_plats' | 'plats' | 'desserts_bar';

export interface DishItem {
  id: string;
  name: string;
  category: MenuCategory;
  price: number;
  description: string;
  image: string;
  note: string;
  prepTime?: string;
}

export const MENU_ITEMS: DishItem[] = [
  {
    id: 'croque-madame',
    name: 'Croque-Madame Gratiné & Salade',
    category: 'croques_tartines',
    price: 14,
    description:
      'Pain de mie artisanal doré au four, jambon blanc de Paris, comté fondu, béchamel maison, œuf fermier au plat, salade verte et frites bistro.',
    image: VENUE_IMAGES.croqueMadame,
    note: 'Avec œuf au plat, frites & salade · Incontournable',
    prepTime: 'Prêt en 10 min',
  },
  {
    id: 'croque-monsieur',
    name: 'Croque-Monsieur Tradition & Salade',
    category: 'croques_tartines',
    price: 12,
    description:
      'Le vrai croque parisien sans œuf, gratiné au comté affiné et jambon blanc supérieur, coupé en deux et servi avec salade verte et moutarde de Dijon.',
    image: VENUE_IMAGES.croqueMonsieurOnly,
    note: 'Classique gratiné au four · Servi avec salade',
    prepTime: 'Prêt en 8 min',
  },
  {
    id: 'tartine-chevre-salade',
    name: 'Tartine Chèvre Chaud, Miel & Tomates Rôties',
    category: 'croques_tartines',
    price: 13,
    description:
      'Généreuses tranches de pain de campagne grillées, fromage de chèvre chaud gratiné au thym et miel de fleurs, tomates cerises rôties et salade verte assaisonnée.',
    image: VENUE_IMAGES.tartineSalade,
    note: 'Servi avec salade verte · Végétarien',
    prepTime: 'Prêt en 8 min',
  },
  {
    id: 'oeufs-mayo',
    name: 'Œufs Mayonnaise Tradition du Comptoir',
    category: 'petits_plats',
    price: 7,
    description:
      'Œufs fermiers cuits à point, mayonnaise maison montée à la moutarde, ciboulette ciselée, pointe de paprika et tranches de baguette fraîche.',
    image: VENUE_IMAGES.oeufsMayonnaise,
    note: 'Entrée / Petit plat bistro · Rapide',
    prepTime: 'Prêt en 4 min',
  },
  {
    id: 'camembert-roti',
    name: 'Camembert Rôti au Romarin & Pain Grillé',
    category: 'petits_plats',
    price: 15,
    description:
      'Camembert entier passé au four dans sa boîte, filet de miel, romarin frais et mouillettes de baguette toastées — facile et gourmand à partager.',
    image: VENUE_IMAGES.camembertPetitsPlats,
    note: 'Petit plat chaud · Idéal à 2 ou 3',
    prepTime: 'Prêt en 12 min',
  },
  {
    id: 'planche-mixte',
    name: 'Planche Mixte Charcuterie & Fromages',
    category: 'petits_plats',
    price: 18,
    description:
      'Rosette, jambon de pays, comté affiné 18 mois, brie fondant, cornichons croquants, olives marinées et corbeille de baguette fraîche.',
    image: VENUE_IMAGES.plancheMixte,
    note: 'À partager au bar ou en salle',
    prepTime: 'Prêt en 5 min',
  },
  {
    id: 'tartine-jambon-comte',
    name: 'Tartine Campagne Jambon Cru & Comté',
    category: 'croques_tartines',
    price: 14,
    description:
      'Grande tranche de pain au levain toasté, chiffonnade de jambon sec affiné, copeaux de comté, tomates confites au thym et bol de salade verte.',
    image: VENUE_IMAGES.tartineJambonComte,
    note: 'Servi avec bol de salade · Fait minute',
    prepTime: 'Prêt en 7 min',
  },
  {
    id: 'croquettes-bravas',
    name: 'Tapas Croquettes Jambon-Fromage & Bravas',
    category: 'petits_plats',
    price: 12,
    description:
      'Assiette chaude servie au comptoir : croquettes dorées jambon-fromage, patatas bravas croustillantes et sauce maison.',
    image: VENUE_IMAGES.tapasPlatterCloseup,
    note: 'Tapas maison · Sans attente',
    prepTime: 'Prêt en 8 min',
  },
  {
    id: 'omelette-salade',
    name: 'Omelette Fermière Emmental & Salade Verte',
    category: 'plats',
    price: 13,
    description:
      'Omelette baveuse aux œufs plein air, emmental fondant et ciboulette fraîche, servie avec sa salade verte et tomates cerises.',
    image: VENUE_IMAGES.omeletteSalade,
    note: 'Servi avec salade verte · Végétarien',
    prepTime: 'Prêt en 7 min',
  },
  {
    id: 'tartare-maison',
    name: 'Steak Tartare Tradition & Frites Bistro',
    category: 'plats',
    price: 18,
    description:
      'Bœuf charolais préparé à la minute, jaune d’œuf fermier, câpres, moutarde à l’ancienne, frites dorées et salade verte.',
    image: VENUE_IMAGES.tartare,
    note: 'Classique d’Anil · Fait minute',
    prepTime: 'Prêt en 10 min',
  },
  {
    id: 'fish-and-chips',
    name: 'Fish & Chips Croustillant & Sauce Tartare',
    category: 'plats',
    price: 17,
    description:
      'Filet de cabillaud pané maison ultra-croustillant, citron frais, sauce tartare maison, frites chaudes et salade.',
    image: VENUE_IMAGES.fishChips,
    note: 'Best-seller soirée · Frites maison',
    prepTime: 'Prêt en 12 min',
  },
  {
    id: 'fondant-chocolat',
    name: 'Fondant Chocolat Noir & Glace Vanille',
    category: 'desserts_bar',
    price: 8,
    description:
      'Cœur tiède coulant au chocolat noir 70 %, servi avec son trait de coulis de framboise et sa quenelle de glace vanille.',
    image: VENUE_IMAGES.fondantChocolat,
    note: 'Dessert maison · Idéal anniversaire',
    prepTime: 'Prêt en 10 min',
  },
  {
    id: 'creme-brulee',
    name: 'Crème Brûlée à la Vanille Bourbon',
    category: 'desserts_bar',
    price: 8,
    description:
      'Crème onctueuse infusée à la vanille bourbon, cassonade caramélisée au chalumeau à la commande, framboise fraîche et feuille de menthe.',
    image: VENUE_IMAGES.cremeBrulee,
    note: 'Dessert classique · Caramélisée minute',
    prepTime: 'Prêt en 5 min',
  },
  {
    id: 'cocktail-le-florale',
    name: 'Cocktail du Moment : « Le Florale »',
    category: 'desserts_bar',
    price: 11,
    description:
      'Gin botanique, sirop de basilic frais, bouton de rose, tonic pétillant et mousse soyeuse — préparé devant vous sur le comptoir.',
    image: VENUE_IMAGES.cocktailLeFlorale,
    note: 'À l’ardoise · Happy Hour 18h–20h',
    prepTime: 'Service bar',
  },
  {
    id: 'pression-gallia-ypra',
    name: 'Pinte Pression Artisanale Parisienne (50 cl)',
    category: 'desserts_bar',
    price: 8,
    description:
      'Bière artisanale parisienne (La Parisienne Pale Ale, Gallia ou Ypra) tirée à la pression bien fraîche au comptoir, en salle ou en terrasse.',
    image: VENUE_IMAGES.bierePressionBar,
    note: 'Pinte 50 cl · Pression fraîche',
    prepTime: 'Service bar',
  },
];

export const POS_QUICK_ITEMS = [
  { name: 'Croque-Madame & Salade', price: 14 },
  { name: 'Croque-Monsieur & Salade', price: 12 },
  { name: 'Tartine Chèvre & Salade', price: 13 },
  { name: 'Tartine Jambon & Comté', price: 14 },
  { name: 'Œufs Mayonnaise', price: 7 },
  { name: 'Camembert Rôti', price: 15 },
  { name: 'Planche Mixte', price: 18 },
  { name: 'Cocktail Le Florale', price: 11 },
  { name: 'Pinte Pression (50 cl)', price: 8 },
  { name: 'Fondant Chocolat', price: 8 },
  { name: 'Crème Brûlée Vanille', price: 8 },
];

export const REEL_SCENES = [
  {
    id: 'scene-1',
    image: VENUE_IMAGES.barCounterPeopleLiving,
    caption: 'Convives devant le comptoir · Bières Gallia/Ypra, cocktails & planches mixtes',
    title: 'Ambiance au comptoir · 24 Rue de Vouillé',
  },
  {
    id: 'scene-2',
    image: VENUE_IMAGES.diningHallLivingBright,
    caption: 'Salle principale 40 places · Croques, tartines & karaoké sans box fermée',
    title: 'Manger, partager et chanter ensemble en salle',
  },
  {
    id: 'scene-3',
    image: VENUE_IMAGES.chessTableValuable,
    caption: 'Coin échecs côté verrière · Cafés, petits plats et parties conviviales',
    title: 'La table d’échecs & terrasse d’été 10 places',
  },
];
