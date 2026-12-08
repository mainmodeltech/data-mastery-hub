import { ExternalLink } from "lucide-react";

/**
 * Ouvre une ressource de cours dans un NOUVEL onglet : l'apprenant ne quitte jamais le site.
 * Pas d'attribut `download` : sur une adresse d'un autre domaine (Drive, par exemple) les navigateurs
 * l'ignorent et naviguent dans l'onglet courant. Le téléchargement viendra de la visionneuse interne.
 */
export function ResourceLink({ url, name }: { url: string; name: string }) {
  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`Ouvrir ${name} dans un nouvel onglet`}
      title="Ouvrir dans un nouvel onglet"
      className="flex h-10 w-10 items-center justify-center rounded-[10px] border border-[#E7E0D4] text-navy"
    >
      <ExternalLink className="h-[18px] w-[18px]" aria-hidden="true" />
    </a>
  );
}
