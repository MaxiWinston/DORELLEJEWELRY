import Link from "next/link";
import { Collection, resolveMediaUrl } from "../../lib/api";

export function CollectionTile({ collection }: { collection: Collection }) {
  const imgUrl = resolveMediaUrl(collection.image);

  return (
    <Link
      href={`/collections/${collection.slug}`}
      className="group block overflow-hidden border border-clay/20 bg-ivory transition-all duration-300 hover:-translate-y-1 hover:shadow-lg"
    >
      <div className="aspect-[4/3] overflow-hidden bg-ivory">
        {imgUrl ? (
          <img
            src={imgUrl}
            alt={collection.name}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center font-serif text-lg text-walnut">
            {collection.name}
          </div>
        )}
      </div>
      <div className="space-y-1.5 p-5">
        <div className="flex items-center justify-between">
          <h3 className="font-serif text-xl text-espresso">{collection.name}</h3>
          <span className="text-[11px] uppercase tracking-[0.16em] text-clay">
            {collection.product_count} pieces
          </span>
        </div>
        {collection.description && (
          <p className="line-clamp-2 text-xs leading-relaxed text-walnut">
            {collection.description}
          </p>
        )}
      </div>
    </Link>
  );
}
