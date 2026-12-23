// US P16 storefront snapshot, 2026-12-03. Dates are the Loox display dates.
export const PRODUCT_TITLE = "MERACH P16 Adjustable Quick-Tilt All-in-one Smith Machine";

export interface ProductReview {
  author: string;
  rating: number;
  body: string;
  date: string;
  photo?: string;
  verified: boolean;
  url: string;
}

export const REVIEW_SUMMARY = { rating: 5, count: 4 } as const;

export const REVIEWS: ProductReview[] = [
  {
    author: "David M.",
    rating: 5,
    body: "…give yourself some room before unpacking.",
    date: "November 10, 2026",
    verified: true,
    url: "https://merachfit.com/products/all-in-one-angled-smith-machine-p16?qv=X7FFL24C9F",
    photo: "https://images.loox.io/uploads/2026/11/25/wL_9-VoCH_mid.jpg",
  },
  {
    author: "James T.",
    rating: 5,
    body: "I like the 3x3 uprights…",
    date: "November 8, 2026",
    verified: true,
    url: "https://merachfit.com/products/all-in-one-angled-smith-machine-p16?qv=3KnyMeyq1r",
    photo: "https://images.loox.io/uploads/2026/11/25/_Wh7jsROk_mid.jpg",
  },
  {
    author: "Chris W.",
    rating: 5,
    body: "…there's a lot you can do with this setup…",
    date: "November 6, 2026",
    verified: true,
    url: "https://merachfit.com/products/all-in-one-angled-smith-machine-p16?qv=VnHtGzM_R-",
  },
  {
    author: "Michael R.",
    rating: 5,
    body: "Everything has its place.",
    date: "October 31, 2026",
    verified: true,
    url: "https://merachfit.com/products/all-in-one-angled-smith-machine-p16?qv=72yfospno",
  },
];
