import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import {
  AbsoluteFill,
  Easing,
  Sequence,
  continueRender,
  delayRender,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { Audio } from "@remotion/media";
import type { CSSProperties } from "react";

/* ---------- Types (mengikuti props/remotion-props.json) ---------- */
type Anim = { animasi: string; frame: number; durasi: number } | null;
type Gerak = { animasi: string; bagian: string | null; kecepatan: number; kekuatan: number };
type Elemen = {
  id: string; aset: string; x: number; y: number; skala: number; rotasi: number;
  lapisan: number; cermin: boolean; masuk: Anim; gerak: Gerak[];
  pindah: { frame: number; x: number; y: number }[] | null; keluar: Anim;
};
type Teks = {
  teks: string; mulaiFrame: number; durasiFrame: number;
  posisi: string | { x: number; y: number }; gaya: string; animasi: string;
};
type Adegan = {
  id: string; mulaiFrame: number; durasiFrame: number; latar: string;
  elemen: Elemen[]; teksLayar: Teks[];
  transisi: { jenis: string; durasiFrame: number };
};
type Subtitle = { teks: string; mulaiFrame: number; selesaiFrame: number; kataKunci: string[] };
type Aset = { id: string; file: string };
export type VideoProps = {
  meta: { lebar: number; tinggi: number };
  palet: Record<string, string>;
  audio: { voiceover: string | null; musik: string | null; volumeMusik: number };
  aset: Aset[];
  adegan: Adegan[];
  subtitle: Subtitle[];
};

const Ctx = React.createContext<VideoProps | null>(null);
const useProps = () => React.useContext(Ctx)!;
const ease = Easing.bezier(0.22, 1, 0.36, 1);

/* ---------- SVG inline, bagian-bagian bisa dianimasikan ---------- */
const svgCache = new Map<string, string>();

const useSvg = (file: string) => {
  const [svg, setSvg] = useState<string | null>(svgCache.get(file) ?? null);
  useEffect(() => {
    if (svgCache.has(file)) {
      setSvg(svgCache.get(file)!);
      return;
    }
    const h = delayRender(`svg ${file}`);
    fetch(staticFile(file))
      .then((r) => r.text())
      .then((t) => {
        svgCache.set(file, t);
        setSvg(t);
        continueRender(h);
      })
      .catch((e) => {
        console.error(e);
        continueRender(h);
      });
  }, [file]);
  return svg;
};

const partTransform = (g: Gerak, t: number): string => {
  const s = g.kecepatan * t; // t dalam detik
  switch (g.animasi) {
    case "goyang": return `rotate(${Math.sin(s * Math.PI * 2) * g.kekuatan}deg)`;
    case "getar": return `translate(${Math.sin(s * 40) * g.kekuatan * 0.4}px, ${Math.cos(s * 47) * g.kekuatan * 0.4}px)`;
    case "melayang": return `translateY(${Math.sin(s * Math.PI * 2) * g.kekuatan}px)`;
    case "putar": return `rotate(${s * 360}deg)`;
    case "denyut": return `scale(${1 + Math.sin(s * Math.PI * 2) * 0.05 * g.kekuatan})`;
    default: return "";
  }
};

const Character: React.FC<{ el: Elemen; file: string; t: number }> = ({ el, file, t }) => {
  const svg = useSvg(file);
  const ref = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const root = ref.current;
    if (!root) return;
    for (const g of el.gerak) {
      const targets: Element[] = g.bagian
        ? Array.from(root.querySelectorAll(`#${CSS.escape(g.bagian)}`))
        : [root.querySelector("svg")!].filter(Boolean);
      for (const n of targets) {
        const node = n as SVGElement | HTMLElement;
        if (g.animasi === "bersinar") {
          node.style.opacity = String(0.65 + 0.35 * Math.sin(g.kecepatan * t * Math.PI * 2));
          continue;
        }
        const poros = node.getAttribute("data-poros");
        const [px, py] = poros ? poros.split(/\s+/).map(Number) : [256, 256];
        node.style.transformBox = "view-box";
        node.style.transformOrigin = `${px}px ${py}px`;
        node.style.transform = partTransform(g, t);
      }
    }
  });

  return (
    <div
      ref={ref}
      style={{ width: 512, height: 512, transform: el.cermin ? "scaleX(-1)" : undefined }}
      dangerouslySetInnerHTML={{ __html: svg ?? "" }}
    />
  );
};

