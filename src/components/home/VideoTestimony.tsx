/**
 * Témoignage filmé d'un apprenant. La vidéo n'est chargée qu'au clic : rien n'est téléchargé
 * (ni appelé chez un tiers) tant que le visiteur ne la demande pas.
 */
import { useState } from "react";
import { Play } from "lucide-react";
import type { PageHome } from "@/types/siteContent";

/** Lien YouTube (youtu.be, watch, shorts) → lecteur sans cookie ; les autres adresses sont gardées. */
function embedUrl(url: string): string {
  const id = url.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|shorts\/|embed\/))([\w-]{11})/)?.[1];
  return id ? `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0` : url;
}

export function VideoTestimony({ video }: { video: NonNullable<PageHome["testimonyVideo"]> }) {
  const [playing, setPlaying] = useState(false);
  const file = video.url.endsWith(".mp4") || video.url.endsWith(".webm");

  return (
    <section className="px-5 pb-20 lg:px-20 lg:pb-24">
      <div className="reveal grid items-center gap-10 bg-surface-sand p-6 lg:grid-cols-12 lg:gap-8 lg:p-12">
        <div className="flex flex-col gap-4 lg:col-span-7">
          <h2 className="font-heading text-[clamp(30px,3.6vw,50px)] font-extrabold leading-[1.08] text-navy">{video.title}</h2>
          <p className="max-w-xl text-lg leading-relaxed text-ink-secondary">{video.description}</p>
        </div>
        <div className="mx-auto aspect-[9/16] w-full max-w-[320px] overflow-hidden rounded-t-[56px] bg-navy lg:col-span-5">
          {!playing ? (
            <button type="button" onClick={() => setPlaying(true)} className="group relative h-full w-full" aria-label={`Lire la vidéo : ${video.title}`}>
              <img src={video.poster} alt={video.posterAlt} width={900} height={1600} loading="lazy" decoding="async" className="h-full w-full object-cover" />
              <span className="absolute bottom-6 left-1/2 flex h-16 w-16 -translate-x-1/2 items-center justify-center rounded-full bg-cta text-white shadow-lg group-hover:bg-navy">
                <Play className="h-7 w-7 translate-x-0.5" fill="currentColor" aria-hidden="true" />
              </span>
            </button>
          ) : file ? (
            <video src={video.url} poster={video.poster} controls autoPlay playsInline className="h-full w-full object-cover" />
          ) : (
            <iframe src={embedUrl(video.url)} title={video.title} allow="autoplay; fullscreen; picture-in-picture" allowFullScreen className="h-full w-full border-0" />
          )}
        </div>
      </div>
    </section>
  );
}
