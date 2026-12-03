/**
 * Helmet compatibility shim for TanStack Start SSR.
 *
 * react-helmet-async only mutates the DOM after hydration, so on a server-
 * rendered response every route shipped the root route's <title>/<meta>.
 * React 19 hoists <title>, <meta> and <link> rendered anywhere in the tree
 * into <head> - during SSR too - so <Helmet> can simply render its children.
 */
import type { ReactNode } from "react";

export function Helmet({ children }: { children?: ReactNode }) {
  return <>{children}</>;
}

export function HelmetProvider({ children }: { children?: ReactNode }) {
  return <>{children}</>;
}

export default Helmet;
