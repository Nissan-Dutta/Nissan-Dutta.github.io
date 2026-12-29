// The famous spots of one place, fetched when a visitor chooses that place.
import type { APIRoute, GetStaticPaths } from 'astro';
import { places } from '../../data/places';
import { spotPayload } from '../../components/skylines/spots/payload';

export const getStaticPaths: GetStaticPaths = () => places.map((p) => ({ params: { place: p.id } }));

export const GET: APIRoute = ({ params }) =>
  new Response(spotPayload(String(params.place)), { headers: { 'Content-Type': 'application/json; charset=utf-8' } });
