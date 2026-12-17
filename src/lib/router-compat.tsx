"use client";

import NextLink from "next/link";
import {
  usePathname,
  useRouter,
  useSearchParams as useNextSearchParams,
} from "next/navigation";
import {
  forwardRef,
  memo,
  useEffect,
  type ComponentProps,
  type ReactNode,
} from "react";

type LinkProps = Omit<ComponentProps<typeof NextLink>, "href"> & { to: string };

/** Compatibility surface for the existing page components during the App Router migration. */
export const Link = forwardRef<HTMLAnchorElement, LinkProps>(function Link(
  { to, ...props },
  ref,
) {
  return <NextLink ref={ref} href={to} {...props} />;
});

export function useNavigate() {
  const router = useRouter();
  return (to: string, options?: { replace?: boolean }) => {
    if (options?.replace) router.replace(to, { scroll: false });
    else router.push(to, { scroll: false });
  };
}

export function useLocation() {
  const pathname = usePathname() || "/";
  const search = typeof window === "undefined" ? "" : window.location.search;
  const hash = typeof window === "undefined" ? "" : window.location.hash;
  return { pathname, search, hash };
}

function pathParams(pathname: string): Record<string, string | undefined> {
  const parts = pathname.split("/").filter(Boolean);
  const result: Record<string, string | undefined> = {};

  if (["products", "category", "blog", "services"].includes(parts[0] ?? "")) {
    result.slug = parts[1];
  }
  if (parts[0] === "account" && parts[1] === "orders") result.orderId = parts[2];
  if (parts[0] === "order-confirmation") result.id = parts[1];
  if (parts[0] === "admin" && parts[1] === "orders") result.id = parts[2];
  if (parts[0] === "admin" && parts[1] === "blog" && parts[2] === "edit") result.id = parts[3];
  if (parts[0] === "admin" && parts[1] === "products" && parts[2] === "edit") result.id = parts[3];

  return result;
}

export function useParams<T extends Record<string, string | undefined> = Record<string, string | undefined>>(): T {
  return pathParams(usePathname() || "/") as T;
}

export function useSearchParams(): [URLSearchParams, (init: URLSearchParams | Record<string, string> | ((prev: URLSearchParams) => URLSearchParams), opts?: { replace?: boolean }) => void] {
  const router = useRouter();
  const current = useNextSearchParams();
  const pathname = usePathname() || "/";
  const params = new URLSearchParams(current.toString());

  const setSearchParams = (
    init: URLSearchParams | Record<string, string> | ((prev: URLSearchParams) => URLSearchParams),
    opts?: { replace?: boolean },
  ) => {
    const next = typeof init === "function"
      ? init(new URLSearchParams(params))
      : init instanceof URLSearchParams
        ? init
        : new URLSearchParams(init);
    const query = next.toString();
    const href = query ? `${pathname}?${query}` : pathname;
    if (opts?.replace) router.replace(href, { scroll: false });
    else router.push(href, { scroll: false });
  };

  return [params, setSearchParams];
}

export const Navigate = memo(function Navigate({ to, replace }: { to: string; replace?: boolean }) {
  const navigate = useNavigate();
  useEffect(() => navigate(to, { replace }), [navigate, replace, to]);
  return null;
});

export function Outlet({ children }: { children?: ReactNode }) {
  return <>{children}</>;
}

export const NavLink = Link;
