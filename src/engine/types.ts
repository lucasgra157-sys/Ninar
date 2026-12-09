export type SceneKey =
  | 'floresta'
  | 'praia'
  | 'neve'
  | 'aurora'
  | 'crepusculo'
  | 'outono'
  | 'jardim'
  | 'castelo'
  | 'deserto'
  | 'nuvens'
  | 'sakura'
  | 'submarino'
  | 'pantano'
  | 'espaco'
  | 'cogumelos'
  | 'biblioteca';

export type CreatureSpecies =
  | 'unicornio'
  | 'dragao'
  | 'fenix'
  | 'raposa'
  | 'cervo'
  | 'coruja'
  | 'lobo'
  | 'baleia'
  | 'centauro'
  | 'fada'
  | 'baku'
  | 'duende'
  | 'ciclope'
  | 'pegaso'
  | 'grifo'
  | 'quimera'
  | 'songbloom'
  | 'banshee';

export type CompanionKey =
  | 'nenhum'
  | 'vagalume'
  | 'corujinha'
  | 'dragaozinho'
  | 'raposinha'
  | 'borboletas';

export type LayoutKey = 'l' | 'p' | 'q';
export type QualityKey = 'leve' | 'padrao' | 'alta';

export interface ScenePalette {
  sky1: string;
  sky2: string;
  moon: string;
  moonglow: string;
  cons: string;
  mtn1: string;
  mtn2: string;
  for1: string;
  for2: string;
  hill1: string;
  hill2: string;
  fl1: string;
  fl2: string;
  fl3: string;
  front: string;
  front2: string;
  star: string;
  paper: string;
  sea: string;
  wood: string;
  sand1: string;
  sand2: string;
  sand3: string;
  cloud1: string;
  cloud2: string;
  wall: string;
  roof: string;
  win: string;
  leaf1: string;
  leaf2: string;
  leaf3: string;
  petal: string;
  mist: string;
}

export interface SceneConfig {
  mountains: 'rock' | 'snow' | 'mesa' | 'planets' | 'reef' | null;
  mid:
    | 'pine'
    | 'sea'
    | 'round'
    | 'hedge'
    | 'castle'
    | 'dunes'
    | 'cloudbank'
    | 'sakura'
    | 'coral'
    | 'lagoon'
    | 'nebula'
    | 'mushrooms'
    | 'library';
  ground: 'hills' | 'dunes' | 'clouds' | 'water' | 'nebula' | 'terrace';
  front: 'bush' | 'cactus' | 'pine' | 'cloud' | 'flowers' | 'sakura' | 'coral' | 'willow' | 'mushrooms' | 'arches';
  weather: 'snow' | 'sparkle' | 'leaves' | 'petals' | 'mist' | 'sand' | 'bubbles' | 'spores' | 'lanterns' | null;
  fireflies: number;
  shooting: number;
  tufts: number;
  stars: number;
  aurora?: number;
  fence?: number;
  islands?: number;
  cloudTop?: number;
  underwater?: number;
  planets?: number;
}

export interface SceneDef {
  name: string;
  cfg: SceneConfig;
  pal: ScenePalette;
}

export interface UnicornPalette {
  ub1: string;
  ub2: string;
  ub3: string;
  uhead: string;
  uhead2: string;
  ufar: string;
  uline: string;
  um1a: string;
  um1b: string;
  um2a: string;
  um2b: string;
  um3a: string;
  um3b: string;
  uhn1: string;
  uhn2: string;
  uhoof: string;
  uhoof2: string;
  ublush: string;
  unostril: string;
  ueye: string;
}

export interface UnicornConfig {
  glowMane?: number;
  crown?: number;
  freckles?: number;
  sparkle?: number;
  crystals?: number;
  butterflies?: number;
  wings?: number;
  fly?: number;
  chibi?: number;
}

export interface AnimalPalette {
  body1: string;
  body2: string;
  body3: string;
  belly: string;
  far: string;
  line: string;
  accent1a: string;
  accent1b: string;
  accent2a: string;
  accent2b: string;
  accent3a: string;
  accent3b: string;
  glow1: string;
  glow2: string;
  eye: string;
  blush: string;
  detail: string;
}

export interface CreatureVariant {
  id: string;
  name: string;
  swatch: string;
  ucfg?: UnicornConfig;
  upal?: UnicornPalette;
  pal?: AnimalPalette;
}

export interface CreatureDef {
  id: CreatureSpecies;
  name: string;
  label: string;
  subtitle: string;
  verses: string[];
  defaultVariant: string;
  variants: Record<string, CreatureVariant>;
}

export interface CompanionDef {
  id: CompanionKey;
  name: string;
  swatch: string;
}

export interface RenderOptions {
  pal: ScenePalette;
  cfg: SceneConfig;
  species: CreatureSpecies;
  variant: CreatureVariant;
  companion: CompanionKey;
  verses: string[];
  subtitle: string;
  px: number;
  py: number;
  cam: boolean;
  lyric: boolean;
  grain: boolean;
  breath: boolean;
}

export interface StudioState {
  scene: SceneKey;
  species: CreatureSpecies;
  variant: string;
  companion: CompanionKey;
  lyric: boolean;
  grain: boolean;
  cam: boolean;
  breath: boolean;
}
