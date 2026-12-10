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
  // Brightened & living visuals anchored on the real venue interior
  barCounterPeopleLiving: '/src/assets/images/bar_counter_people_living_1796924204030.jpg',
  diningHallLivingBright: '/src/assets/images/dining_hall_living_bright_1796924204399.jpg',
  chessTableValuable: '/src/assets/images/chess_table_valuable_1796924205588.jpg',
  espressoBarBright: '/src/assets/images/espresso_bar_bright_1796924205774.jpg',
  anilPortraitShining: '/src/assets/images/anil_portrait_shining_1796924205864.jpg',

  // Additional living & terrace scenes
  heroLivingHall: '/src/assets/images/dining_hall_living_bright_1796924204399.jpg',
  tapasCounterLiving: '/src/assets/images/tapas_counter_living_1796922564246.jpg',
  tapasPlatterCloseup: '/src/assets/images/tapas_platter_closeup_1796922564983.jpg',
  summerTerrace: '/src/assets/images/summer_terrace_paris_1796922567938.jpg',

  // Original raw smartphone photos uploaded by Anil (used in Before/After comparison)
  realBarEspresso: '/assets/aistudio/WhatsApp_Image_2026-12-10_at_16.41.03_fca98202.jpeg',
  realBarTaps: '/assets/aistudio/WhatsApp_Image_2026-12-10_at_16.41.19_a77d5970.jpeg',
  realDiningRoom: '/assets/aistudio/WhatsApp_Image_2026-12-10_at_16.41.35_53fb429c.jpeg',
  realChessWindow: '/assets/aistudio/WhatsApp_Image_2026-12-10_at_16.41.50_2ef15180.jpeg',
  realAnilRaw: '/assets/aistudio/WhatsApp_Image_2026-12-10_at_16.36.38_4ba9f32c.jpeg',

  // Brightened fast-start H.264 polished videos
  livingAmbianceVideo: '/assets/aistudio/lepost-living-ambiance.mp4',
  realTourVideo: '/assets/aistudio/lepost-tour-polished.mp4',

  // Real food photos
  tartare: '/src/assets/images/tartare_polished_1796917156601.jpg',
  fishChips: '/src/assets/images/fish_chips_polished_1796917158936.jpg',
  fondant: '/assets/aistudio/WhatsApp_Image_2026-12-02_at_13.42.14_7793b166.jpeg',
  mousseCitron: '/assets/aistudio/WhatsApp_Image_2026-12-09_at_14.03.26_b88cf50e.jpeg',
  omelette: '/assets/aistudio/WhatsApp_Image_2026-12-09_at_13.29.46_7b9ac221.jpeg',
} as const;

export interface GalleryPhotoItem {
  id: string;
  src: string;
  originalRawSrc?: string;
  title: string;
  meta: string;
  caption: string;
  needsCanvasPolish: boolean;
  defaultPreset?: 'bistro' | 'espresso' | 'daylight';
}

