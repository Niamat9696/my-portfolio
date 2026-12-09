/**
 * Public URL of the deployed site, including the GitHub Pages sub-path.
 * Canonical URLs, sitemap, robots.txt and the absolute og:/twitter: URLs all
 * read from this. The Pages workflow sets NEXT_PUBLIC_SITE_URL; point it at a
 * custom domain once one is registered.
 */
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://niamat9696.github.io/my-portfolio"
).replace(/\/$/, "");

/** File name and site-relative path of the generated CV (see `src/app/Niamat_Ullah_Resume.pdf/route.ts`). */
export const CV_FILENAME = "Niamat_Ullah_Resume.pdf";
export const CV_PATH = `/${CV_FILENAME}`;

export const SITE_NAME = "Niamat Ullah";
export const SITE_TITLE = "Niamat Ullah | Senior Full-Stack Developer";
export const SITE_TAGLINE = "Scalable Web Apps • Backend Systems • AI Products";
export const SITE_DESCRIPTION =
  "Senior Full-Stack Developer available for remote work worldwide, specializing in React, Next.js, Node.js, NestJS, backend architecture, AI integrations, SaaS, and cloud deployment.";
