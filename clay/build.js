// Run by Baku: lumps -> one skinned mesh with baked soft shadow, a skeleton and the "ball" shape -> dendi.glb
import { lumps, baller, BONES } from './shape.mjs';
const all = lumps(), ball = baller(all), Z = p => [p[0], -p[2], p[1]];
const lin = h => { const c = i => { const v = parseInt(h.slice(i, i + 2), 16) / 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }; return [c(1), c(3), c(5)]; };
await ba.session.reset({});
C.scene.render.engine = 'CYCLES'; C.scene.cycles.device = 'CPU'; C.scene.cycles.samples = 96;

const pos = [], fv = [], fs_ = [], rgb = [], owner = [];
for (const l of all) { const at = pos.length / 3; const base = lin(l.color);
  for (const p of l.P) { pos.push(...Z(p)); const t = l.tint && l.tint(p); rgb.push(t ? lin(t) : base); owner.push(l.bone); }
  for (const f of l.F) { fs_.push(f.length); for (const i of f) fv.push(at + i); } }
const n = pos.length / 3, me = D.meshes.new('Dendi'), ob = D.objects.new('Dendi', me); C.scene.collection.objects.link(ob);
await bulk.mesh_upload({ object: 'Dendi', positions: new Float32Array(pos), face_vertices: new Int32Array(fv), face_sizes: new Int32Array(fs_) });
ob.data.shade_smooth();
const mat = D.materials.new('Clay'); mat.use_nodes = true; ob.data.materials.append(mat);

// Soft shadow of the lumps on each other and of the ground, baked into the corners.
bpy.ops.mesh.primitive_plane_add({ size: 12, location: [0, 0, 0] }); const floor = C.view_layer.objects.active;
const ao = ob.data.color_attributes.new({ name: 'AO', type: 'FLOAT_COLOR', domain: 'POINT' }); ob.data.color_attributes.active_color = ao;
C.scene.world = C.scene.world || D.worlds.new('W'); C.scene.world.light_settings.distance = 1.6;
for (const o of C.view_layer.objects) o.select_set(o.name === 'Dendi'); C.view_layer.objects.active = ob;
bpy.ops.object.bake({ type: 'AO', target: 'VERTEX_COLORS' });
const got = new Float32Array(n * 4); ob.data.color_attributes.get('AO').data.foreach_get('color', got);
bpy.data.objects.remove(floor);
const col = new Float32Array(n * 4); let lo = 1, mean = 0;
for (let i = 0; i < n; i++) { const a = got[i * 4]; lo = Math.min(lo, a); mean += a / n; const k = .42 + .58 * Math.min(1, a * 1.12) ** .8;
  // Shadow in clay stays warm: the colour deepens instead of going grey.
  for (let c = 0; c < 3; c++) col[i * 4 + c] = Math.min(1, rgb[i][c]) ** (1 + (1 - k) * .6) * (k + (1 - k) * .25); col[i * 4 + 3] = 1; }
ob.data.color_attributes.remove(ob.data.color_attributes.get('AO'));
const ca = ob.data.color_attributes.new({ name: 'Color', type: 'FLOAT_COLOR', domain: 'POINT' }); ca.data.foreach_set('color', col);
ob.data.color_attributes.active_color = ca; ob.data.color_attributes.render_color_index = 0;
{ const nt = mat.node_tree, v = nt.nodes.new('ShaderNodeVertexColor'); v.layer_name = 'Color'; const b = nt.nodes.get('Principled BSDF'); nt.links.new(v.outputs.get('Color'), b.inputs.get('Base Color')); b.inputs.get('Roughness').default_value = .8; }

ob.shape_key_add({ name: 'Basis' }); const key = ob.shape_key_add({ name: 'ball' }); const b2 = new Float32Array(n * 3); { let i = 0; for (const l of all) for (const p of l.P) b2.set(Z(ball(p)), 3 * i++); } key.data.foreach_set('co', b2); key.value = 0;

bpy.ops.object.armature_add({ location: [0, 0, 0] }); const rig = C.view_layer.objects.active; rig.name = 'Rig'; bpy.ops.object.mode_set({ mode: 'EDIT' });
{ const eb = rig.data.edit_bones; eb.remove(eb[0]); for (const [name, up, at] of BONES) { const b = eb.new(name), z = Z(at); b.head = z; b.tail = [z[0], z[1], z[2] + .2]; if (up) b.parent = eb.get(up); } }
bpy.ops.object.mode_set({ mode: 'OBJECT' });
for (const [name] of BONES) { const g = ob.vertex_groups.new({ name }), l = []; owner.forEach((o, i) => { if (o === name) l.push(i); }); if (l.length) g.add(l, 1, 'REPLACE'); }
ob.parent = rig; ob.modifiers.new('Rig', 'ARMATURE').object = rig;
const out = await ba.export.glb({ path: 'out/dendi-raw.glb', apply_modifiers: false });
await ba.session.save({ path: params.blend });
return { n, lo, mean, bytes: out.bytes, tris: out.triangles, verts: out.vertices, open: out.non_manifold_edges };
