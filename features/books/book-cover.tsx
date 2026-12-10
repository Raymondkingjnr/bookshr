import Image from "next/image";

const COVER_COLORS = [
  "bg-cover-ochre",
  "bg-cover-rust",
  "bg-cover-teal",
  "bg-cover-navy",
  "bg-cover-plum",
  "bg-cover-mauve",
  "bg-cover-forest",
];

// Same book always gets the same colour.
const colorFor = (id: string) =>
  COVER_COLORS[[...id].reduce((sum, c) => sum + c.charCodeAt(0), 0) % COVER_COLORS.length];

type BookCoverProps = { id: string; title: string; author: string | null; coverUrl: string | null };

export function BookCover({ id, title, author, coverUrl }: BookCoverProps) {
  return (
    <div className="relative aspect-[3/4] overflow-hidden rounded-md shadow-sm transition-transform duration-300 group-hover:-translate-y-1 group-hover:shadow-lg">
      {coverUrl ? (
        // unoptimized: covers can live on any host the lister used
        <Image src={coverUrl} alt={`Cover of ${title}`} fill unoptimized className="object-cover" />
      ) : (
        <div
          aria-hidden
          className={`absolute inset-0 flex flex-col justify-between p-4 pl-6 text-white ${colorFor(id)}`}
        >
          <span className="absolute inset-y-0 left-2 w-1 bg-white/20" />
          <span className="absolute inset-0 bg-linear-to-br from-white/10 via-transparent to-black/20" />
          <p className="relative line-clamp-4 text-lg leading-snug font-bold">{title}</p>
          {author && <p className="relative line-clamp-2 text-xs text-white/80">{author}</p>}
        </div>
      )}
    </div>
  );
}
