import { Check, Copy, Download, Image as ImageIcon } from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { LullabyAudio } from './engine/audio';
import { exportMp4Offline, pickLiveMime } from './engine/exporter';
import { COMPANIONS, CREATURES, LAYOUTS, QUALITIES, SCENES } from './engine/palettes';
import { generateYouTubeKidsSeo, type KidAudience, type SeoFocus } from './engine/seo';
import type {
  CompanionKey,
  CreatureSpecies,
  LayoutKey,
  QualityKey,
  RenderOptions,
  SceneKey,
} from './engine/types';
import { drawFrame } from './engine/world';

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 20000);
}

export default function App() {
  /* ---------------- estado do estúdio ---------------- */
  const [scene, setScene] = useState<SceneKey>('floresta');
  const [species, setSpecies] = useState<CreatureSpecies>('unicornio');
  const [variantsBySpecies, setVariantsBySpecies] = useState<Record<CreatureSpecies, string>>({
    unicornio: CREATURES.unicornio.defaultVariant,
    dragao: CREATURES.dragao.defaultVariant,
    fenix: CREATURES.fenix.defaultVariant,
    raposa: CREATURES.raposa.defaultVariant,
    cervo: CREATURES.cervo.defaultVariant,
    coruja: CREATURES.coruja.defaultVariant,
    lobo: CREATURES.lobo.defaultVariant,
    baleia: CREATURES.baleia.defaultVariant,
    centauro: CREATURES.centauro.defaultVariant,
    fada: CREATURES.fada.defaultVariant,
    baku: CREATURES.baku.defaultVariant,
    duende: CREATURES.duende.defaultVariant,
    ciclope: CREATURES.ciclope.defaultVariant,
    pegaso: CREATURES.pegaso.defaultVariant,
    grifo: CREATURES.grifo.defaultVariant,
    quimera: CREATURES.quimera.defaultVariant,
    songbloom: CREATURES.songbloom.defaultVariant,
    banshee: CREATURES.banshee.defaultVariant,
  });
  const [companion, setCompanion] = useState<CompanionKey>('nenhum');

  const [showLyric, setShowLyric] = useState(true);
  const [showCam, setShowCam] = useState(true);
  const [showGrain, setShowGrain] = useState(true);
  const [showBreath, setShowBreath] = useState(false);

  const [songStarted, setSongStarted] = useState(false);
  const [muted, setMuted] = useState(false);

  /* configurações de vídeo */
  const [layout, setLayout] = useState<LayoutKey>('l');
  const [fps, setFps] = useState(30);
  const [quality, setQuality] = useState<QualityKey>('padrao');
  const [durMin, setDurMin] = useState(0);
  const [durSec, setDurSec] = useState(30);

  /* status e overlays de exportação */
  const [busy, setBusy] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');
  const [expOpen, setExpOpen] = useState(false);
  const [expTitle, setExpTitle] = useState('Renderizando seu vídeo…');
  const [expPct, setExpPct] = useState(0);
  const [expSub, setExpSub] = useState('preparando…');
  const cancelRef = useRef(false);

  const [liveOpen, setLiveOpen] = useState(false);
  const [liveTxt, setLiveTxt] = useState('preparando…');
  const [liveCount, setLiveCount] = useState<string | null>(null);
  const liveWrapRef = useRef<HTMLDivElement | null>(null);
  const liveStopRef = useRef<(() => void) | null>(null);

  const [webmPromptOpen, setWebmPromptOpen] = useState(false);

  /* ---------------- SEO YouTube Kids ---------------- */
  const [seoAudience, setSeoAudience] = useState<KidAudience>('bebes');
  const [seoFocus, setSeoFocus] = useState<SeoFocus>('sono');
  const [channelName, setChannelName] = useState('');
  const [selectedTitleIdx, setSelectedTitleIdx] = useState(0);
  const [disabledTags, setDisabledTags] = useState<string[]>([]);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [thumbWithText, setThumbWithText] = useState(true);

  /* ---------------- refs de palco & áudio ---------------- */
  const stageRef = useRef<HTMLDivElement | null>(null);
  const cvRef = useRef<HTMLCanvasElement | null>(null);
  const [stageScale, setStageScale] = useState(1);

  const audioRef = useRef<LullabyAudio | null>(null);
  const pageStartRef = useRef(performance.now());
  const parRef = useRef({ x: 0, y: 0 });
  const liveRecordingRef = useRef(false);

  const currentCreature = CREATURES[species];
  const currentVariantKey = variantsBySpecies[species] || currentCreature.defaultVariant;
  const currentVariant =
    currentCreature.variants[currentVariantKey] ||
    currentCreature.variants[currentCreature.defaultVariant];

  const renderOptions = useMemo<RenderOptions>(() => {
    const sc = SCENES[scene];
    return {
      pal: sc.pal,
      cfg: sc.cfg,
      species,
      variant: currentVariant,
      companion,
      verses: currentCreature.verses,
      subtitle: currentCreature.subtitle,
      px: parRef.current.x * 20,
      py: parRef.current.y * 10,
      cam: showCam,
      lyric: showLyric && songStarted,
      grain: showGrain,
      breath: showBreath,
    };
  }, [scene, species, currentVariant, companion, currentCreature, showCam, showLyric, songStarted, showGrain, showBreath]);

  const renderOptsRef = useRef(renderOptions);
  renderOptsRef.current = renderOptions;

  /* ---------------- inicialização ---------------- */
  useEffect(() => {
    const audio = new LullabyAudio();
    audioRef.current = audio;

    const wc = typeof VideoEncoder !== 'undefined';
    const mr = typeof MediaRecorder !== 'undefined' && !!pickLiveMime();
    setStatusMsg(
      `Neste navegador: render MP4 offline ${wc ? 'disponível' : 'indisponível'} · gravação em tempo real ${mr ? 'disponível' : 'indisponível'}.`
    );

    return () => {
      audio.dispose();
    };
  }, []);

  /* escala responsiva do palco 1280x720 */
  useEffect(() => {
    const fit = () => {
      const s = Math.max(0.28, Math.min((window.innerWidth - 28) / 1280, (window.innerHeight - 310) / 720, 1));
      setStageScale(s);
    };
    fit();
    window.addEventListener('resize', fit);
    return () => window.removeEventListener('resize', fit);
  }, []);

  /* loop contínuo de preview */
  useEffect(() => {
    const cv = cvRef.current;
    if (!cv) return;
    const pctx = cv.getContext('2d');
    if (!pctx) return;

    const dpr = Math.min(2, window.devicePixelRatio || 1);
    cv.width = Math.round(1280 * dpr);
    cv.height = Math.round(720 * dpr);

    let rafId = 0;
    const loop = () => {
      if (!liveRecordingRef.current) {
        const audio = audioRef.current;
        const t =
          audio && audio.songOn
            ? (performance.now() - audio.songStart) / 1000
            : (performance.now() - pageStartRef.current) / 1000;

        const opts: RenderOptions = {
          ...renderOptsRef.current,
          px: parRef.current.x * 20,
          py: parRef.current.y * 10,
        };
        pctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        try {
          drawFrame(pctx, t, 1280, 720, 'l', opts);
        } catch {
          /* ignore transient frame error */
        }
      }
      rafId = requestAnimationFrame(loop);
    };
    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, []);

  /* ---------------- controles de palco ---------------- */
  const handleStartSong = useCallback(async () => {
    const audio = audioRef.current;
    if (!audio) return;
    await audio.start();
    setSongStarted(true);
  }, []);

  const handleToggleMute = () => {
    const next = !muted;
    setMuted(next);
    audioRef.current?.setMuted(next);
  };

  const handleStageMove = (clientX: number, clientY: number) => {
    const r = stageRef.current?.getBoundingClientRect();
    if (!r || !r.width || !r.height) return;
    parRef.current = {
      x: ((clientX - r.left) / r.width - 0.5) * 2,
      y: ((clientY - r.top) / r.height - 0.5) * 2,
    };
  };

  const totalSecs = Math.max(5, Math.min(600, (durMin || 0) * 60 + (durSec || 0)));

  const seoData = useMemo(
    () =>
      generateYouTubeKidsSeo({
        species,
        variantId: currentVariantKey,
        companion,
        scene,
        layout,
        durationSec: totalSecs,
        audience: seoAudience,
        focus: seoFocus,
        channelName,
        hasBreathGuide: showBreath,
      }),
    [species, currentVariantKey, companion, scene, layout, totalSecs, seoAudience, seoFocus, channelName, showBreath]
  );

  useEffect(() => {
    setDisabledTags([]);
  }, [species, currentVariantKey, scene, seoAudience, seoFocus]);

  const activeTags = useMemo(
    () => seoData.tags.filter((tag) => !disabledTags.includes(tag)),
    [seoData.tags, disabledTags]
  );
  const activeTagsString = useMemo(() => activeTags.join(', '), [activeTags]);

  const copyText = async (key: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      window.setTimeout(() => {
        setCopiedKey((cur) => (cur === key ? null : cur));
      }, 1800);
    } catch {
      setStatusMsg('Não foi possível copiar automaticamente neste navegador.');
    }
  };

  const handleToggleTag = (tag: string) => {
    setDisabledTags((prev) =>
      prev.includes(tag) ? prev.filter((item) => item !== tag) : [...prev, tag]
    );
  };

  const handleDownloadThumbnail = () => {
    const thumbW = layout === 'p' ? 1080 : layout === 'q' ? 1080 : 1280;
    const thumbH = layout === 'p' ? 1920 : layout === 'q' ? 1080 : 720;
    const canvas = document.createElement('canvas');
    canvas.width = thumbW;
    canvas.height = thumbH;
    const g = canvas.getContext('2d');
    if (!g) return;

    const opts: RenderOptions = {
      ...renderOptsRef.current,
      lyric: false,
      breath: false,
      px: 0,
      py: 0,
    };
    drawFrame(g, 1.4, thumbW, thumbH, layout, opts);

    if (thumbWithText) {
      const hook = seoData.thumbnailHooks[0] || currentCreature.name.toUpperCase();
      g.save();
      const grad = g.createLinearGradient(0, 0, 0, thumbH * 0.42);
      grad.addColorStop(0, 'rgba(8,6,24,0.72)');
      grad.addColorStop(1, 'rgba(8,6,24,0)');
      g.fillStyle = grad;
      g.fillRect(0, 0, thumbW, thumbH * 0.42);

      g.textAlign = 'left';
      g.fillStyle = '#ffe9a0';
      g.shadowColor = 'rgba(0,0,0,0.85)';
      g.shadowBlur = 18;
      g.shadowOffsetY = 3;
      const fontSize = layout === 'p' ? 76 : 68;
      g.font = `600 ${fontSize}px 'Cormorant Garamond', Georgia, serif`;
      g.fillText(hook, 56, layout === 'p' ? 150 : 104);

      g.fillStyle = '#f8f0e3';
      g.font = `italic 500 ${Math.round(fontSize * 0.56)}px 'Cormorant Garamond', Georgia, serif`;
      g.fillText('Canção de Ninar Suave', 58, layout === 'p' ? 210 : 152);
      g.restore();
    }

    canvas.toBlob((blob) => {
      if (!blob) return;
      const filename = `miniatura-${species}-${currentVariantKey}-${scene}-${thumbW}x${thumbH}.png`;
      downloadBlob(blob, filename);
      setStatusMsg(`Miniatura ${filename} salva em PNG (${thumbW}×${thumbH}).`);
    }, 'image/png');
  };

  const handleDownloadSeoSheet = () => {
    const title = seoData.titles[selectedTitleIdx] || seoData.titles[0];
    const content = [
      '=== FICHA SEO · YOUTUBE KIDS ===',
      `Criatura: ${currentCreature.name} (${currentVariant.name})`,
      `Cenário: ${SCENES[scene].name}`,
      '',
      'TÍTULO PRINCIPAL:',
      title,
      '',
      'OUTRAS OPÇÕES DE TÍTULO:',
      ...seoData.titles.map((t, i) => `${i + 1}. ${t}`),
      '',
      'DESCRIÇÃO:',
      seoData.description,
      '',
      'TAGS (separadas por vírgula):',
      activeTagsString,
      '',
      'HASHTAGS:',
      seoData.hashtags.join(' '),
      '',
      'TEXTO SUGERIDO PARA MINIATURA:',
      seoData.thumbnailHooks.join(' / '),
    ].join('\n');

    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const filename = `seo-youtube-kids-${species}-${currentVariantKey}.txt`;
    downloadBlob(blob, filename);
    setStatusMsg(`Ficha SEO ${filename} salva.`);
  };

  /* ---------------- exportação MP4 offline ---------------- */
  const handleExportMp4 = async () => {
    if (busy) return;
    const L = LAYOUTS[layout];
    setBusy(true);
    cancelRef.current = false;

    const audio = audioRef.current;
    const wasOn = !!audio?.songOn;
    audio?.pause();

    setExpOpen(true);
    setExpTitle(`Renderizando MP4 ${L.W}×${L.H} · ${fps} fps`);
    setExpPct(0);
    setExpSub('preparando…');

    try {
      const exportOpts: RenderOptions = {
        ...renderOptsRef.current,
        lyric: showLyric,
        cam: showCam,
        px: 0,
        py: 0,
      };

      const res = await exportMp4Offline({
        layout,
        fps,
        quality,
        durationSec: totalSecs,
        sceneKey: scene,
        speciesKey: species,
        variantKey: currentVariantKey,
        renderOptions: exportOpts,
        isCancelled: () => cancelRef.current,
        onProgress: (pct, text) => {
          setExpPct(pct);
          setExpSub(text);
        },
      });

      downloadBlob(res.blob, res.filename);
      setExpPct(1);
      setExpSub('Concluído!');
      const sizeMb = (res.blob.size / 1048576).toFixed(1);
      const audioNote = res.hasAudio ? ' + AAC' : ' (sem áudio — AAC não suportado neste navegador)';
      const notice = res.clampedNotice ? `${res.clampedNotice} ` : '';
      const durStr = `${String(Math.floor(res.usedSeconds / 60)).padStart(2, '0')}:${String(res.usedSeconds % 60).padStart(2, '0')}`;
      setStatusMsg(
        `${notice}Arquivo ${res.filename} (${durStr}) salvo — MP4 (H.264${audioNote}) · ${L.W}×${L.H} · ${fps} fps · ${sizeMb} MB · render em ${res.elapsedSec}s.`
      );
      await sleep(700);
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      if (msg === 'CANCELLED') {
        setStatusMsg('Renderização cancelada.');
      } else {
        setStatusMsg(`Erro na renderização: ${msg}`);
      }
    } finally {
      setExpOpen(false);
      setBusy(false);
      if (wasOn) audio?.resume();
    }
  };

  /* ---------------- gravação em tempo real ---------------- */
  const startLiveRecording = async (mtInfo: { mimeType: string; isMp4: boolean }) => {
    if (busy) return;
    const audio = audioRef.current;
    if (!audio) return;

    const L = LAYOUTS[layout];
    const targetFps = Math.min(60, fps);
    const S = totalSecs;

    setBusy(true);
    liveRecordingRef.current = true;
    await handleStartSong();
    try {
      await document.fonts.ready;
    } catch {
      /* ignore */
    }

    const exportOpts: RenderOptions = {
      ...renderOptsRef.current,
      lyric: showLyric,
      cam: showCam,
      px: 0,
      py: 0,
    };

    setLiveOpen(true);
    setLiveTxt('Prepare-se…');
    setLiveCount(null);

    await sleep(40);
    const wrap = liveWrapRef.current;
    if (!wrap) {
      liveRecordingRef.current = false;
      setLiveOpen(false);
      setBusy(false);
      return;
    }
    wrap.innerHTML = '';

    const scale = Math.min((window.innerWidth * 0.94) / L.W, (window.innerHeight * 0.75) / L.H);
    const canvas = document.createElement('canvas');
    canvas.width = L.W;
    canvas.height = L.H;
    canvas.style.width = `${Math.round(L.W * scale)}px`;
    canvas.style.height = `${Math.round(L.H * scale)}px`;
    canvas.className = 'rounded-lg bg-black ring-2 ring-rose-400/80';
    wrap.appendChild(canvas);

    const g = canvas.getContext('2d');
    if (!g) {
      liveRecordingRef.current = false;
      setLiveOpen(false);
      setBusy(false);
      return;
    }

    let running = true;
    const t0 = performance.now();
    const frameMs = 1000 / targetFps;
    let lastDraw = 0;
    const loop = (now: number) => {
      if (!running) return;
      if (lastDraw === 0 || now - lastDraw >= frameMs * 0.8) {
        lastDraw = now;
        const t = audio.songOn ? (now - audio.songStart) / 1000 : (now - t0) / 1000;
        try {
          drawFrame(g, t, L.W, L.H, layout, exportOpts);
        } catch {
          /* ignore */
        }
      }
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);

    for (const num of ['3', '2', '1']) {
      setLiveCount(num);
      setLiveTxt(`Gravando em ${num}…`);
      await sleep(1000);
    }
    setLiveCount('Gravando');
    await sleep(450);
    setLiveCount(null);

    const audioTracks = audio.getStreamTracks();
    const stream = new MediaStream([...canvas.captureStream(targetFps).getVideoTracks(), ...audioTracks]);
    const mr = new MediaRecorder(stream, {
      mimeType: mtInfo.mimeType,
      videoBitsPerSecond: Math.round(L.br * QUALITIES[quality]),
      audioBitsPerSecond: 192e3,
    });

    const chunks: Blob[] = [];
    mr.ondataavailable = (e) => {
      if (e.data && e.data.size) chunks.push(e.data);
    };
    const done = new Promise<void>((resolve) => {
      mr.onstop = () => resolve();
    });

    let stopped = false;
    let tiv: number | null = null;
    const stopRec = () => {
      if (stopped) return;
      stopped = true;
      if (tiv !== null) window.clearInterval(tiv);
      if (mr.state !== 'inactive') {
        try {
          mr.requestData();
        } catch {
          /* ignore */
        }
        mr.stop();
      }
    };
    liveStopRef.current = stopRec;

    const formatClock = (sec: number) => {
      const m = Math.floor(sec / 60);
      const s = Math.floor(sec % 60);
      return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
    };

    mr.start(1000);
    const audioStart = audio.getAudioClock();
    const wallStart = performance.now();
    tiv = window.setInterval(() => {
      const curAudio = audio.getAudioClock();
      const elExact =
        audioStart !== null && curAudio !== null
          ? curAudio - audioStart
          : (performance.now() - wallStart) / 1000;
      const el = Math.min(S, Math.floor(elExact));
      setLiveTxt(
        `Gravando ${L.W}×${L.H} · ${formatClock(el)} / ${formatClock(S)}${mtInfo.isMp4 ? '' : ' · (WebM)'}`
      );
      if (elExact >= S) stopRec();
    }, 200);

    await done;
    running = false;
    liveRecordingRef.current = false;
    setLiveOpen(false);
    liveStopRef.current = null;

    const ext = mtInfo.isMp4 ? 'mp4' : 'webm';
    const blob = new Blob(chunks, { type: mtInfo.mimeType });
    const filename = `cantiga-${species}-${currentVariantKey}-tempo-real-${L.W}x${L.H}.${ext}`;
    downloadBlob(blob, filename);

    setStatusMsg(
      `${mtInfo.isMp4 ? 'Vídeo MP4' : 'Vídeo WebM'} ${filename} (${formatClock(S)}) salvo · ${(blob.size / 1048576).toFixed(1)} MB.${
        mtInfo.isMp4 ? '' : ' Use Renderizar MP4 para obter .mp4 neste navegador.'
      }`
    );
    setBusy(false);
  };

  const handleLiveClick = () => {
    if (busy) return;
    const mt = pickLiveMime();
    if (!mt) {
      setStatusMsg('Gravação ao vivo (MediaRecorder) não é suportada neste navegador.');
      return;
    }
    if (!mt.isMp4) {
      setWebmPromptOpen(true);
      return;
    }
    void startLiveRecording(mt);
  };

  /* ---------------- render ---------------- */
  return (
    <div className="min-h-screen w-full px-4 py-5 pb-12 flex flex-col items-center gap-4">
      <header className="w-full max-w-[1240px] flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-2 px-1">
        <h1 className="font-display italic text-3xl sm:text-4xl font-medium tracking-wide text-[#f0dca8] text-balance">
          Cantiga de Ninar Mística
        </h1>
        <p className="font-display italic text-base sm:text-lg text-[#b8a4d4]">
          Estúdio de cenas · {currentCreature.name} · Exportação direta em MP4
        </p>
      </header>

      {/* Palco 1280x720 escalado */}
      <div
        className="relative flex items-center justify-center"
        style={{
          width: `${Math.round(1280 * stageScale)}px`,
          height: `${Math.round(720 * stageScale)}px`,
        }}
      >
        <div
          ref={stageRef}
          onMouseMove={(e) => handleStageMove(e.clientX, e.clientY)}
          onTouchMove={(e) => {
            if (e.touches[0]) handleStageMove(e.touches[0].clientX, e.touches[0].clientY);
          }}
          onMouseLeave={() => {
            parRef.current = { x: 0, y: 0 };
          }}
          style={{
            width: '1280px',
            height: '720px',
            transform: `scale(${stageScale})`,
            transformOrigin: '0 0',
          }}
          className="absolute left-0 top-0 overflow-hidden rounded-2xl bg-black shadow-[0_22px_60px_rgba(0,0,0,0.62)] ring-1 ring-[#e8c86a]/25"
        >
          <canvas ref={cvRef} width={1280} height={720} className="block w-[1280px] h-[720px]" />

          <div className="absolute right-4 top-4 flex gap-2 flex-wrap justify-end">
            <button
              type="button"
              onClick={() => setShowBreath((v) => !v)}
              className={`min-h-[40px] px-4 rounded-full font-ui text-sm font-medium whitespace-nowrap shrink-0 cursor-pointer transition-transform duration-150 hover:-translate-y-0.5 shadow-md ${
                showBreath
                  ? 'bg-[#f8f0e3]/95 text-[#2d224f]'
                  : 'bg-[#2a2248]/80 text-[#dfd3f4] ring-1 ring-white/15'
              }`}
            >
              {showBreath ? 'Respiração: ligada' : 'Respiração'}
            </button>

            <button
              type="button"
              onClick={() => setShowLyric((v) => !v)}
              className={`min-h-[40px] px-4 rounded-full font-ui text-sm font-medium whitespace-nowrap shrink-0 cursor-pointer transition-transform duration-150 hover:-translate-y-0.5 shadow-md ${
                showLyric
                  ? 'bg-[#f8f0e3]/95 text-[#2d224f]'
                  : 'bg-[#2a2248]/80 text-[#dfd3f4] ring-1 ring-white/15'
              }`}
            >
              {showLyric ? 'Letra: ligada' : 'Letra: desligada'}
            </button>

            <button
              type="button"
              onClick={handleToggleMute}
              className={`min-h-[40px] px-4 rounded-full font-ui text-sm font-medium whitespace-nowrap shrink-0 cursor-pointer transition-transform duration-150 hover:-translate-y-0.5 shadow-md ${
                muted
                  ? 'bg-[#2a2248]/80 text-[#dfd3f4] ring-1 ring-white/15'
                  : 'bg-[#f8f0e3]/95 text-[#2d224f]'
              }`}
            >
              {muted ? 'Som desligado' : 'Som ligado'}
            </button>
          </div>

          <div
            className={`absolute inset-0 flex items-center justify-center bg-[#141232]/55 backdrop-blur-[3px] transition-opacity duration-500 ${
              songStarted ? 'opacity-0 pointer-events-none' : 'opacity-100'
            }`}
          >
            <button
              type="button"
              onClick={handleStartSong}
              className="min-h-[64px] px-10 rounded-full cursor-pointer bg-gradient-to-b from-[#ffe9a0] to-[#e8c86a] text-[#241a3e] font-display text-3xl font-medium shadow-[0_10px_30px_rgba(0,0,0,0.45)] transition-transform duration-150 hover:-translate-y-0.5"
            >
              Iniciar canção
            </button>
          </div>
        </div>
      </div>

      {/* Painel de controle */}
      <main className="w-full max-w-[1240px] flex flex-col gap-3">
        {/* 1. Criatura Mística */}
        <section className="rounded-2xl bg-[#19173e]/85 border border-[#e8c86a]/20 p-4 shadow-[0_10px_30px_rgba(0,0,0,0.32)]">
          <div className="flex flex-wrap items-baseline justify-between gap-2 mb-3">
            <h2 className="font-display italic text-lg tracking-wide text-[#e8c86a]">
              Animal Místico
            </h2>
            <span className="text-xs text-[#b8a4d4]">
              {Object.keys(CREATURES).length} criaturas · letra e presença adaptadas
            </span>
          </div>
          <div className="flex flex-wrap gap-2">
            {(Object.keys(CREATURES) as CreatureSpecies[]).map((spKey) => {
              const c = CREATURES[spKey];
              const active = spKey === species;
              return (
                <button
                  key={spKey}
                  type="button"
                  onClick={() => setSpecies(spKey)}
                  className={`inline-flex items-center gap-2 min-h-[42px] px-4 rounded-full text-sm font-medium whitespace-nowrap shrink-0 cursor-pointer transition-all duration-150 ${
                    active
                      ? 'bg-gradient-to-b from-[#ffe9a0] to-[#e8c86a] text-[#241a3e] shadow-[0_6px_18px_rgba(232,200,106,0.28)]'
                      : 'bg-white/[0.06] text-[#efe6d4] border border-white/15 hover:bg-white/[0.12] hover:-translate-y-0.5'
                  }`}
                >
                  {c.label}
                </button>
              );
            })}
          </div>

          <div className="mt-4 pt-3.5 border-t border-white/10">
            <h3 className="font-display italic text-base text-[#e8c86a]/90 mb-2.5">
              Estilo de {currentCreature.name}
            </h3>
            <div className="flex flex-wrap gap-2">
              {Object.values(currentCreature.variants).map((v) => {
                const active = v.id === currentVariant.id;
                return (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() =>
                      setVariantsBySpecies((prev) => ({
                        ...prev,
                        [species]: v.id,
                      }))
                    }
                    className={`inline-flex items-center gap-2 min-h-[40px] px-3.5 rounded-full text-sm font-medium whitespace-nowrap shrink-0 cursor-pointer transition-all duration-150 ${
                      active
                        ? 'bg-gradient-to-b from-[#ffe9a0] to-[#e8c86a] text-[#241a3e] shadow-[0_6px_18px_rgba(232,200,106,0.25)]'
                        : 'bg-white/[0.06] text-[#efe6d4] border border-white/15 hover:bg-white/[0.12] hover:-translate-y-0.5'
                    }`}
                  >
                    <span
                      className="w-3.5 h-3.5 rounded-full shrink-0 ring-1 ring-black/25"
                      style={{ background: v.swatch }}
                    />
                    {v.name}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-4 pt-3.5 border-t border-white/10">
            <h3 className="font-display italic text-base text-[#e8c86a]/90 mb-2.5">
              Companheiro na cena (opcional)
            </h3>
            <div className="flex flex-wrap gap-2">
              {COMPANIONS.map((cp) => {
                const active = cp.id === companion;
                return (
                  <button
                    key={cp.id}
                    type="button"
                    onClick={() => setCompanion(cp.id)}
                    className={`inline-flex items-center gap-2 min-h-[40px] px-3.5 rounded-full text-sm font-medium whitespace-nowrap shrink-0 cursor-pointer transition-all duration-150 ${
                      active
                        ? 'bg-gradient-to-b from-[#ffe9a0] to-[#e8c86a] text-[#241a3e] shadow-[0_6px_18px_rgba(232,200,106,0.25)]'
                        : 'bg-white/[0.06] text-[#efe6d4] border border-white/15 hover:bg-white/[0.12] hover:-translate-y-0.5'
                    }`}
                  >
                    <span
                      className="w-3 h-3 rounded-full shrink-0 ring-1 ring-black/25"
                      style={{ background: cp.swatch }}
                    />
                    {cp.name}
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* 2. Cenário */}
        <section className="rounded-2xl bg-[#19173e]/85 border border-[#e8c86a]/20 p-4 shadow-[0_10px_30px_rgba(0,0,0,0.32)]">
          <div className="flex flex-wrap items-baseline justify-between gap-2 mb-3">
            <h2 className="font-display italic text-lg tracking-wide text-[#e8c86a]">
              Cenário
            </h2>
            <span className="text-xs text-[#b8a4d4]">
              {Object.keys(SCENES).length} cenários encantados
            </span>
          </div>
          <div className="flex flex-wrap gap-2">
            {(Object.keys(SCENES) as SceneKey[]).map((scKey) => {
              const sc = SCENES[scKey];
              const active = scKey === scene;
              return (
                <button
                  key={scKey}
                  type="button"
                  onClick={() => setScene(scKey)}
                  className={`inline-flex items-center gap-2 min-h-[40px] px-3.5 rounded-full text-sm font-medium whitespace-nowrap shrink-0 cursor-pointer transition-all duration-150 ${
                    active
                      ? 'bg-gradient-to-b from-[#ffe9a0] to-[#e8c86a] text-[#241a3e] shadow-[0_6px_18px_rgba(232,200,106,0.28)]'
                      : 'bg-white/[0.06] text-[#efe6d4] border border-white/15 hover:bg-white/[0.12] hover:-translate-y-0.5'
                  }`}
                >
                  <span
                    className="w-3.5 h-3.5 rounded-full shrink-0 ring-1 ring-black/25"
                    style={{ background: sc.pal.sky2 }}
                  />
                  {sc.name}
                </button>
              );
            })}
          </div>
        </section>

        {/* 3. Vídeo */}
        <section className="rounded-2xl bg-[#19173e]/85 border border-[#e8c86a]/20 p-4 shadow-[0_10px_30px_rgba(0,0,0,0.32)]">
          <h2 className="font-display italic text-lg tracking-wide text-[#e8c86a] mb-3">
            Configurações de Vídeo
          </h2>
          <div className="flex flex-wrap gap-4 items-center">
            <label className="flex items-center gap-2 text-sm text-[#e8def0]">
              <span>Formato</span>
              <select
                value={layout}
                onChange={(e) => setLayout(e.target.value as LayoutKey)}
                className="min-h-[40px] rounded-xl border border-[#e8c86a]/30 px-3 bg-[#1d1b40] text-[#f8f0e3] text-sm cursor-pointer"
              >
                <option value="l">Paisagem 1920×1080</option>
                <option value="p">Retrato 1080×1920</option>
                <option value="q">Quadrado 1080×1080</option>
              </select>
            </label>

            <label className="flex items-center gap-2 text-sm text-[#e8def0]">
              <span>Quadros/s</span>
              <select
                value={fps}
                onChange={(e) => setFps(Number(e.target.value))}
                className="min-h-[40px] rounded-xl border border-[#e8c86a]/30 px-3 bg-[#1d1b40] text-[#f8f0e3] text-sm tabular-nums cursor-pointer"
              >
                <option value={24}>24</option>
                <option value={30}>30</option>
                <option value={60}>60</option>
              </select>
            </label>

            <label className="flex items-center gap-2 text-sm text-[#e8def0]">
              <span>Qualidade</span>
              <select
                value={quality}
                onChange={(e) => setQuality(e.target.value as QualityKey)}
                className="min-h-[40px] rounded-xl border border-[#e8c86a]/30 px-3 bg-[#1d1b40] text-[#f8f0e3] text-sm cursor-pointer"
              >
                <option value="leve">Leve</option>
                <option value="padrao">Padrão</option>
                <option value="alta">Alta</option>
              </select>
            </label>

            <label className="flex items-center gap-2 text-sm text-[#e8def0]">
              <span>Duração</span>
              <input
                type="number"
                min={0}
                max={10}
                value={durMin}
                onChange={(e) => {
                  const raw = parseInt(e.target.value, 10);
                  const m = Math.max(0, Math.min(10, Number.isNaN(raw) ? 0 : raw));
                  setDurMin(m);
                  if (m === 10 && durSec > 0) setDurSec(0);
                  if (m === 0 && durSec < 5) setDurSec(5);
                }}
                className="min-h-[40px] w-16 rounded-xl border border-[#e8c86a]/30 px-2 bg-[#1d1b40] text-[#f8f0e3] text-center text-sm tabular-nums"
              />
              <span>min</span>
              <input
                type="number"
                min={durMin === 0 ? 5 : 0}
                max={durMin === 10 ? 0 : 59}
                value={durSec}
                onChange={(e) => {
                  const raw = parseInt(e.target.value, 10);
                  const val = Number.isNaN(raw) ? 0 : raw;
                  const minS = durMin === 0 ? 5 : 0;
                  const maxS = durMin === 10 ? 0 : 59;
                  setDurSec(Math.max(minS, Math.min(maxS, val)));
                }}
                className="min-h-[40px] w-16 rounded-xl border border-[#e8c86a]/30 px-2 bg-[#1d1b40] text-[#f8f0e3] text-center text-sm tabular-nums"
              />
              <span>s</span>
              <span className="text-xs text-[#b8a4d4] tabular-nums">
                ({String(Math.floor(totalSecs / 60)).padStart(2, '0')}:
                {String(totalSecs % 60).padStart(2, '0')})
              </span>
            </label>
          </div>

          <div className="flex flex-wrap gap-5 mt-3.5">
            <label className="inline-flex items-center gap-2 text-sm text-[#d8ccf0] cursor-pointer select-none">
              <input
                type="checkbox"
                checked={showLyric}
                onChange={(e) => setShowLyric(e.target.checked)}
                className="w-4 h-4 accent-[#e8c86a] cursor-pointer"
              />
              Letra da canção
            </label>
            <label className="inline-flex items-center gap-2 text-sm text-[#d8ccf0] cursor-pointer select-none">
              <input
                type="checkbox"
                checked={showCam}
                onChange={(e) => setShowCam(e.target.checked)}
                className="w-4 h-4 accent-[#e8c86a] cursor-pointer"
              />
              Câmera com leve movimento
            </label>
            <label className="inline-flex items-center gap-2 text-sm text-[#d8ccf0] cursor-pointer select-none">
              <input
                type="checkbox"
                checked={showGrain}
                onChange={(e) => setShowGrain(e.target.checked)}
                className="w-4 h-4 accent-[#e8c86a] cursor-pointer"
              />
              Textura de papel
            </label>
            <label className="inline-flex items-center gap-2 text-sm text-[#d8ccf0] cursor-pointer select-none">
              <input
                type="checkbox"
                checked={showBreath}
                onChange={(e) => setShowBreath(e.target.checked)}
                className="w-4 h-4 accent-[#e8c86a] cursor-pointer"
              />
              Guia de respiração
            </label>
          </div>
        </section>

        {/* 4. Exportação */}
        <section className="rounded-2xl bg-[#19173e]/85 border border-[#e8c86a]/20 p-4 shadow-[0_10px_30px_rgba(0,0,0,0.32)]">
          <div className="flex flex-wrap items-baseline justify-between gap-2 mb-3">
            <h2 className="font-display italic text-lg tracking-wide text-[#e8c86a]">
              Exportar Vídeo
            </h2>
            <span className="text-xs text-[#9dffd0]">
              H.264 + AAC · formato .mp4
            </span>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              disabled={busy}
              onClick={handleExportMp4}
              className="min-h-[48px] px-6 rounded-full cursor-pointer bg-gradient-to-b from-[#ffe9a0] to-[#e8c86a] text-[#241a3e] font-ui text-sm font-semibold whitespace-nowrap shrink-0 shadow-[0_6px_18px_rgba(0,0,0,0.4)] transition-transform duration-150 hover:-translate-y-0.5 disabled:opacity-45 disabled:cursor-not-allowed disabled:transform-none"
            >
              Renderizar MP4 (offline, alta qualidade)
            </button>

            <button
              type="button"
              disabled={busy}
              onClick={handleLiveClick}
              className="min-h-[48px] px-6 rounded-full cursor-pointer bg-gradient-to-b from-[#8fe0f5] to-[#5cc9e8] text-[#06283a] font-ui text-sm font-semibold whitespace-nowrap shrink-0 shadow-[0_6px_18px_rgba(0,0,0,0.4)] transition-transform duration-150 hover:-translate-y-0.5 disabled:opacity-45 disabled:cursor-not-allowed disabled:transform-none"
            >
              Gravar em tempo real (MP4)
            </button>
          </div>

          <p className="mt-3 text-xs sm:text-sm text-[#b8a4d4] leading-relaxed">
            <strong className="text-[#efe6d4]">Renderizar MP4</strong> desenha quadro a quadro em memória e codifica H.264 + AAC com WebCodecs em um arquivo .mp4 completo. A <strong className="text-[#efe6d4]">gravação em tempo real</strong> reproduz a cena na duração exata usando o codificador nativo do navegador.
          </p>

          {statusMsg && (
            <p className="mt-2.5 font-display italic text-base text-[#ffe9a0]" role="status">
              {statusMsg}
            </p>
          )}
        </section>

        {/* 5. SEO para YouTube Kids */}
        <section className="rounded-2xl bg-[#19173e]/85 border border-[#e8c86a]/20 p-4 sm:p-5 shadow-[0_10px_30px_rgba(0,0,0,0.32)]">
          <div className="flex flex-wrap items-baseline justify-between gap-2 mb-4">
            <h2 className="font-display italic text-xl tracking-wide text-[#e8c86a]">
              SEO para YouTube Kids — {currentCreature.name}
            </h2>
            <span className="text-xs text-[#b8a4d4]">
              Sincronizado com {currentCreature.name} · {SCENES[scene].name} · {layout === 'p' ? 'YouTube Shorts' : 'Vídeo padrão'}
            </span>
          </div>

          {/* Filtros do canal & público */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 pb-4 border-b border-white/10">
            <div>
              <div className="text-xs text-[#b8a4d4] mb-2">Público infantil</div>
              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    ['bebes', 'Bebês (0–2)'],
                    ['infantil', 'Infantil (3–6)'],
                    ['familia', 'Toda a Família'],
                  ] as [KidAudience, string][]
                ).map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setSeoAudience(key)}
                    className={`min-h-[38px] px-3.5 rounded-lg text-xs font-medium whitespace-nowrap cursor-pointer transition-colors ${
                      seoAudience === key
                        ? 'bg-[#e8c86a] text-[#241a3e]'
                        : 'bg-white/[0.06] text-[#efe6d4] hover:bg-white/[0.12]'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="text-xs text-[#b8a4d4] mb-2">Foco da busca</div>
              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    ['sono', 'Sono Profundo'],
                    ['fantasia', 'História Mágica'],
                    ['calma', 'Acalmar & Respirar'],
                  ] as [SeoFocus, string][]
                ).map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setSeoFocus(key)}
                    className={`min-h-[38px] px-3.5 rounded-lg text-xs font-medium whitespace-nowrap cursor-pointer transition-colors ${
                      seoFocus === key
                        ? 'bg-[#e8c86a] text-[#241a3e]'
                        : 'bg-white/[0.06] text-[#efe6d4] hover:bg-white/[0.12]'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs text-[#b8a4d4] mb-2" htmlFor="channel-name-input">
                Nome do seu canal (opcional)
              </label>
              <input
                id="channel-name-input"
                type="text"
                value={channelName}
                onChange={(e) => setChannelName(e.target.value)}
                placeholder="Ex: Mundo dos Sonhos Kids"
                className="w-full min-h-[38px] rounded-xl border border-[#e8c86a]/30 px-3 bg-[#1d1b40] text-[#f8f0e3] text-sm placeholder:text-[#b8a4d4]/50"
              />
            </div>
          </div>

          {/* Títulos otimizados */}
          <div className="py-4 border-b border-white/10">
            <div className="flex flex-wrap items-baseline justify-between gap-2 mb-2.5">
              <h3 className="font-display italic text-lg text-[#f0dca8]">
                Opções de Título
              </h3>
              <span className="text-xs text-[#b8a4d4] tabular-nums">
                Recomendado até 70 caracteres para leitura no celular
              </span>
            </div>

            <div className="flex flex-col gap-2">
              {seoData.titles.map((title, idx) => {
                const isSelected = selectedTitleIdx === idx;
                const isCopied = copiedKey === `title-${idx}`;
                return (
                  <div
                    key={idx}
                    className={`flex flex-col sm:flex-row sm:items-center justify-between gap-2 rounded-xl px-3.5 py-2.5 border transition-colors ${
                      isSelected
                        ? 'bg-[#262254]/90 border-[#e8c86a]/45'
                        : 'bg-white/[0.03] border-white/10'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setSelectedTitleIdx(idx)}
                      className="text-left text-sm text-[#f8f0e3] flex-1 cursor-pointer"
                    >
                      {title}
                    </button>
                    <div className="flex items-center gap-3 shrink-0">
                      <span
                        className={`text-xs tabular-nums ${
                          title.length <= 70 ? 'text-[#9dffd0]' : 'text-[#ffe9a0]'
                        }`}
                      >
                        {title.length} / 100
                      </span>
                      <button
                        type="button"
                        onClick={() => void copyText(`title-${idx}`, title)}
                        className="inline-flex items-center gap-1.5 min-h-[34px] px-3 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-medium text-[#f8f0e3] whitespace-nowrap cursor-pointer"
                      >
                        {isCopied ? <Check className="w-3.5 h-3.5 text-[#9dffd0]" /> : <Copy className="w-3.5 h-3.5" />}
                        {isCopied ? 'Copiado' : 'Copiar'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Descrição & Tags lado a lado */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 py-4 border-b border-white/10">
            <div>
              <div className="flex items-center justify-between gap-2 mb-2">
                <h3 className="font-display italic text-lg text-[#f0dca8]">
                  Descrição com Letra e Capítulos
                </h3>
                <button
                  type="button"
                  onClick={() => void copyText('desc', seoData.description)}
                  className="inline-flex items-center gap-1.5 min-h-[34px] px-3 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-medium text-[#f8f0e3] whitespace-nowrap cursor-pointer"
                >
                  {copiedKey === 'desc' ? <Check className="w-3.5 h-3.5 text-[#9dffd0]" /> : <Copy className="w-3.5 h-3.5" />}
                  {copiedKey === 'desc' ? 'Copiado' : 'Copiar descrição'}
                </button>
              </div>
              <textarea
                readOnly
                value={seoData.description}
                rows={11}
                className="w-full rounded-xl border border-white/15 bg-[#121030] p-3 text-xs sm:text-sm text-[#e8def0] leading-relaxed resize-y focus:outline-none focus:border-[#e8c86a]/50"
              />
            </div>

            <div className="flex flex-col justify-between gap-4">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                  <div className="flex items-baseline gap-2">
                    <h3 className="font-display italic text-lg text-[#f0dca8]">
                      Tags do Vídeo
                    </h3>
                    <span className="text-xs text-[#b8a4d4] tabular-nums">
                      {activeTagsString.length} / 500 caracteres
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => void copyText('tags', activeTagsString)}
                    className="inline-flex items-center gap-1.5 min-h-[34px] px-3 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-medium text-[#f8f0e3] whitespace-nowrap cursor-pointer"
                  >
                    {copiedKey === 'tags' ? <Check className="w-3.5 h-3.5 text-[#9dffd0]" /> : <Copy className="w-3.5 h-3.5" />}
                    {copiedKey === 'tags' ? 'Copiado' : 'Copiar tags'}
                  </button>
                </div>

                <p className="text-xs text-[#b8a4d4] mb-2.5">
                  Clique em qualquer palavra-chave para ativar ou remover da lista final:
                </p>

                <div className="flex flex-wrap gap-1.5">
                  {seoData.tags.map((tag) => {
                    const active = !disabledTags.includes(tag);
                    return (
                      <button
                        key={tag}
                        type="button"
                        onClick={() => handleToggleTag(tag)}
                        className={`min-h-[32px] px-2.5 rounded-lg text-xs cursor-pointer transition-colors ${
                          active
                            ? 'bg-[#2d2861] text-[#f8f0e3] border border-[#e8c86a]/30 hover:bg-[#383276]'
                            : 'bg-white/[0.03] text-[#b8a4d4]/45 border border-white/10 line-through'
                        }`}
                      >
                        {tag}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="pt-3 border-t border-white/10">
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <h4 className="text-xs font-medium text-[#e8c86a]">Hashtags recomendadas</h4>
                  <button
                    type="button"
                    onClick={() => void copyText('hashtags', seoData.hashtags.join(' '))}
                    className="inline-flex items-center gap-1 text-xs text-[#d8ccf0] hover:text-white cursor-pointer"
                  >
                    {copiedKey === 'hashtags' ? <Check className="w-3.5 h-3.5 text-[#9dffd0]" /> : <Copy className="w-3.5 h-3.5" />}
                    {copiedKey === 'hashtags' ? 'Copiado' : 'Copiar'}
                  </button>
                </div>
                <p className="text-sm text-[#9dffd0]">{seoData.hashtags.join(' ')}</p>
              </div>
            </div>
          </div>

          {/* Miniatura PNG, Ficha .txt & Diretrizes YouTube Kids */}
          <div className="pt-4 grid grid-cols-1 lg:grid-cols-2 gap-5 items-start">
            <div>
              <h3 className="font-display italic text-lg text-[#f0dca8] mb-2">
                Miniatura e Kit de Publicação
              </h3>
              <p className="text-xs text-[#b8a4d4] mb-3">
                Texto sugerido na capa: <strong className="text-[#ffe9a0]">{seoData.thumbnailHooks[0]}</strong> · Canção de Ninar Suave
              </p>

              <label className="inline-flex items-center gap-2 text-xs sm:text-sm text-[#d8ccf0] cursor-pointer select-none mb-3.5">
                <input
                  type="checkbox"
                  checked={thumbWithText}
                  onChange={(e) => setThumbWithText(e.target.checked)}
                  className="w-4 h-4 accent-[#e8c86a] cursor-pointer"
                />
                Incluir título chamativo na miniatura PNG
              </label>

              <div className="flex flex-wrap gap-2.5">
                <button
                  type="button"
                  onClick={handleDownloadThumbnail}
                  className="inline-flex items-center gap-2 min-h-[42px] px-4 rounded-full cursor-pointer bg-gradient-to-b from-[#ffe9a0] to-[#e8c86a] text-[#241a3e] text-xs sm:text-sm font-semibold whitespace-nowrap hover:-translate-y-0.5 transition-transform"
                >
                  <ImageIcon className="w-4 h-4" />
                  Baixar miniatura (.png)
                </button>

                <button
                  type="button"
                  onClick={handleDownloadSeoSheet}
                  className="inline-flex items-center gap-2 min-h-[42px] px-4 rounded-full cursor-pointer bg-white/10 hover:bg-white/15 text-[#f8f0e3] border border-white/15 text-xs sm:text-sm font-medium whitespace-nowrap hover:-translate-y-0.5 transition-transform"
                >
                  <Download className="w-4 h-4" />
                  Baixar ficha SEO (.txt)
                </button>
              </div>
            </div>

            <div>
              <h3 className="font-display italic text-lg text-[#f0dca8] mb-2">
                Boas Práticas YouTube Kids (COPPA)
              </h3>
              <ul className="space-y-1.5 text-xs text-[#d8ccf0] leading-relaxed list-disc pl-4">
                {seoData.coppaNotes.map((note, i) => (
                  <li key={i}>{note}</li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      </main>

      {/* Overlay: render offline */}
      {expOpen && (
        <div className="fixed inset-0 z-50 bg-[#050512]/90 backdrop-blur-sm flex items-center justify-center p-5">
          <div className="w-full max-w-[540px] rounded-2xl bg-[#1c1944] border border-[#e8c86a]/30 p-6 text-center shadow-2xl">
            <div className="font-display italic text-2xl text-[#f0dca8] mb-4">{expTitle}</div>
            <div className="h-3.5 rounded-lg bg-white/10 overflow-hidden">
              <div
                className="h-full rounded-lg bg-gradient-to-r from-[#e8c86a] via-[#ffe9a0] to-[#7dffc8] transition-all duration-150"
                style={{ width: `${Math.max(0, Math.min(100, expPct * 100)).toFixed(1)}%` }}
              />
            </div>
            <div className="font-display italic text-base text-[#cfc0e8] mt-3.5 mb-5 min-h-[2.5rem] tabular-nums">
              {expSub}
            </div>
            <button
              type="button"
              onClick={() => {
                cancelRef.current = true;
                setExpSub('Cancelando…');
              }}
              className="min-h-[44px] px-6 rounded-full cursor-pointer bg-gradient-to-b from-[#ff96a8] to-[#f0708a] text-white font-ui text-sm font-semibold shadow-md hover:-translate-y-0.5 transition-transform"
            >
              Cancelar
            </button>
          </div>
        </div>
      )}

      {/* Overlay: gravação em tempo real */}
      {liveOpen && (
        <div className="fixed inset-0 z-50 bg-[#050512]/95 flex flex-col items-center justify-center gap-4 p-5">
          <div className="relative flex items-center justify-center">
            <div ref={liveWrapRef} />
            {liveCount && (
              <div className="fixed inset-0 flex items-center justify-center pointer-events-none">
                <span className="font-display italic text-8xl sm:text-9xl text-[#ffe9a0] drop-shadow-[0_0_50px_rgba(232,200,106,0.65)]">
                  {liveCount}
                </span>
              </div>
            )}
          </div>
          <div className="flex flex-wrap items-center justify-center gap-4 rounded-2xl bg-[#0a0a1e]/90 border border-rose-400/30 px-5 py-3">
            <span className="font-display italic text-lg text-[#ffd9de] tabular-nums">{liveTxt}</span>
            <button
              type="button"
              onClick={() => liveStopRef.current?.()}
              className="min-h-[42px] px-5 rounded-full cursor-pointer bg-gradient-to-b from-[#ff96a8] to-[#f0708a] text-white font-ui text-sm font-semibold shadow-md hover:-translate-y-0.5 transition-transform"
            >
              Parar e salvar
            </button>
          </div>
        </div>
      )}

      {/* Modal de confirmação WebM (substitui window.confirm) */}
      {webmPromptOpen && (
        <div className="fixed inset-0 z-50 bg-[#050512]/85 backdrop-blur-sm flex items-center justify-center p-5">
          <div className="w-full max-w-[460px] rounded-2xl bg-[#1c1944] border border-[#e8c86a]/30 p-6 shadow-2xl">
            <h3 className="font-display italic text-2xl text-[#f0dca8] mb-2">
              Gravação em WebM
            </h3>
            <p className="text-sm text-[#d8ccf0] leading-relaxed mb-5">
              Este navegador só grava em tempo real no formato WebM. Deseja continuar em WebM ou cancelar para usar o botão Renderizar MP4?
            </p>
            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setWebmPromptOpen(false)}
                className="min-h-[42px] px-5 rounded-full cursor-pointer bg-white/10 text-[#efe6d4] text-sm font-medium hover:bg-white/15"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={() => {
                  setWebmPromptOpen(false);
                  const mt = pickLiveMime();
                  if (mt) void startLiveRecording(mt);
                }}
                className="min-h-[42px] px-5 rounded-full cursor-pointer bg-gradient-to-b from-[#8fe0f5] to-[#5cc9e8] text-[#06283a] text-sm font-semibold"
              >
                Gravar em WebM
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
