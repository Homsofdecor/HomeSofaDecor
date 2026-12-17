import CanonicalRedirectStub from '@/components/seo/CanonicalRedirectStub';

// Alternate spelling alias - canonical lives at /services/wood-polishing.
const WoodenPolishing = () => (
  <CanonicalRedirectStub
    canonicalPath="/services/wood-polishing"
    metaTitle="Wooden Polishing - Homsofadecor"
    metaDescription="Homsofadecor wooden polishing information has moved to our Wood Polishing service page - continue for finishes, pricing and booking."
    heading="Wooden Polishing Service"
    body="Our wooden polishing information has moved to our Wood Polishing service page. You'll be redirected in a moment for finishes, indicative Bengaluru pricing and booking details."
    linkLabel="Continue to Wood Polishing Service"
  />
);

export default WoodenPolishing;