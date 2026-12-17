"use client";

import { lazy, Suspense, type ComponentType } from "react";
import PublicLayout from "@/components/layout/PublicLayout";
import NotFound from "@/legacy-pages/NotFound";
import AdminLayout from "@/legacy-pages/admin/AdminLayout";
import { Navigate } from "@/lib/router-compat";

type Page = ComponentType<Record<string, unknown>>;

const pages = {
  home: lazy(() => import("@/legacy-pages/Index")),
  about: lazy(() => import("@/legacy-pages/About")),
  aboutHomsofadecor: lazy(() => import("@/legacy-pages/AboutHomsofadecor")),
  account: lazy(() => import("@/legacy-pages/Account")),
  accountOrder: lazy(() => import("@/legacy-pages/AccountOrderDetail")),
  auth: lazy(() => import("@/legacy-pages/Auth")),
  blog: lazy(() => import("@/legacy-pages/Blog")),
  blogPost: lazy(() => import("@/legacy-pages/BlogPost")),
  bookShowroomVisit: lazy(() => import("@/legacy-pages/BookShowroomVisit")),
  cart: lazy(() => import("@/legacy-pages/Cart")),
  category: lazy(() => import("@/legacy-pages/CategoryPage")),
  checkout: lazy(() => import("@/legacy-pages/Checkout")),
  contact: lazy(() => import("@/legacy-pages/Contact")),
  customerReviews: lazy(() => import("@/legacy-pages/CustomerReviews")),
  customSofaManufacturers: lazy(() => import("@/legacy-pages/landing/CustomSofaManufacturersBengaluru")),
  customSofaQuote: lazy(() => import("@/legacy-pages/CustomSofaQuoteLanding")),
  customSofas: lazy(() => import("@/legacy-pages/CustomSofasBengaluru")),
  faq: lazy(() => import("@/legacy-pages/FAQ")),
  gallery: lazy(() => import("@/legacy-pages/Gallery")),
  lShape: lazy(() => import("@/legacy-pages/landing/LShapeSofaBengaluru")),
  orderConfirmation: lazy(() => import("@/legacy-pages/OrderConfirmation")),
  craftsmanship: lazy(() => import("@/legacy-pages/OurCraftsmanship")),
  privacy: lazy(() => import("@/legacy-pages/PrivacyPolicy")),
  product: lazy(() => import("@/legacy-pages/ProductDetail")),
  products: lazy(() => import("@/legacy-pages/Products")),
  recliner: lazy(() => import("@/legacy-pages/landing/ReclinerSofaBengaluru")),
  requestQuote: lazy(() => import("@/legacy-pages/RequestQuote")),
  resetPassword: lazy(() => import("@/legacy-pages/ResetPassword")),
  returns: lazy(() => import("@/legacy-pages/ReturnsPolicy")),
  search: lazy(() => import("@/legacy-pages/Search")),
  service: lazy(() => import("@/legacy-pages/ServiceDetail")),
  services: lazy(() => import("@/legacy-pages/Services")),
  woodPolishingService: lazy(() => import("@/legacy-pages/WoodPolishingService")),
  shipping: lazy(() => import("@/legacy-pages/ShippingPolicy")),
  founder: lazy(() => import("@/legacy-pages/ShoaibKhanFounder")),
  sitemap: lazy(() => import("@/legacy-pages/Sitemap")),
  sofaCumBed: lazy(() => import("@/legacy-pages/landing/SofaCumBedBengaluru")),
  sofaDelivery: lazy(() => import("@/legacy-pages/landing/SofaDeliveryBangalore")),
  sofaSetPrice: lazy(() => import("@/legacy-pages/landing/SofaSetPriceBengaluru")),
  sofaSets: lazy(() => import("@/legacy-pages/landing/SofaSetsBengaluru")),
  sofaShop: lazy(() => import("@/legacy-pages/landing/SofaShopHbrLayout")),
  sofasInBengaluru: lazy(() => import("@/legacy-pages/SofasInBengaluru")),
  sofaUpholstery: lazy(() => import("@/legacy-pages/SofaUpholsteryBengaluru")),
  terms: lazy(() => import("@/legacy-pages/Terms")),
  thankYou: lazy(() => import("@/legacy-pages/ThankYou")),
  trackOrder: lazy(() => import("@/legacy-pages/TrackOrder")),
  woodenPolishing: lazy(() => import("@/legacy-pages/WoodenPolishing")),
  woodenSofa: lazy(() => import("@/legacy-pages/landing/WoodenSofaBengaluru")),
  woodPolishing: lazy(() => import("@/legacy-pages/WoodPolishing")),
  lShapeAd: lazy(() => import("@/legacy-pages/ads/LShapeSofaLp")),
  sofaManufacturersAd: lazy(() => import("@/legacy-pages/ads/SofaManufacturersLp")),
  sofaSetsAd: lazy(() => import("@/legacy-pages/ads/SofaSetsLp")),
  sofaThankYou: lazy(() => import("@/legacy-pages/ads/SofaThankYou")),
  adminLogin: lazy(() => import("@/legacy-pages/admin/AdminLogin")),
  adminForgotPassword: lazy(() => import("@/legacy-pages/admin/ForgotPassword")),
  adminResetPassword: lazy(() => import("@/legacy-pages/admin/ResetPassword")),
  adminDashboard: lazy(() => import("@/legacy-pages/admin/AdminDashboard")),
  adminAbandonedCarts: lazy(() => import("@/legacy-pages/admin/AdminAbandonedCarts")),
  adminApiInfo: lazy(() => import("@/legacy-pages/admin/AdminApiInfo")),
  adminAuditLog: lazy(() => import("@/legacy-pages/admin/AdminAuditLog")),
  adminBlog: lazy(() => import("@/legacy-pages/admin/AdminBlog")),
  adminBlogEditor: lazy(() => import("@/legacy-pages/admin/AdminBlogEditor")),
  adminCategories: lazy(() => import("@/legacy-pages/admin/AdminCategories")),
  adminCoupons: lazy(() => import("@/legacy-pages/admin/AdminCoupons")),
  adminCustomers: lazy(() => import("@/legacy-pages/admin/AdminCustomers")),
  adminEmailTemplates: lazy(() => import("@/legacy-pages/admin/AdminEmailTemplates")),
  adminEnquiries: lazy(() => import("@/legacy-pages/admin/AdminEnquiries")),
  adminFaqs: lazy(() => import("@/legacy-pages/admin/AdminFaqs")),
  adminLoyalty: lazy(() => import("@/legacy-pages/admin/AdminLoyalty")),
  adminMedia: lazy(() => import("@/legacy-pages/admin/AdminMedia")),
  adminOrderDetail: lazy(() => import("@/legacy-pages/admin/AdminOrderDetail")),
  adminOrders: lazy(() => import("@/legacy-pages/admin/AdminOrders")),
  adminProductEditor: lazy(() => import("@/legacy-pages/admin/AdminProductEditor")),
  adminProducts: lazy(() => import("@/legacy-pages/admin/AdminProducts")),
  adminQuestions: lazy(() => import("@/legacy-pages/admin/AdminQuestions")),
  adminReviews: lazy(() => import("@/legacy-pages/admin/AdminReviews")),
  adminScripts: lazy(() => import("@/legacy-pages/admin/AdminScripts")),
  adminSearchConsole: lazy(() => import("@/legacy-pages/admin/AdminSearchConsole")),
  adminSettings: lazy(() => import("@/legacy-pages/admin/AdminSettings")),
  adminSubscribers: lazy(() => import("@/legacy-pages/admin/AdminSubscribers")),
  adminTestimonials: lazy(() => import("@/legacy-pages/admin/AdminTestimonials")),
} satisfies Record<string, React.LazyExoticComponent<Page>>;

