import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { geoCircle, geoGraticule10, geoOrthographic, geoPath, type GeoPermissibleObjects } from "d3-geo";
import { feature } from "topojson-client";
import type { GeometryCollection, Topology } from "topojson-specification";
import world50 from "world-atlas/countries-50m.json";
import world10 from "world-atlas/countries-10m.json";

export type GlobeSpec = {
  urutan: { aksi: string; frame: number; durasi: number; kecepatan?: number; lat?: number; lon?: number; zoom?: number }[];
  sorot: { kode: string; isi: string; mulaiFrame: number }[];
  pin: { lat: number; lon: number; label: string; mulaiFrame: number }[];
  /** Garis tanggal yang bergeser dari posisi `dari` ke posisi `ke` (titik [lon, lat]). */
  garisTanggal?: { dari: [number, number][]; ke: [number, number][]; mulaiFrame: number; durasi: number } | null;
  /** Keadaan awal globe, supaya adegan bersambung mulus. */
  awal?: { lat: number; lon: number; zoom: number };
};

// kode ISO 3 huruf -> kode numerik di world-atlas
const ISO: Record<string, string> = { WSM: "882", ASM: "016", NZL: "554", AUS: "036", USA: "840", IDN: "360" };

const toFeatures = (w: unknown) => {
  const t = w as Topology<{ countries: GeometryCollection }>;
  return feature(t, t.objects.countries).features;
};
const land50 = toFeatures(world50);
const detail = toFeatures(world10);

const R = 430;
const CY = 860;
const ease = Easing.inOut(Easing.cubic);

const view = (spec: GlobeSpec, frame: number) => {
  let { lat, lon, zoom } = spec.awal ?? { lat: 0, lon: 100, zoom: 1 };
  let lock: { lat: number; lon: number; frame: number } | null = null;
  let target = { lat, lon };
  for (const a of spec.urutan) {
    if (frame < a.frame) break;
    const p = ease(Math.min(1, (frame - a.frame) / Math.max(1, a.durasi)));
    if (a.aksi === "putar") {
      lon += (Math.min(frame - a.frame, a.durasi) / 30) * (a.kecepatan ?? 0.1) * 360;
    } else if (a.aksi === "ke-lokasi") {
      const d = ((((a.lon! - lon) % 360) + 540) % 360) - 180; // jalur terpendek
      lon += d * p;
      lat += (a.lat! - lat) * p;
      target = { lat: a.lat!, lon: a.lon! };
    } else if (a.aksi === "kunci") {
      lock = { ...target, frame: a.frame };
    } else if (a.aksi === "zoom-in" || a.aksi === "zoom-out") {
      const to = a.aksi === "zoom-out" ? 1 : a.zoom!;
      zoom = zoom * Math.pow(to / zoom, p); // eksponensial supaya terasa rata
      lock = null;
    }
  }
  return { lat, lon, zoom, lock };
};

