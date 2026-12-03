// Private/utility pages (cart, checkout, account, order pages, auth, search…)
// must never be indexed. Their <meta name="robots"> only renders once the
// client has hydrated (checkout/account/order pages redirect away on an empty
// cart or a logged-out visitor before the tag is emitted), so Googlebot's first
// fetch saw an empty 200 shell and filed it as a soft 404. An HTTP header is
// read before any rendering, so every one of these is unambiguously "noindex".
export const noindexHeaders = () => ({ "X-Robots-Tag": "noindex, nofollow" });
