// Sirve cada script de codigo/ como texto plano en /codigo/ARCHIVO.py, la misma dirección de siempre.
import type { APIRoute, GetStaticPaths } from 'astro';

import { SCRIPTS } from '@/lib/codigo';

export const getStaticPaths = (() =>
	SCRIPTS.map((s) => ({ params: { nombre: s.nombre }, props: { fuente: s.fuente } }))) satisfies GetStaticPaths;

export const GET: APIRoute = ({ props }) =>
	new Response(props.fuente as string, { headers: { 'Content-Type': 'text/x-python; charset=utf-8' } });