export const Globe: React.FC<{ spec: GlobeSpec; palet: Record<string, string>; font: string }> = ({ spec, palet, font }) => {
  const frame = useCurrentFrame();
  const { lat, lon, zoom, lock } = view(spec, frame);
  const radius = R * zoom;
  const projection = geoOrthographic()
    .scale(radius)
    .translate([540, CY])
    .rotate([-lon, -lat])
    .clipAngle(90)
    .clipExtent([[-200, -200], [1280, 2120]])
    .precision(0.5);
  const path = geoPath(projection);
  const d = (o: GeoPermissibleObjects) => path(o) ?? "";
  const front = (lo: number, la: number) => {
    const rad = Math.PI / 180;
    return Math.sin(la * rad) * Math.sin(lat * rad) + Math.cos(la * rad) * Math.cos(lat * rad) * Math.cos((lo - lon) * rad) > 0;
  };

  // Negara kecil (Samoa) cuma terlihat bagus di data 10m.
  const codes = Object.values(ISO);
  const layers = zoom > 5 ? detail.filter((f) => codes.includes(String(f.id))) : [];
  const base = zoom > 5 ? land50.filter((f) => !["882", "016"].includes(String(f.id))) : land50;

  const line = spec.garisTanggal;
  let linePts: [number, number][] | null = null;
  if (line) {
    const p = interpolate(frame, [line.mulaiFrame, line.mulaiFrame + line.durasi], [0, 1], {
      extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: ease,
    });
    linePts = line.dari.map(([a, b], i) => [a + (line.ke[i][0] - a) * p, b + (line.ke[i][1] - b) * p]);
  }

  return (
    <AbsoluteFill>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920">
        <defs>
          <radialGradient id="globe-laut" cx="0.4" cy="0.35" r="0.75">
            <stop offset="0%" stopColor="#5cbcf0" />
            <stop offset="100%" stopColor={palet.utama} />
          </radialGradient>
        </defs>
        {[36, 22, 10].map((g, i) => (
          <circle key={g} cx={540} cy={CY} r={radius + g} fill="#8fd3ff" opacity={0.1 + i * 0.08} />
        ))}
        <path d={d({ type: "Sphere" })} fill="url(#globe-laut)" stroke={palet.gelap} strokeWidth={8} />
        <path d={d(geoGraticule10())} fill="none" stroke="#ffffff" strokeOpacity={0.18} strokeWidth={2} />
        {base.map((f, i) => (
          <path key={i} d={d(f)} fill={i % 3 === 0 ? "#f4d58d" : "#5bbd72"} stroke={palet.gelap} strokeWidth={2.5} strokeLinejoin="round" />
        ))}
        {layers.map((f, i) => (
          <path key={i} d={d(f)} fill="#5bbd72" stroke={palet.gelap} strokeWidth={4} strokeLinejoin="round" />
        ))}
        {spec.sorot.map((s) => {
          const set = zoom > 5 ? detail : land50;
          const o = interpolate(frame, [s.mulaiFrame, s.mulaiFrame + 10], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
          const fill = s.isi === "bendera" ? palet.aksen : s.isi;
          return set
            .filter((f) => String(f.id) === ISO[s.kode])
            .map((f, i) => <path key={s.kode + i} d={d(f)} fill={fill} opacity={o} stroke="#ffffff" strokeWidth={2.5} strokeLinejoin="round" />);
        })}
        {linePts && (
          <g>
            <path d={d({ type: "LineString", coordinates: linePts })} fill="none" stroke={palet.gelap} strokeWidth={20} strokeLinecap="round" />
            <path d={d({ type: "LineString", coordinates: linePts })} fill="none" stroke={palet.aksen} strokeWidth={11}
              strokeDasharray="30 22" strokeDashoffset={-frame * 2} strokeLinecap="round" />
          </g>
        )}
        {lock && front(lock.lon, lock.lat) && (() => {
          const [x, y] = projection([lock.lon, lock.lat])!;
          const p = interpolate(frame - lock.frame, [0, 10], [0, 1], { extrapolateRight: "clamp" });
          const r = 160 - 90 * p;
          return (
            <g stroke={palet.aksen} strokeWidth={7} fill="none" opacity={p}>
              <circle cx={x} cy={y} r={r} />
              <path d={`M${x} ${y - r - 50}V${y - r + 25} M${x} ${y + r - 25}V${y + r + 50} M${x - r - 50} ${y}H${x - r + 25} M${x + r - 25} ${y}H${x + r + 50}`} />
              <path d={d(geoCircle().center([lock.lon, lock.lat]).radius(1)())} strokeWidth={0} />
            </g>
          );
        })()}
        {spec.pin.map((p, i) => {
          if (frame < p.mulaiFrame || !front(p.lon, p.lat)) return null;
          const [x, y] = projection([p.lon, p.lat])!;
          const t = frame - p.mulaiFrame;
          const s = interpolate(t, [0, 6, 10], [0, 1.25, 1], { extrapolateRight: "clamp" });
          const pulse = (t % 30) / 30;
          return (
            <g key={i} transform={`translate(${x} ${y})`}>
              <circle r={20 + pulse * 60} fill="none" stroke={palet.aksen} strokeWidth={6} opacity={1 - pulse} />
              <g transform={`scale(${s})`}>
                <path d="M0 0 C-14 -30 -38 -46 -38 -74 A38 38 0 1 1 38 -74 C38 -46 14 -30 0 0 Z" fill={palet.aksen} stroke={palet.gelap} strokeWidth={8} />
                <circle cy={-74} r={14} fill={palet.gelap} />
                <text y={-132} textAnchor="middle" fontFamily={font} fontSize={58} fill="#ffffff" stroke={palet.gelap} strokeWidth={12} paintOrder="stroke">
                  {p.label}
                </text>
              </g>
            </g>
          );
        })}
      </svg>
    </AbsoluteFill>
  );
};
