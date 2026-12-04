/**
 * Build-time PostCSS configuration for the Admin web app. The exported object
 * registers the Tailwind CSS plugin so utility classes are processed during the
 * Next.js build; this file contains no functions and no runtime data fixtures.
 */

const config = {
  plugins: {
    "@tailwindcss/postcss": {},
  },
};

export default config;
