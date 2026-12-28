import { isPlainImageUrl, plainCssValue } from "@/lib/theme/values";
import { cn } from "@/lib/utils";
import type { BlockComponentProps } from "./registry";

const paddingClasses: Record<string, string> = {
  none: "py-0",
  sm: "py-8",
  md: "py-16",
  lg: "py-24",
};

/** The value to write, or none (with a build warning) when it can't be written as one plain style value. */
function checked(
  value: string | undefined,
  toPlain: (value: string) => string | undefined,
  setting: string,
  where: string,
): string | undefined {
  if (!value) return value;
  const plain = toPlain(value);
  if (plain !== undefined) return plain;
  console.warn(`[blocks] ${setting} is not a plain value, leaving it out (${where})`);
  return undefined;
}

export function Section({ node, pageSlug, children }: BlockComponentProps) {
  const background = node.props.background as { color?: string; imageSrc?: string } | undefined;
  const where = `id=${node.id}, page=${pageSlug}`;
  const color = checked(background?.color, plainCssValue, "background.color", where);
  const imageSrc = checked(
    background?.imageSrc,
    (src) => (isPlainImageUrl(src) ? src : undefined),
    "background.imageSrc",
    where,
  );
  const padding = (node.props.padding as string | undefined) ?? "md";
  const width = (node.props.width as string | undefined) ?? "contained";

  return (
    <section
      className={cn("relative", paddingClasses[padding] ?? paddingClasses.md)}
      style={{
        backgroundColor: color,
        backgroundImage: imageSrc ? `url(${imageSrc})` : undefined,
        backgroundSize: imageSrc ? "cover" : undefined,
        backgroundPosition: imageSrc ? "center" : undefined,
      }}
    >
      <div className={width === "full" ? "w-full" : "container"}>{children}</div>
    </section>
  );
}
