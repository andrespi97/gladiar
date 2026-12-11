import { readFileSync, writeFileSync } from 'node:fs';
import { feature } from 'topojson-client';
import { geoConicConformal, geoPath } from 'd3-geo';

const topo = JSON.parse(readFileSync('node_modules/world-atlas/countries-50m.json', 'utf8'));
const all = feature(topo, topo.objects.countries).features;
const by = (n) => all.find((f) => f.properties.name === n);

// España sin Canarias
const es = by('Spain');
const polys = es.geometry.type === 'MultiPolygon' ? es.geometry.coordinates : [es.geometry.coordinates];
const keep = polys.filter((p) => p[0].every(([x]) => x > -10));
const spain = { type: 'Feature', geometry: { type: 'MultiPolygon', coordinates: keep } };

const W = 1000, H = 860;
const extent = { type: 'Feature', geometry: { type: 'MultiPoint', coordinates: [[-11, 35.2], [5.2, 44.8]] } };
const proj = geoConicConformal().parallels([36, 43]).rotate([5, 0]).fitSize([W, H], extent);
const path = geoPath(proj).digits(1);

const neighbors = ['Portugal', 'France', 'Morocco', 'Andorra', 'Algeria'].map(by).filter(Boolean);
const hq = proj([-8.6086, 42.2836]);
const out = {
  W, H,
  spain: path(spain),
  neighbors: neighbors.map((f) => path(f)).join(''),
  hq: hq.map((v) => +v.toFixed(1)),
};
writeFileSync('src/components/spain-geo.json', JSON.stringify(out));
console.log(out.hq, out.spain.length, out.neighbors.length);
