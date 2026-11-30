import Image from "next/image";
import { media, type MediaKey } from "@/config/media";
import { cn } from "@/lib/utils";

type Scene = "play" | "room" | "music" | "garden" | "welcome";

const scenes: Record<Scene, React.ReactNode> = {
  play: (
    <>
      <rect width="400" height="300" fill="var(--kanu-sand-soft)" />
      <path d="M0 220 Q200 190 400 225 V300 H0Z" fill="var(--kanu-sage)" opacity=".55" />
      <rect x="70" y="150" width="70" height="70" rx="10" fill="var(--kanu-clay)" />
      <rect x="140" y="150" width="70" height="70" rx="10" fill="var(--kanu-forest)" />
      <rect x="105" y="80" width="70" height="70" rx="10" fill="var(--kanu-sand)" />
      <circle cx="290" cy="190" r="38" fill="var(--kanu-paper)" />
      <path d="M252 190a38 38 0 0 1 76 0" fill="var(--kanu-clay)" opacity=".8" />
      <circle cx="330" cy="70" r="26" fill="var(--kanu-paper)" opacity=".8" />
    </>
  ),
  room: (
    <>
      <rect width="400" height="300" fill="var(--kanu-cream)" />
      <path d="M60 230V110a70 70 0 0 1 140 0v120Z" fill="var(--kanu-sage-soft)" stroke="var(--kanu-sage)" strokeWidth="6" />
      <path d="M130 40v190M60 140h140" stroke="var(--kanu-sage)" strokeWidth="5" />
      <rect x="0" y="230" width="400" height="70" fill="var(--kanu-sand)" opacity=".7" />
      <rect x="230" y="200" width="140" height="40" rx="20" fill="var(--kanu-clay)" />
      <circle cx="300" cy="140" r="34" fill="var(--kanu-forest)" opacity=".85" />
      <path d="M300 174v28" stroke="var(--kanu-forest)" strokeWidth="6" />
    </>
  ),
  music: (
    <>
      <rect width="400" height="300" fill="var(--kanu-clay-soft)" />
      <circle cx="140" cy="170" r="70" fill="var(--kanu-forest)" />
      <circle cx="140" cy="170" r="48" fill="var(--kanu-sand)" />
      <circle cx="280" cy="120" r="44" fill="var(--kanu-sage)" />
      <path d="M250 230q30-40 60 0t60 0" stroke="var(--kanu-forest)" strokeWidth="6" fill="none" strokeLinecap="round" />
      <path d="M40 60q30-30 60 0" stroke="var(--kanu-clay)" strokeWidth="6" fill="none" strokeLinecap="round" />
    </>
  ),
  garden: (
    <>
      <rect width="400" height="300" fill="var(--kanu-sage-soft)" />
      <circle cx="310" cy="80" r="40" fill="var(--kanu-sand)" />
      <path d="M0 250 Q100 200 200 240 T400 230 V300 H0Z" fill="var(--kanu-forest)" opacity=".85" />
      <path d="M120 240v-80" stroke="var(--kanu-forest)" strokeWidth="6" />
      <path d="M120 175c0-28 20-44 48-44 0 28-20 44-48 44Z" fill="var(--kanu-sage)" />
      <path d="M120 200c0-22-16-36-38-36 0 22 16 36 38 36Z" fill="var(--kanu-clay)" />
    </>
  ),
  welcome: (
    <>
      <rect width="400" height="300" fill="var(--kanu-paper)" />
      <rect x="40" y="60" width="320" height="180" rx="90" fill="var(--kanu-sand-soft)" />
      <rect x="110" y="150" width="180" height="90" rx="14" fill="var(--kanu-sage)" />
      <circle cx="200" cy="110" r="30" fill="var(--kanu-clay)" />
      <path d="M140 240v30M260 240v30" stroke="var(--kanu-forest)" strokeWidth="6" strokeLinecap="round" />
    </>
  ),
};

/**
 * Marco de imagen: usa la fotografía configurada en `config/media.ts`
 * o, si no existe, una ilustración identificada como referencia.
 */
export function MediaFrame({
  mediaKey,
  scene,
  alt,
  className,
  caption = true,
  priority,
}: {
  mediaKey: MediaKey;
  scene: Scene;
  alt: string;
  className?: string;
  caption?: boolean;
  priority?: boolean;
}) {
  const src = media[mediaKey];
  return (
    <figure className={cn("relative overflow-hidden rounded-2xl bg-sand-soft", className)}>
      {src ? (
        <Image src={src} alt={alt} fill className="object-cover" sizes="(max-width: 768px) 100vw, 50vw" priority={priority} />
      ) : (
        <svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 size-full" role="img" aria-label={`Ilustración de referencia: ${alt}`}>
          {scenes[scene]}
        </svg>
      )}
      {caption && !src ? (
        <figcaption className="absolute bottom-3 left-3 rounded-full bg-paper/85 px-2.5 py-1 text-[0.65rem] font-semibold text-ink-soft backdrop-blur">
          Espacio para fotografía real de Kanu
        </figcaption>
      ) : null}
    </figure>
  );
}