function publicPage(page: React.ReactNode) {
  return <PublicLayout>{page}</PublicLayout>;
}

function adminPage(page: React.ReactNode) {
  return <AdminLayout>{page}</AdminLayout>;
}

function resolveAdmin(pathname: string): React.ReactNode | null {
  if (pathname === "/admin") return <Navigate to="/admin/dashboard" replace />;
  if (pathname === "/admin/dashboard") return adminPage(<pages.adminDashboard />);
  if (pathname === "/admin/abandoned-carts") return adminPage(<pages.adminAbandonedCarts />);
  if (pathname === "/admin/api-info") return adminPage(<pages.adminApiInfo />);
  if (pathname === "/admin/audit-log") return adminPage(<pages.adminAuditLog />);
  if (pathname === "/admin/blog") return adminPage(<pages.adminBlog />);
  if (pathname === "/admin/blog/new" || pathname.startsWith("/admin/blog/edit/")) return adminPage(<pages.adminBlogEditor />);
  if (pathname === "/admin/categories") return adminPage(<pages.adminCategories />);
  if (pathname === "/admin/coupons") return adminPage(<pages.adminCoupons />);
  if (pathname === "/admin/customers") return adminPage(<pages.adminCustomers />);
  if (pathname === "/admin/email-templates") return adminPage(<pages.adminEmailTemplates />);
  if (pathname === "/admin/enquiries") return adminPage(<pages.adminEnquiries />);
  if (pathname === "/admin/faqs") return adminPage(<pages.adminFaqs />);
  if (pathname === "/admin/loyalty") return adminPage(<pages.adminLoyalty />);
  if (pathname === "/admin/media") return adminPage(<pages.adminMedia />);
  if (pathname.startsWith("/admin/orders/")) return adminPage(<pages.adminOrderDetail />);
  if (pathname === "/admin/orders") return adminPage(<pages.adminOrders />);
  if (pathname === "/admin/products/new" || pathname.startsWith("/admin/products/edit/")) return adminPage(<pages.adminProductEditor />);
  if (pathname === "/admin/products") return adminPage(<pages.adminProducts />);
  if (pathname === "/admin/questions") return adminPage(<pages.adminQuestions />);
  if (pathname === "/admin/reviews") return adminPage(<pages.adminReviews />);
  if (pathname === "/admin/scripts") return adminPage(<pages.adminScripts />);
  if (pathname === "/admin/search-console") return adminPage(<pages.adminSearchConsole />);
  if (pathname === "/admin/settings") return adminPage(<pages.adminSettings />);
  if (pathname === "/admin/subscribers") return adminPage(<pages.adminSubscribers />);
  if (pathname === "/admin/testimonials") return adminPage(<pages.adminTestimonials />);
  return null;
}

