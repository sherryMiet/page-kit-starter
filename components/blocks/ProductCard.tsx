import { safePurchaseUrl, safeProductImage } from "@/lib/blocks/schema";
import type { BlockComponentProps } from "./registry";
export function ProductCard({ node }: BlockComponentProps) {
  const p = node.props;
  const href = safePurchaseUrl(p.purchaseUrl), image = safeProductImage(p.image);
  const text = (key: string) => typeof p[key] === "string" ? p[key] as string : "";
  return <article data-product-card className="w-full min-w-0 space-y-3 rounded-lg border border-border p-4 [overflow-wrap:anywhere]">
    {image && <img src={image} alt={text("alt")} className="aspect-square w-full object-contain" loading="lazy" />}
    <h3 className="text-xl font-semibold">{text("name")}</h3><p>{text("price")}</p>
    {href ? <a href={href} target="_blank" rel="noopener noreferrer" className="inline-block max-w-full rounded border px-4 py-2">{text("buttonLabel")}</a> : null}
  </article>;
}
