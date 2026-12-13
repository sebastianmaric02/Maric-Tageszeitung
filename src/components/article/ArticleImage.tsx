import { Newspaper } from "lucide-react";
import type { ArticleImage as ArticleImageType, ImageTone } from "@/lib/types";
import { cn } from "@/lib/format";
import { RemoteImage } from "./RemoteImage";

/** Stimmungsvolle Farbverläufe als Platzhalter, bis echte Bilder vorliegen */
const TONES: Record<ImageTone, string> = {
  alpine: "from-[#c9d6df] via-[#8fa5b5] to-[#3e5566]",
  rhine: "from-[#cbd9d6] via-[#6f9b9a] to-[#1f4a52]",
  slate: "from-[#d5d5d2] via-[#8b8d8f] to-[#33373b]",
  sand: "from-[#efe6d6] via-[#cbb48e] to-[#7a6444]",
  forest: "from-[#d6dfcf] via-[#8ba07c] to-[#34472d]",
  night: "from-[#a9adc0] via-[#4b4f6b] to-[#14162a]",
  bordeaux: "from-[#ecd5d0] via-[#b2655c] to-[#5a1616]",
  paper: "from-[#f6f3ec] via-[#ddd5c6] to-[#9b907c]",
};

const RATIOS = {
  wide: "aspect-[16/9]",
  classic: "aspect-[3/2]",
  square: "aspect-square",
  hero: "aspect-[4/3] sm:aspect-[16/9]",
} as const;

interface Props {
  image: ArticleImageType;
  ratio?: keyof typeof RATIOS;
  priority?: boolean;
  /** veraltet, wird ignoriert (Bilder kommen direkt vom Verlag) */
  sizes?: string;
  showLabel?: boolean;
  className?: string;
}

function Placeholder({ image }: { image: ArticleImageType }) {
  return (
    <div role="img" aria-label={`Platzhalterbild: ${image.alt}`} className={cn("absolute inset-0 bg-gradient-to-br", TONES[image.tone])}>
      {/* feine Struktur wie Druckraster */}
      <div
        className="absolute inset-0 opacity-[0.18] mix-blend-overlay"
        style={{
          backgroundImage: "radial-gradient(circle at 1px 1px, #fff 1px, transparent 0)",
          backgroundSize: "6px 6px",
        }}
      />
      {/* stilisierte Horizontlinie */}
      <svg className="absolute inset-x-0 bottom-0 h-1/2 w-full text-black/20" viewBox="0 0 400 100" preserveAspectRatio="none" aria-hidden>
        <path d="M0 70 L60 40 L110 62 L170 22 L230 58 L290 30 L350 55 L400 38 L400 100 L0 100 Z" fill="currentColor" />
      </svg>
      <Newspaper className="absolute left-1/2 top-1/2 h-8 w-8 -translate-x-1/2 -translate-y-1/2 text-white/45" aria-hidden />
    </div>
  );
}

/** Bild eines Artikels: Verlagsbild (direkt vom Verlag geladen) oder gestalteter Platzhalter */
export function ArticleImage({ image, ratio = "classic", priority, showLabel = true, className }: Props) {
  return (
    <div className={cn("relative overflow-hidden bg-paper-soft", RATIOS[ratio], className)}>
      {image.src ? (
        <RemoteImage src={image.src} alt={image.alt} priority={priority} fallback={<Placeholder image={image} />} />
      ) : (
        <Placeholder image={image} />
      )}
      {showLabel && (
        <span className="absolute bottom-2 left-2 bg-white/90 px-1.5 py-0.5 font-sans text-[10px] font-medium uppercase tracking-wider text-graphite">
          {image.src ? image.credit : "Beispielbild"}
        </span>
      )}
    </div>
  );
}