export const VENUE_GALLERY_PHOTOS: GalleryPhotoItem[] = [
  {
    id: 'comptoir-convives-reel',
    src: VENUE_IMAGES.barCounterPeopleLiving,
    originalRawSrc: VENUE_IMAGES.realBarTaps,
    title: 'Convives & Tapas devant le comptoir',
    meta: 'Photo réelle sublimée · Tireuses Gallia/Ypra & cocktail Le Florale',
    caption: 'Nos clients réunis devant le comptoir inox autour des planches de tapas et pressions fraîches.',
    needsCanvasPolish: false,
  },
  {
    id: 'soiree-salle-karaoke',
    src: VENUE_IMAGES.diningHallLivingBright,
    originalRawSrc: VENUE_IMAGES.realDiningRoom,
    title: 'Karaoké convivial en salle (40 places)',
    meta: 'Restaurant & Scène ouverte · Aucune box fermée',
    caption: 'On dîne, on trinque et on chante tous ensemble dans la salle lumineuse de 40 couverts.',
    needsCanvasPolish: false,
  },
  {
    id: 'table-echecs-precieuse',
    src: VENUE_IMAGES.chessTableValuable,
    originalRawSrc: VENUE_IMAGES.realChessWindow,
    title: 'La Table d’Échecs côté verrière',
    meta: '24 Rue de Vouillé · Photo réelle mise en valeur',
    caption: 'Notre table bois avec jeu d’échecs à disposition : café espresso, olives tapas et partie entre amis.',
    needsCanvasPolish: false,
  },
  {
    id: 'anil-comptoir-rayonnant',
    src: VENUE_IMAGES.anilPortraitShining,
    originalRawSrc: VENUE_IMAGES.realAnilRaw,
    title: 'Anil rayonnant derrière son bar',
    meta: 'Portrait réel restauré · Machine Conti & sirops Monin',
    caption: 'Anil vous accueille chaleureusement au 24 Rue de Vouillé, du café du matin au dernier refrain.',
    needsCanvasPolish: false,
  },
  {
    id: 'comptoir-espresso-lumineux',
    src: VENUE_IMAGES.espressoBarBright,
    originalRawSrc: VENUE_IMAGES.realBarEspresso,
    title: 'Comptoir Espresso & Tapas maison',
    meta: 'Photo réelle éclaircie · Voile corrigé & netteté studio',
    caption: 'Machine espresso rutilante, bouteilles Monin et assiettes de croquettes et charcuterie au bar.',
    needsCanvasPolish: false,
  },
  {
    id: 'terrasse-ete-vouille',
    src: VENUE_IMAGES.summerTerrace,
    title: 'La Terrasse d’Été · 10 places',
    meta: '24 Rue de Vouillé · Beaux jours & apéro en plein air',
    caption: '4 tables bistro côté rue pour profiter d’un Spritz, d’une pinte ou de tapas aux beaux jours.',
    needsCanvasPolish: false,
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
      '1 cocktail signature « Le Florale » ou pinte Gallia / Ypra',
      'Tapas à partager (croquettes jambon-fromage, bravas & olives)',
      'Accès libre au karaoké directement dans la salle principale (40 places)',
    ],
  },
  {
    id: 'diner_karaoke',
    title: 'Dîner Brasserie & Scène',
    tagline: 'Manger maison à table puis chanter entre amis à Paris 15e',
    priceLabel: '29€ / pers.',
    pricePerPerson: 29,
    durationLabel: 'Plat + Dessert + Chant',
    spaceType: 'salle_karaoke',
    highlights: [
      'Plat brasserie maison au choix (Steak Tartare, Fish & Chips…)',
      'Dessert maison (Fondant chocolat ou Mousse citron vert)',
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
      'Tapas d’accueil + plat brasserie + 2 consommations par invité',
      'Fondant au chocolat servi avec bougies et shot offert par Anil',
      'Dédicace musicale et micro ouvert pour souffler les bougies en chanson',
    ],
  },
  {
    id: 'terrasse_ete',
    title: 'Apéro & Tapas en Terrasse',
    tagline: 'Aux beaux jours : 10 places en terrasse sur Rue de Vouillé',
    priceLabel: 'À la carte · dès 15€',
    pricePerPerson: 15,
    durationLabel: 'Terrasse 10 places',
    spaceType: 'terrasse_ete',
    highlights: [
      '4 tables bistro en extérieur (jusqu’à 10 personnes en été)',
      'Tapas chaudes au comptoir, Spritz & bières pression bien fraîches',
      'Accès immédiat à la salle intérieure & jeu d’échecs',
    ],
  },
];

export interface DishItem {
  id: string;
  name: string;
  category: 'tapas' | 'plats' | 'desserts' | 'cocktails';
  price: number;
  description: string;
  image?: string;
  needsCanvasPolish?: boolean;
  note: string;
}

