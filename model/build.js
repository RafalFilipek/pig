// Run by Baku (headless Blender): skins, baked soft shadow, skeleton and face shapes -> out/dendi-raw.glb
import { build, bones, SHAPES, REST, EYE } from './shape.mjs';
const parts = build(), Z = p => [p[0], -p[2], p[1]], BONES = bones(parts.tag);
await ba.session.reset({}); C.scene.render.engine = 'CYCLES'; C.scene.cycles.device = 'CPU'; C.scene.cycles.samples = 160;
const mat = D.materials.new('Skin'); mat.use_nodes = true; const made = [];
for (const name of ['head', 'body', 'hard']) {
  const all = parts.filter(p => p.mesh === name), pos = [], fv = [], fz = [], rgb = [], W = [];
  for (const l of all) { const at = pos.length / 3; for (const p of l.P) pos.push(...Z(p)); for (const f of l.F) { fz.push(f.length); for (const i of f) fv.push(at + i); } rgb.push(...l.color); W.push(...l.W); }
  const me = D.meshes.new(name), ob = D.objects.new(name, me); C.scene.collection.objects.link(ob);
  await bulk.mesh_upload({ object: name, positions: new Float32Array(pos), face_vertices: new Int32Array(fv), face_sizes: new Int32Array(fz) });
  ob.data.shade_smooth(); ob.data.materials.append(mat);
  const ao = ob.data.color_attributes.new({ name: 'AO', type: 'FLOAT_COLOR', domain: 'POINT' }); ob.data.color_attributes.active_color = ao; made.push({ name, all, ob, rgb, W, n: pos.length / 3 });
}
bpy.ops.mesh.primitive_plane_add({ size: 14, location: [0, 0, 0] }); const floor = C.view_layer.objects.active;
C.scene.world = C.scene.world || D.worlds.new('W'); C.scene.world.light_settings.distance = 1.3;
const stat = {};
for (const m of made) { for (const o of C.view_layer.objects) o.select_set(o.name === m.name); C.view_layer.objects.active = m.ob; bpy.ops.object.bake({ type: 'AO', target: 'VERTEX_COLORS' });
  m.ao = new Float32Array(m.n * 4); m.ob.data.color_attributes.get('AO').data.foreach_get('color', m.ao); }
D.objects.remove(floor);
bpy.ops.object.armature_add({ location: [0, 0, 0] }); const rig = C.view_layer.objects.active; rig.name = 'Rig'; bpy.ops.object.mode_set({ mode: 'EDIT' });
{ const eb = rig.data.edit_bones; eb.remove(eb[0]); for (const [name, up, at] of BONES) { const b = eb.new(name), z = Z(at); b.head = z; b.tail = [z[0], z[1], z[2] + .1]; if (up) b.parent = eb.get(up); } }
bpy.ops.object.mode_set({ mode: 'OBJECT' });
for (const m of made) { const { ob, n } = m, col = new Float32Array(n * 4);
  // Points that lie under a neighbour bake black; they borrow from the ring around them so no dark teeth show.
  const near = Array.from({ length: n }, () => []); { let at = 0; for (const l of m.all) { for (const f of l.F) f.forEach((v, i) => { const w = f[(i + 1) % f.length]; near[at + v].push(at + w); near[at + w].push(at + v); }); at += l.P.length; } }
  let a = Float32Array.from({ length: n }, (_, i) => m.ao[i * 4]); const hid = a.map(x => x < .02 ? 1 : 0);
  for (let k = 0; k < 12; k++) a = a.map((x, i) => { if (!hid[i]) return x; let s = 0, c = 0; for (const j of near[i]) if (a[j] > .02) { s += a[j]; c++; } return c ? s / c : x; });
  // The root of a part takes the light of the ring above it: its own edge lies in the skin and bakes dark.
  { let at = 0; for (const l of m.all) { if (l.rows) for (let i = 0; i < l.rows * 2; i++) a[at + i] = a[at + l.rows * 2 + i % l.rows]; at += l.P.length; } }
  // Round the eyes two skins lie on each other and bake a dark ring; both take the light of the open skin nearest to them.
  if (m.name === 'head') { let at = 0, open = [], fix = []; for (const l of m.all) { l.P.forEach((p, i) => { const e = EYE.at(Math.sign(p[0]) || 1), d = Math.hypot(p[0] - e[0], p[1] - e[1], p[2] - e[2]);
      if (l.name === 'skull' && i < 1 + 79 * 128) (d < .43 ? fix : d < .54 ? open : []).push([at + i, p]); else if (l.name.startsWith('rim') && i < l.rows * 13) fix.push([at + i, p]); }); at += l.P.length; }
    for (const [i, p] of fix) { let s = 0, w = 0; for (const [j, q] of open) { const k = ((p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2 + (p[2] - q[2]) ** 2) ** -3; s += a[j] * k; w += k; } a[i] = s / w; } }
  for (let k = 0; k < 2; k++) a = a.map((x, i) => { let s = x * 2, c = 2; for (const j of near[i]) { s += a[j]; c++; } return s / c; });
  for (let i = 0; i < n; i++) { const o = Math.min(1, a[i] * 1.08), k = .30 + .70 * o; const c = m.rgb[i];
    // Light bounces inside skin: shadows keep their red longer than their green and blue.
    col.set([c[0] * k ** .55, c[1] * k ** 1.12, c[2] * k ** 1.02, 1], i * 4); }
  ob.data.color_attributes.remove(ob.data.color_attributes.get('AO')); const ca = ob.data.color_attributes.new({ name: 'Color', type: 'FLOAT_COLOR', domain: 'POINT' }); ca.data.foreach_set('color', col); ob.data.color_attributes.active_color = ca;
  if (m.name === 'head') { ob.shape_key_add({ name: 'Basis' }); for (const s of SHAPES) { const key = ob.shape_key_add({ name: s }), b = new Float32Array(n * 3); let i = 0; for (const l of m.all) for (const p of l.make({ ...REST, [s]: 1 })) b.set(Z(p), 3 * i++); key.data.foreach_set('co', b); key.value = 0; } }
  const g = {}; m.W.forEach((w, i) => { for (const [b, s] of w) { const q = Math.round(s * 200) / 200; if (q > 0) ((g[b] ??= {})[q] ??= []).push(i); } });
  for (const b in g) { const v = ob.vertex_groups.new({ name: b }); for (const s in g[b]) v.add(g[b][s], +s, 'REPLACE'); }
  ob.parent = rig; ob.modifiers.new('Rig', 'ARMATURE').object = rig; stat[m.name] = n; }
{ const nt = mat.node_tree, v = nt.nodes.new('ShaderNodeVertexColor'); v.layer_name = 'Color'; nt.links.new(v.outputs.get('Color'), nt.nodes.get('Principled BSDF').inputs.get('Base Color')); }
const out = await ba.export.glb({ path: 'out/dendi-raw.glb', apply_modifiers: false });
await ba.session.save({ path: params.blend });
return { stat, bytes: out.bytes, tris: out.triangles, tag: parts.tag };
