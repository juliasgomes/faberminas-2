export interface Product {
  id: number;
  sku?: string;
  name: string;
  category: string;
  rooms: string[];
  segments: string[];
  about?: string;
  description?: string;
  measures?: string;
  spec: string;
  qtdMinima: number;
  image: string;
  relatedProductIds?: number[];
}

export interface Category {
  id: string;
  label: string;
  icon: string;
  desc: string;
}

export interface RoomZone {
  id: string;
  label: string;
  shortLabel: string;
  icon: string;
  desc: string;
}

export interface Segment {
  id: string;
  label: string;
  icon: string;
  desc: string;
}

export interface Differential {
  icon: string;
  title: string;
  desc: string;
}

export interface BannerSlot {
  id?: string;
  enabled: boolean;
  image: string;
  mobileImage?: string;
  title: string;
  linkUrl: string;
  showButton?: boolean;
  ctaLabel?: string;
}

export interface HeroSlide {
  id: string;
  enabled: boolean;
  title: string;
  subtitle: string;
  showButton?: boolean;
  ctaLabel: string;
  ctaLink: string;
  image: string;
  mobileImage?: string;
}

export interface FaqItem {
  question: string;
  answer: string;
}

export interface ChatbotRule {
  id: string;
  label: string;
  keywords: string;
  answer: string;
  showQuickButton?: boolean;
}

export interface SiteTexts {
  header: {
    searchPlaceholder: string;
    mobileSearchPlaceholder: string;
    searchButtonLabel: string;
    quoteButtonLabel: string;
    navHome: string;
    navProducts: string;
    navPopular: string;
    navAbout: string;
    navLocation: string;
    navContact: string;
    allProductsLabel: string;
  };
  quoteDrawer: {
    title: string;
    trustBanner: string;
    emptyTitle: string;
    emptySubtitle: string;
    whatsappButtonLabel: string;
    formButtonLabel: string;
    clearButtonLabel: string;
  };
  home: {
    popularTitle: string;
    popularSubtitle: string;
    popularViewAllLabel: string;
    faqTitle: string;
    faqSubtitle: string;
    roomsHeading: string;
    segmentsHeading: string;
    secondaryBannerLabel: string;
    locationTitle: string;
    locationSubtitle: string;
    locationButtonLabel: string;
    contactTitle: string;
    contactSubtitle: string;
    contactButtonLabel: string;
    contactSuccessText: string;
  };
  catalog: {
    pageTitle: string;
    slimBannerText: string;
    sidebarTitle: string;
    sidebarCategoriesTitle: string;
    sidebarSubTypesTitle: string;
    allProductsLabel: string;
    allSubTypesLabel: string;
    clearFiltersLabel: string;
    cardCtaLabel: string;
    cardAddedLabel: string;
    emptyTitle: string;
    emptySubtitle: string;
    emptyCtaLabel: string;
    emptyResetLabel: string;
  };
  productPage: {
    whatsappCtaLabel: string;
    addToCartLabel: string;
    addedToCartLabel: string;
    trustStrip: string;
    specsTitle: string;
    recommendedTitle: string;
    recommendedCtaLabel: string;
  };
  footer: {
    description: string;
    navHeading: string;
    contactsHeading: string;
    copyrightText: string;
    privacyLabel: string;
  };
  chatbot: {
    title: string;
    tooltip: string;
    subtitle: string;
    greeting: string;
    inputPlaceholder: string;
    fallbackReply: string;
    whatsappContinueLabel: string;
    quickReply1Label: string;
    quickReply1Answer: string;
    quickReply2Label: string;
    quickReply2Answer: string;
    quickReply3Label: string;
    quickReply3Answer: string;
    quickReply4Label: string;
    quickReply4Answer: string;
  };
  whatsappTemplates: {
    floatingContact: string;
    quoteHeader: string;
    quoteItemFormat: string;
    quoteFooter: string;
    singleProduct: string;
    emptyFilterTemplate: string;
  };
  faqItems: FaqItem[];
  chatbotRules?: ChatbotRule[];
}

export interface SiteData {
  updatedAt?: number;
  logoDataUrl: string;
  heroBgUrl: string;
  legalName: string;
  cnpj: string;
  heroTitle: string;
  heroSubtitle: string;
  heroCta: string;
  aboutUsTitle?: string;
  aboutUsText?: string;
  aboutUsImage?: string;
  differentials: Differential[];
  address: string;
  hours: string;
  phone: string;
  whatsapp: string;
  email: string;
  instagram: string;
  mapsEmbed: string;
  categories: Category[];
  rooms: RoomZone[];
  segments: Segment[];
  products: Product[];
  siteTexts?: SiteTexts;
  banners: {
    carousel: HeroSlide[];
    promotional: BannerSlot[];
    catalog: BannerSlot;
    secondary1?: BannerSlot;
    secondary2?: BannerSlot;
    home?: BannerSlot;
  };
}

export interface QuoteItem {
  id: number;
  sku?: string;
  name: string;
  spec: string;
  measures?: string;
  qty: number;
  qtdMinima: number;
}
