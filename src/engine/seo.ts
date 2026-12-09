import { COMPANION_MAP, CREATURES, SCENES } from './palettes';
import type { CompanionKey, CreatureSpecies, LayoutKey, SceneKey } from './types';

export type KidAudience = 'bebes' | 'infantil' | 'familia';
export type SeoFocus = 'sono' | 'fantasia' | 'calma';

export interface SeoInput {
  species: CreatureSpecies;
  variantId: string;
  companion: CompanionKey;
  scene: SceneKey;
  layout: LayoutKey;
  durationSec: number;
  audience: KidAudience;
  focus: SeoFocus;
  channelName: string;
  hasBreathGuide: boolean;
}

export interface SeoOutput {
  titles: string[];
  description: string;
  tags: string[];
  tagsString: string;
  hashtags: string[];
  thumbnailHooks: string[];
  coppaNotes: string[];
}

function stripEmoji(text: string): string {
  return text.replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}]/gu, '').trim();
}

function formatDurationPt(totalSec: number): string {
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  if (m === 0) return `${s} segundos`;
  if (s === 0) return m === 1 ? '1 minuto' : `${m} minutos`;
  return `${m}m${String(s).padStart(2, '0')}s`;
}

function formatTimestamp(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

const CREATURE_SEO_META: Record<
  CreatureSpecies,
  {
    noun: string;
    article: string;
    keywords: string[];
    shortDesc: string;
    thumbHook: string;
  }
> = {
  unicornio: {
    noun: 'Unicórnio',
    article: 'do Unicórnio',
    keywords: ['unicórnio para dormir', 'canção de ninar unicórnio', 'unicórnio infantil', 'desenho de unicórnio calmo'],
    shortDesc: 'um doce unicórnio encantado sob o luar',
    thumbHook: 'SONOS DO UNICÓRNIO',
  },
  dragao: {
    noun: 'Dragãozinho',
    article: 'do Dragãozinho',
    keywords: ['dragãozinho para dormir', 'canção de ninar dragão', 'dragão fofo infantil', 'história de dragão para dormir'],
    shortDesc: 'um dragãozinho manso de asas serenas',
    thumbHook: 'SONO DO DRAGÃOZINHO',
  },
  fenix: {
    noun: 'Fênix',
    article: 'da Fênix',
    keywords: ['fênix mágica infantil', 'canção de ninar fênix', 'pássaro mágico para dormir', 'música calma infantil'],
    shortDesc: 'uma fênix luminosa de penas douradas',
    thumbHook: 'VOAR DA FÊNIX',
  },
  raposa: {
    noun: 'Raposa Celestial',
    article: 'da Raposa Celestial',
    keywords: ['raposa para dormir', 'raposa mágica infantil', 'canção de ninar raposa', 'kitsune infantil'],
    shortDesc: 'uma raposinha celestial de caudas macias',
    thumbHook: 'RAPOSINHA DA LUA',
  },
  cervo: {
    noun: 'Cervo Místico',
    article: 'do Cervo Místico',
    keywords: ['cervo da floresta infantil', 'canção de ninar cervo', 'bambi música para dormir', 'floresta encantada para dormir'],
    shortDesc: 'um cervo místico de galhos floridos e lanternas',
    thumbHook: 'GUARDIÃO DO BOSQUE',
  },
  coruja: {
    noun: 'Coruja Lunar',
    article: 'da Coruja Lunar',
    keywords: ['coruja para dormir', 'corujinha música de ninar', 'sons da noite infantil', 'coruja infantil desenho calmo'],
    shortDesc: 'uma coruja lunar de voo silencioso e gentil',
    thumbHook: 'CORUJINHA DA NOITE',
  },
  lobo: {
    noun: 'Lobo Estelar',
    article: 'do Lobo Estelar',
    keywords: ['lobo da lua infantil', 'canção de ninar lobo', 'lobinho para dormir', 'música calma lobo estelar'],
    shortDesc: 'um lobo estelar sereno guiado pela aurora',
    thumbHook: 'LOBO DAS ESTRELAS',
  },
  baleia: {
    noun: 'Baleia Celeste',
    article: 'da Baleia Celeste',
    keywords: ['baleia no céu para dormir', 'canção de ninar baleia', 'baleia mágica infantil', 'música suave oceano e céu'],
    shortDesc: 'uma baleia celeste nadando devagar entre estrelas',
    thumbHook: 'BALEIA DAS ESTRELAS',
  },
  centauro: {
    noun: 'Centauro',
    article: 'do Centauro',
    keywords: ['centauro para dormir', 'canção de ninar centauro', 'história infantil centauro', 'desenho calmo mitologia infantil'],
    shortDesc: 'um centauro gentil guiando o sono sob o campo estrelado',
    thumbHook: 'GUARDIÃO DAS ESTRELAS',
  },
  fada: {
    noun: 'Fada Lunar',
    article: 'da Fada Lunar',
    keywords: ['fada para dormir', 'canção de ninar fada', 'fadinha infantil para dormir', 'música mágica de fada'],
    shortDesc: 'uma fada serena espalhando pozinho de sonhos doces',
    thumbHook: 'SONHO DA FADINHA',
  },
  baku: {
    noun: 'Baku',
    article: 'do Baku',
    keywords: ['baku guardião dos sonhos', 'canção de ninar baku', 'bicho mágico que espanta pesadelos', 'música para dormir sem medo'],
    shortDesc: 'um baku fofo guardião dos sonhos que afasta pesadelos',
    thumbHook: 'GUARDIÃO DOS SONHOS',
  },
  duende: {
    noun: 'Duende',
    article: 'do Duende',
    keywords: ['duende da floresta infantil', 'canção de ninar duende', 'história de duende para dormir', 'música mágica do bosque'],
    shortDesc: 'um duende doce tocando sininhos de orvalho sob o luar',
    thumbHook: 'DUENDE DA FLORESTA',
  },
  ciclope: {
    noun: 'Ciclope Gentil',
    article: 'do Ciclope Gentil',
    keywords: ['ciclope gentil infantil', 'monstrinho fofo para dormir', 'canção de ninar infantil', 'história para perder medo do escuro'],
    shortDesc: 'um ciclope gentil de olhinho estrelado cuidando do descanso',
    thumbHook: 'ABRAÇO DO CICLOPE',
  },
  pegaso: {
    noun: 'Pégaso',
    article: 'do Pégaso',
    keywords: ['pégaso para dormir', 'cavalo alado infantil', 'canção de ninar pégaso', 'história mágica nas nuvens'],
    shortDesc: 'um pégaso alado de penas macias voando sob o luar',
    thumbHook: 'VOAR DO PÉGASO',
  },
  grifo: {
    noun: 'Grifo',
    article: 'do Grifo',
    keywords: ['grifo infantil para dormir', 'canção de ninar grifo', 'guardião alado infantil', 'desenho calmo fantasia'],
    shortDesc: 'um grifo gentil de asas douradas guardando o sono tranquilo',
    thumbHook: 'SONO DO GRIFO',
  },
  quimera: {
    noun: 'Quimera Amiga',
    article: 'da Quimera Amiga',
    keywords: ['quimera fofa infantil', 'canção de ninar quimera', 'criatura mágica para dormir', 'desenho calmo para bebês'],
    shortDesc: 'uma quimera mansa de juba macia embalando os sonhos',
    thumbHook: 'QUIMERA AMIGA',
  },
  songbloom: {
    noun: 'Songbloom',
    article: 'da Songbloom',
    keywords: ['flor cantora infantil', 'songbloom música para dormir', 'fada flor canção de ninar', 'jardim mágico para bebês'],
    shortDesc: 'uma songbloom luminosa espalhando pétalas musicais de calma',
    thumbHook: 'FLOR DA CANÇÃO',
  },
  banshee: {
    noun: 'Banshee Serena',
    article: 'da Banshee Serena',
    keywords: ['banshee serena infantil', 'espírito da canção de ninar', 'música suave de névoa e luar', 'canção calma para dormir'],
    shortDesc: 'uma banshee serena de véu lunar cantando uma doce melodia',
    thumbHook: 'CANTO DO LUAR',
  },
};

export function generateYouTubeKidsSeo(input: SeoInput): SeoOutput {
  const creature = CREATURES[input.species];
  const variant = creature.variants[input.variantId] || creature.variants[creature.defaultVariant];
  const sceneDef = SCENES[input.scene];
  const meta = CREATURE_SEO_META[input.species];

  const variantClean = stripEmoji(variant.name);
  const sceneClean = stripEmoji(sceneDef.name);
  const companionClean =
    input.companion !== 'nenhum' ? stripEmoji(COMPANION_MAP[input.companion].name) : '';

  const isShorts = input.layout === 'p';
  const shortsSuffix = isShorts ? ' #Shorts' : '';
  const durLabel = formatDurationPt(input.durationSec);

  const audiencePhrase =
    input.audience === 'bebes'
      ? 'para Bebês Dormirem Rápido'
      : input.audience === 'infantil'
        ? 'para Crianças e Hora de Dormir'
        : 'para Acalmar Toda a Família';

  const audienceShort =
    input.audience === 'bebes'
      ? 'para Bebês'
      : input.audience === 'infantil'
        ? 'Infantil'
        : 'para Dormir';

  const focusTag =
    input.focus === 'sono'
      ? 'Canção de Ninar Suave'
      : input.focus === 'fantasia'
        ? 'Animação Mágica Calma'
        : 'Música Relaxante & Respiração';

  const titles: string[] = [
    `Cantiga de Ninar ${meta.article} ${variantClean} | Música ${audiencePhrase}${shortsSuffix}`,
    `${meta.noun} na ${sceneClean} — ${focusTag} ${audienceShort}${shortsSuffix}`,
    `Hora de Dormir com ${meta.noun}: Canção Suave (${durLabel})${shortsSuffix}`,
  ].map((t) => t.replace(/\s+/g, ' ').trim());

  /* Capítulos proporcionais à duração do vídeo */
  const t1 = 0;
  const t2 = Math.max(2, Math.floor(input.durationSec * 0.25));
  const t3 = Math.max(t2 + 2, Math.floor(input.durationSec * 0.6));
  const t4 = Math.max(t3 + 2, Math.floor(input.durationSec * 0.85));

  const companionLine = companionClean
    ? ` Acompanhado de perto pelo pequeno ${companionClean.toLowerCase()}, este momento traz acolhimento e imaginação tranquila.`
    : '';

  const breathLine = input.hasBreathGuide
    ? '\nInclui guia visual suave de respiração ("inspire… / expire…") para ajudar os pequenos a desacelerar antes de pegar no sono.'
    : '';

  const channelLine = input.channelName.trim()
    ? `\n\nCanal ${input.channelName.trim()} — Histórias, cantigas e animações seguras pensadas com carinho para pais, bebês e crianças.`
    : '\n\nAnimação serena com cores noturnas suaves e melodia em caixinha de música, ideal para a rotina noturna sem estímulos agitados.';

  const hashtags = [
    '#CancaoDeNinar',
    `#${meta.noun.replace(/\s+/g, '')}`,
    '#MusicaParaBebesDormirem',
    '#HoraDeDormir',
    isShorts ? '#Shorts' : '#YouTubeKids',
  ];

  const description = [
    `Embarque em uma noite tranquila com ${meta.shortDesc} (${variantClean}) passeando pela ${sceneClean}.${companionLine}`,
    `Criado especialmente ${audiencePhrase.toLowerCase()}, com ritmo lento, melodia suave e zero estímulos visuais bruscos.${breathLine}`,
    '',
    'Letra da canção:',
    ...creature.verses.map((line) => `• ${line}`),
    '',
    'Momentos do vídeo:',
    `${formatTimestamp(t1)} Início da cantiga sob o luar`,
    `${formatTimestamp(t2)} Passeio tranquilo na ${sceneClean}`,
    `${formatTimestamp(t3)} Melodia suave para embalar o sono`,
    `${formatTimestamp(t4)} Final calmo para sonhos doces`,
    channelLine.trim(),
    '',
    hashtags.join(' '),
  ]
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();

  /* Lista de tags até o limite de 500 caracteres do YouTube */
  const rawTags = [
    ...meta.keywords,
    'canção de ninar',
    'cantiga de ninar',
    'música para bebês dormirem',
    'música calma para crianças',
    'hora de dormir infantil',
    'desenho calmo para dormir',
    'animação sem estímulo excessivo',
    `${meta.noun.toLowerCase()} ${sceneClean.toLowerCase()}`,
    `música de ninar ${meta.noun.toLowerCase()}`,
    'ninar bebê rápido',
    'caixinha de música para dormir',
    'youtube kids brasil',
    ...(companionClean ? [`${companionClean.toLowerCase()} infantil`] : []),
    ...(input.hasBreathGuide ? ['respiração guiada infantil', 'acalmar criança antes de dormir'] : []),
    ...(input.audience === 'bebes'
      ? ['canção de ninar para recém nascido', 'música para bebê dormir profundo']
      : ['história infantil para dormir', 'sono tranquilo criança']),
  ];

  /* Dedup + limitar a 500 caracteres */
  const seen = new Set<string>();
  const tags: string[] = [];
  let charCount = 0;

  for (const raw of rawTags) {
    const clean = raw.toLowerCase().trim();
    if (!clean || seen.has(clean)) continue;
    const addedLen = tags.length === 0 ? clean.length : clean.length + 2;
    if (charCount + addedLen > 495) continue;
    seen.add(clean);
    tags.push(clean);
    charCount += addedLen;
  }

  const thumbnailHooks = [
    meta.thumbHook,
    'CANÇÃO DE NINAR',
    input.audience === 'bebes' ? 'SONO PROFUNDO DO BEBÊ' : 'HORA DE DORMIR CALMA',
  ];

  const coppaNotes = [
    'No YouTube Studio, marque "Sim, é conteúdo para crianças" para cumprir a diretriz COPPA e aparecer no YouTube Kids.',
    'Evite textos pequenos na miniatura: use no máximo 2 a 4 palavras grandes com alto contraste sobre o céu noturno.',
    'Como vídeos infantis têm comentários e sininho limitados, incentive os pais na descrição a salvar em uma playlist de "Rotina do Sono".',
    'Mantenha o áudio sem picos repentinos — esta trilha já sai normalizada em volume suave para dormir.',
  ];

  return {
    titles,
    description,
    tags,
    tagsString: tags.join(', '),
    hashtags,
    thumbnailHooks,
    coppaNotes,
  };
}