function resolvePage(pathname: string): React.ReactNode {
  const admin = resolveAdmin(pathname);
  if (admin) return admin;
  if (pathname === "/admin/login" || pathname === "/admin_/login") return <pages.adminLogin />;
  if (pathname === "/admin/forgot-password" || pathname === "/admin_/forgot-password") return <pages.adminForgotPassword />;
  if (pathname === "/admin/reset-password" || pathname === "/admin_/reset-password") return <pages.adminResetPassword />;

  if (pathname === "/") return publicPage(<pages.home />);
  if (pathname === "/about") return publicPage(<pages.about />);
  if (pathname === "/about-homsofadecor") return publicPage(<pages.aboutHomsofadecor />);
  if (pathname === "/account") return publicPage(<pages.account />);
  if (pathname.startsWith("/account/orders/")) return publicPage(<pages.accountOrder />);
  if (pathname === "/auth") return publicPage(<pages.auth />);
  if (pathname === "/blog") return publicPage(<pages.blog />);
  if (pathname.startsWith("/blog/")) return publicPage(<pages.blogPost />);
  if (pathname === "/book-showroom-visit") return publicPage(<pages.bookShowroomVisit />);
  if (pathname === "/cart") return publicPage(<pages.cart />);
  if (pathname.startsWith("/category/")) return publicPage(<pages.category />);
  if (pathname === "/checkout") return publicPage(<pages.checkout />);
  if (pathname === "/contact") return publicPage(<pages.contact />);
  if (pathname === "/customer-reviews") return publicPage(<pages.customerReviews />);
  if (pathname === "/custom-sofa-manufacturers-bengaluru") return publicPage(<pages.customSofaManufacturers />);
  if (pathname === "/custom-sofa-quote") return publicPage(<pages.customSofaQuote />);
  if (pathname === "/custom-sofas-bengaluru") return publicPage(<pages.customSofas />);
  if (pathname === "/faq") return publicPage(<pages.faq />);
  if (pathname === "/gallery" || pathname === "/portfolio") return publicPage(<pages.gallery />);
  if (pathname === "/l-shape-sofa-bengaluru") return publicPage(<pages.lShape />);
  if (pathname.startsWith("/order-confirmation/")) return publicPage(<pages.orderConfirmation />);
  if (pathname === "/our-craftsmanship") return publicPage(<pages.craftsmanship />);
  if (pathname === "/privacy-policy") return publicPage(<pages.privacy />);
  if (pathname === "/products") return publicPage(<pages.products />);
  if (pathname.startsWith("/products/")) return publicPage(<pages.product />);
  if (pathname === "/recliner-sofa-bengaluru") return publicPage(<pages.recliner />);
  if (pathname === "/request-quote") return publicPage(<pages.requestQuote />);
  if (pathname === "/reset-password") return publicPage(<pages.resetPassword />);
  if (pathname === "/returns-policy") return publicPage(<pages.returns />);
  if (pathname === "/search") return publicPage(<pages.search />);
  if (pathname === "/services") return publicPage(<pages.services />);
  if (pathname === "/services/wood-polishing") return publicPage(<pages.woodPolishingService />);
  if (pathname.startsWith("/services/")) return publicPage(<pages.service />);
  if (pathname === "/shipping-policy") return publicPage(<pages.shipping />);
  if (pathname === "/shoaib-khan-founder") return publicPage(<pages.founder />);
  if (pathname === "/sitemap") return publicPage(<pages.sitemap />);
  if (pathname === "/sofa-cum-bed-bengaluru") return publicPage(<pages.sofaCumBed />);
  if (pathname === "/sofa-delivery-bangalore-areas") return publicPage(<pages.sofaDelivery />);
  if (pathname === "/sofa-set-price-bengaluru") return publicPage(<pages.sofaSetPrice />);
  if (pathname === "/sofa-sets-bengaluru") return publicPage(<pages.sofaSets />);
  if (pathname === "/sofa-shop-hbr-layout") return publicPage(<pages.sofaShop />);
  if (pathname === "/sofas-in-bengaluru") return publicPage(<pages.sofasInBengaluru />);
  if (pathname === "/sofa-upholstery-bengaluru") return publicPage(<pages.sofaUpholstery />);
  if (pathname === "/terms") return publicPage(<pages.terms />);
  if (pathname === "/thank-you") return publicPage(<pages.thankYou />);
  if (pathname === "/track-order") return publicPage(<pages.trackOrder />);
  if (pathname === "/wooden-polishing") return publicPage(<pages.woodenPolishing />);
  if (pathname === "/wooden-sofa-bengaluru") return publicPage(<pages.woodenSofa />);
  if (pathname === "/wood-polishing") return publicPage(<pages.woodPolishing />);
  if (pathname === "/l-shape-sofa-bangalore-lp") return publicPage(<pages.lShapeAd />);
  if (pathname === "/sofa-manufacturers-hbr-layout-lp") return publicPage(<pages.sofaManufacturersAd />);
  if (pathname === "/sofa-sets-bangalore-lp") return publicPage(<pages.sofaSetsAd />);
  if (pathname === "/thank-you-sofa") return publicPage(<pages.sofaThankYou />);
  return publicPage(<NotFound />);
}

export default function PageRouter({ pathname }: { pathname: string }) {
  return <Suspense fallback={null}>{resolvePage(pathname)}</Suspense>;
}
