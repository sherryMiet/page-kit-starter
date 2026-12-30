import Link from "next/link";
import type { Navigation, Profile } from "@/lib/schemas";
import { Button } from "./ui/Button";
import { ThemeToggle } from "./ThemeToggle";

export function Navbar({
  profile,
  navigation,
}: {
  profile: Profile;
  navigation: Navigation;
}) {
  const { links, cta } = navigation.header;
  return (
    <header className="sticky top-0 z-50 border-b border-border bg-background/80 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex min-h-16 items-center justify-between gap-3 py-2">
        <Link href="/" className="min-w-0 max-w-[55%] break-words font-heading text-lg font-bold tracking-tight md:max-w-[30%]">
          {profile.siteName}
        </Link>

        <nav
          aria-label="Primary"
          className="hidden min-w-0 flex-wrap items-center justify-center gap-x-4 gap-y-2 md:flex"
        >
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="break-words text-sm text-muted-foreground transition-colors hover:text-foreground"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-2">
          <details className="relative md:hidden">
            <summary className="cursor-pointer rounded border border-border px-2 py-1 text-sm">Menu</summary>
            <nav aria-label="Mobile" className="absolute right-0 top-full z-50 mt-2 grid w-52 max-w-[calc(100vw-2rem)] gap-1 rounded border border-border bg-background p-2 shadow-lg">
              {links.map(link=><Link key={link.href} href={link.href} className="break-words rounded px-2 py-2 text-sm hover:bg-muted">{link.label}</Link>)}
            </nav>
          </details>
          <ThemeToggle />
          {cta && (
            <Button href={cta.href} variant={cta.variant} size="sm" className="hidden sm:inline-flex">
              {cta.label}
            </Button>
          )}
        </div>
      </div>
    </header>
  );
}
