// The hero's skylines for every place after the first, fetched once the page is idle.
import type { APIRoute } from 'astro';
import { skylinePayload } from '../components/skylines';

export const GET: APIRoute = () =>
  new Response(skylinePayload(), { headers: { 'Content-Type': 'application/json; charset=utf-8' } });