/* ---------- Elemen dengan animasi masuk / pindah / keluar ---------- */
const Item: React.FC<{ el: Elemen; frame: number; fps: number }> = ({ el, frame, fps }) => {
  const { aset } = useProps();
  const def = aset.find((a) => a.id === el.aset);
  if (!def) return null;

  let x = el.x, y = el.y, scale = el.skala, opacity = 1;

  if (el.pindah && el.pindah.length > 1) {
    const fr = el.pindah.map((p) => p.frame);
    x = interpolate(frame, fr, el.pindah.map((p) => p.x), { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
    y = interpolate(frame, fr, el.pindah.map((p) => p.y), { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  }

  const m = el.masuk;
  if (m) {
    if (frame < m.frame) return null;
    const p = interpolate(frame, [m.frame, m.frame + m.durasi], [0, 1], { extrapolateRight: "clamp", easing: ease });
    switch (m.animasi) {
      case "pop": {
        const s = spring({ frame: frame - m.frame, fps, durationInFrames: m.durasi + 6, config: { damping: 9 } });
        scale *= s; opacity = Math.min(1, p * 3); break;
      }
      case "tumbuh": scale *= 0.1 + 0.9 * p; opacity = Math.min(1, p * 4); break;
      case "zoom-in": scale *= 0.5 + 0.5 * p; opacity = p; break;
      case "muncul": opacity = p; break;
      case "geser-kiri": x += (1 - p) * -700; break;
      case "geser-kanan": x += (1 - p) * 700; break;
      case "geser-atas": y += (1 - p) * -900; break;
      case "geser-bawah": y += (1 - p) * 900; break;
    }
  }

  const k = el.keluar;
  if (k) {
    if (frame >= k.frame + k.durasi) return null;
    const p = interpolate(frame, [k.frame, k.frame + k.durasi], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
    if (k.animasi === "zoom-out") scale *= 1 - 0.6 * p;
    opacity *= 1 - p;
  }

  return (
    <div
      style={{
        position: "absolute", left: x, top: y, width: 512, height: 512, opacity,
        zIndex: el.lapisan,
        transform: `translate(-50%, -50%) rotate(${el.rotasi}deg) scale(${scale})`,
      }}
    >
      <Character el={el} file={def.file} t={frame / fps} />
    </div>
  );
};

/* ---------- Teks layar ---------- */
const TeksLayar: React.FC<{ tx: Teks; frame: number; fps: number }> = ({ tx, frame, fps }) => {
  const { palet } = useProps();
  const local = frame - tx.mulaiFrame;
  if (local < 0 || local > tx.durasiFrame) return null;
  const s = spring({ frame: local, fps, durationInFrames: 14, config: { damping: 10 } });
  const out = interpolate(local, [tx.durasiFrame - 6, tx.durasiFrame], [1, 0], { extrapolateLeft: "clamp" });

  const base: Record<string, CSSProperties> = {
    judul: { fontSize: 112, color: palet.terang, background: palet.utama, padding: "12px 36px" },
    label: { fontSize: 66, color: palet.gelap, background: palet.aksen, padding: "10px 30px" },
    angka: { fontSize: 190, color: palet.aksen, background: palet.gelap, padding: "8px 44px" },
  };
  const pos: CSSProperties =
    typeof tx.posisi === "object"
      ? { left: tx.posisi.x, top: tx.posisi.y }
      : tx.posisi === "tengah"
        ? { left: 540, top: 960 }
        : { left: 540, top: 300 };

  return (
    <div
      style={{
        position: "absolute", ...pos, zIndex: 50, maxWidth: 980, textAlign: "center",
        transform: `translate(-50%, -50%) scale(${s})`, opacity: out,
        fontFamily: "Impact, 'Arial Black', sans-serif", fontWeight: 900, lineHeight: 1.05,
        borderRadius: 24, border: `8px solid ${palet.gelap}`, boxShadow: `0 10px 0 ${palet.gelap}`,
        textTransform: "uppercase", ...base[tx.gaya],
      }}
    >
      {tx.teks}
    </div>
  );
};

/* ---------- Adegan + transisi ---------- */
const SceneView: React.FC<{ scene: Adegan }> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const { aset } = useProps();
  const bg = aset.find((a) => a.id === scene.latar);

  const { jenis, durasiFrame: d } = scene.transisi;
  let style: CSSProperties = {};
  if (d > 0 && frame < d) {
    const p = interpolate(frame, [0, d], [0, 1], { easing: ease });
    if (jenis === "fade") style = { opacity: p };
    if (jenis === "geser") style = { transform: `translateX(${(1 - p) * width}px)` };
    if (jenis === "zoom") style = { opacity: p, transform: `scale(${1.3 - 0.3 * p})` };
  }

  return (
    <AbsoluteFill style={style}>
      {bg && <BgImage file={bg.file} w={width} h={height} />}
      {scene.elemen.map((el) => (
        <Item key={el.id} el={el} frame={frame} fps={fps} />
      ))}
      {scene.teksLayar.map((tx, i) => (
        <TeksLayar key={i} tx={tx} frame={frame} fps={fps} />
      ))}
    </AbsoluteFill>
  );
};

const BgImage: React.FC<{ file: string; w: number; h: number }> = ({ file, w, h }) => (
  <img src={staticFile(file)} width={w} height={h} style={{ position: "absolute", inset: 0 }} />
);

/* ---------- Subtitle ---------- */
const Subtitles: React.FC = () => {
  const frame = useCurrentFrame();
  const { subtitle, palet } = useProps();
  const sub = subtitle.find((s) => frame >= s.mulaiFrame && frame < s.selesaiFrame);
  if (!sub) return null;
  const words = sub.teks.split(" ");
  const keys = sub.kataKunci.map((k) => k.toLowerCase());
  return (
    <div
      style={{
        position: "absolute", left: 60, right: 60, bottom: 220, textAlign: "center", zIndex: 100,
        fontFamily: "'Arial Black', Impact, sans-serif", fontWeight: 900, fontSize: 68, lineHeight: 1.2,
        color: palet.terang, WebkitTextStroke: `10px ${palet.gelap}`, paintOrder: "stroke fill",
      }}
    >
      {words.map((w, i) => (
        <span key={i} style={{ color: keys.includes(w.toLowerCase().replace(/[.,?!]/g, "")) ? palet.aksen : palet.terang }}>
          {w}{" "}
        </span>
      ))}
    </div>
  );
};

/* ---------- Komposisi utama ---------- */
export const Video: React.FC<VideoProps> = (props) => {
  return (
    <Ctx.Provider value={props}>
      <AbsoluteFill style={{ backgroundColor: props.palet.latar }}>
        {props.adegan.map((s) => (
          <Sequence key={s.id} from={s.mulaiFrame} durationInFrames={s.durasiFrame} name={s.id}>
            <SceneView scene={s} />
          </Sequence>
        ))}
        <Subtitles />
        {props.audio.voiceover && <Audio src={staticFile(props.audio.voiceover)} />}
        {props.audio.musik && <Audio src={staticFile(props.audio.musik)} volume={props.audio.volumeMusik} loop />}
      </AbsoluteFill>
    </Ctx.Provider>
  );
};
