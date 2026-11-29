import type { APIRoute } from 'astro';
import siteStyles from '../styles/global.css?inline';

// Cached Pages and preview HTML may still request these stylesheet URLs.
export function getStaticPaths() {
  return ['Base.BsOCHANE', 'Base.PlhS-_lW', 'Base.SNl5_Mcb', 'Base.jnesQTg_'].map((name) => ({
    params: { legacyStyle: `_astro/${name}` },
  }));
}

export const GET: APIRoute = () =>
  new Response(siteStyles, { headers: { 'Content-Type': 'text/css; charset=utf-8' } });
