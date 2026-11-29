import type { APIRoute } from 'astro';
import siteStyles from '../styles/global.css?inline';

// Previously published HTML may still request these URLs from the Pages cache.
export function getStaticPaths() {
  return ['Base.BsOCHANE', 'Base.SNl5_Mcb', 'Base.jnesQTg_'].map((name) => ({
    params: { legacyStyle: `_astro/${name}` },
  }));
}

export const GET: APIRoute = () =>
  new Response(siteStyles, { headers: { 'Content-Type': 'text/css; charset=utf-8' } });
