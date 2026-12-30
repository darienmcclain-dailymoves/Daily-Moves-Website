import { Helmet } from 'react-helmet-async';

interface SEOProps {
  title?: string;
  description?: string;
  image?: string;
  url?: string;
  type?: 'website' | 'product' | 'article';
}

const defaults = {
  siteName: 'Daily Moves',
  title: 'Daily Moves | Small moves create big change',
  description: 'A community, a journal and gear for anyone building a stronger mentality.',
  image: 'https://dailymoves.co/social.jpg',
  url: 'https://dailymoves.co',
};

export function SEO({
  title,
  description = defaults.description,
  image = defaults.image,
  url = defaults.url + window.location.pathname,
  type = 'website',
}: SEOProps) {
  const fullTitle = title ? `${title} | ${defaults.siteName}` : defaults.title;

  return (
    <Helmet>
      {/* Primary Meta Tags */}
      <title>{fullTitle}</title>
      <meta name="title" content={fullTitle} />
      <meta name="description" content={description} />

      {/* Open Graph / Facebook */}
      <meta property="og:type" content={type} />
      <meta property="og:url" content={url} />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={description} />
      <meta property="og:image" content={image} />
      <meta property="og:site_name" content={defaults.siteName} />

      {/* Twitter */}
      <meta property="twitter:card" content="summary_large_image" />
      <meta property="twitter:url" content={url} />
      <meta property="twitter:title" content={fullTitle} />
      <meta property="twitter:description" content={description} />
      <meta property="twitter:image" content={image} />

      {/* Canonical */}
      <link rel="canonical" href={url} />
    </Helmet>
  );
}
