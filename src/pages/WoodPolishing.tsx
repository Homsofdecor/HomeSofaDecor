import CanonicalRedirectStub from '@/components/seo/CanonicalRedirectStub';

// Alias URL - canonical lives at /services/wood-polishing.
const WoodPolishing = () => (
  <CanonicalRedirectStub
    canonicalPath="/services/wood-polishing"
    metaTitle="Wood Polishing - Homsofadecor"
    metaDescription="Homsofadecor wood polishing service page has moved. Continue to the full Wood Polishing service page for finishes, pricing and booking."
    heading="Wood Polishing Service"
    body="Our wood polishing service page has moved. You'll be redirected to the full page with finishes, indicative Bengaluru pricing and booking details in a moment."
    linkLabel="Continue to Wood Polishing Service"
  />
);

export default WoodPolishing;