export const MENU_ITEMS: DishItem[] = [
  {
    id: 'assiette-tapas-comptoir',
    name: 'Planche & Tapas du Comptoir à Partager',
    category: 'tapas',
    price: 16,
    description:
      'Croquettes jambon-fromage dorées, calamars croustillants, patatas bravas sauce maison, charcuterie fine, comté affiné et pain grillé.',
    image: VENUE_IMAGES.espressoBarBright,
    note: 'Tapas maison · Servi au bar ou à table',
  },
  {
    id: 'trio-croquettes-bravas',
    name: 'Assiette Tapas Croquettes, Bruschetta & Bravas',
    category: 'tapas',
    price: 13,
    description:
      'Croquettes jambon-fromage de la carte ardoise, bruschettas burrata & tomates rôties, pommes bravas et olives marinées.',
    image: VENUE_IMAGES.tapasPlatterCloseup,
    note: 'À l’ardoise · Idéal entre deux chansons',
  },
  {
    id: 'tartare-maison',
    name: 'Steak Tartare Tradition & Frites',
    category: 'plats',
    price: 18,
    description:
      'Bœuf charolais préparé à la minute, jaune d’œuf fermier, câpres, moutarde à l’ancienne, frites dorées et salade croquante.',
    image: VENUE_IMAGES.tartare,
    note: 'Classique d’Anil · Fait minute',
  },
  {
    id: 'fish-and-chips',
    name: 'Fish & Chips Croustillant',
    category: 'plats',
    price: 17,
    description:
      'Filet de cabillaud pané maison ultra-croustillant, citron frais, sauce tartare maison, frites chaudes et mesclun.',
    image: VENUE_IMAGES.fishChips,
    note: 'Best-seller soirée · Frites maison',
  },
  {
    id: 'omelette-paysanne',
    name: 'Omelette Fermière & Salade du Marché',
    category: 'plats',
    price: 14,
    description:
      'Œufs plein air baveux à la française, tomates fraîches, oignons rouges croquants et vinaigrette balsamique.',
    image: VENUE_IMAGES.omelette,
    needsCanvasPolish: true,
    note: 'Léger & généreux · Végétarien',
  },
  {
    id: 'fondant-chocolat',
    name: 'Fondant Chocolat Noir & Coulis Framboise',
    category: 'desserts',
    price: 8,
    description:
      'Cœur tiède fondant au chocolat noir 70 %, servi sur son trait de coulis de fruits rouges acidulé.',
    image: VENUE_IMAGES.fondant,
    needsCanvasPolish: true,
    note: 'Cuit à la commande · Idéal anniversaire',
  },
  {
    id: 'mousse-citron',
    name: 'Mousse Citron Vert & Chantilly Maison',
    category: 'desserts',
    price: 8,
    description:
      'Mousse aérienne infusée aux zestes de citron vert frais, crème fouettée légère et coulis de baies.',
    image: VENUE_IMAGES.mousseCitron,
    needsCanvasPolish: true,
    note: 'Frais & acidulé · Fait maison',
  },
  {
    id: 'cocktail-le-florale',
    name: 'Cocktail du Moment : Le Florale',
    category: 'cocktails',
    price: 11,
    description:
      'Gin botanique, sirop de basilic frais, sirop de rose, tonic pétillant et blanc d’œuf monté en mousse soyeuse.',
    image: VENUE_IMAGES.barCounterPeopleLiving,
    note: 'À l’ardoise du comptoir · Happy Hour 18h–20h',
  },
  {
    id: 'pression-gallia-ypra',
    name: 'Pinte Pression : Gallia Paris ou Ypra Tripel',
    category: 'cocktails',
    price: 8,
    description:
      'Bière artisanale parisienne Gallia ou Ypra Hoppy Tripel servie bien fraîche au comptoir, en salle ou devant la partie d’échecs.',
    image: VENUE_IMAGES.chessTableValuable,
    note: 'À la pression · Pinte 50 cl',
  },
];

export const POS_QUICK_ITEMS = [
  { name: 'Planche Tapas Comptoir', price: 16 },
  { name: 'Croquettes & Bravas', price: 13 },
  { name: 'Cocktail Le Florale', price: 11 },
  { name: 'Pinte Gallia / Ypra', price: 8 },
  { name: 'Tartare & Frites', price: 18 },
  { name: 'Fish & Chips', price: 17 },
  { name: 'Fondant Chocolat', price: 8 },
  { name: 'Café Espresso Conti', price: 3 },
];

export const REEL_SCENES = [
  {
    id: 'scene-1',
    image: VENUE_IMAGES.barCounterPeopleLiving,
    caption: 'Convives devant le comptoir · Bières Gallia/Ypra, cocktails & tapas chaudes',
    title: 'Ambiance au comptoir · 24 Rue de Vouillé',
  },
  {
    id: 'scene-2',
    image: VENUE_IMAGES.diningHallLivingBright,
    caption: 'Salle principale 40 places · Dîner & karaoké sans box fermée',
    title: 'Manger, partager et chanter ensemble en salle',
  },
  {
    id: 'scene-3',
    image: VENUE_IMAGES.chessTableValuable,
    caption: 'Coin échecs côté verrière · Cafés, tapas et parties conviviales',
    title: 'La table d’échecs & terrasse d’été 10 places',
  },
];
