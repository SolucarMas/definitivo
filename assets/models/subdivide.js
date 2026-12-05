/* Tessellate curled or rounded parts without blurring normals on cut facets. */
'use strict';

function subdivide({ positions, normals, coordinates, indices }, segments) {
  const faces = indices.length / 3;
  const verticesPerFace = (segments + 1) * (segments + 2) / 2;
  const stride = coordinates ? 8 : 6;
  const vertices = new Float32Array(faces * verticesPerFace * stride);
  const triangles = new Uint32Array(faces * segments * segments * 3);
  let vertexOffset = 0;
  let triangleOffset = 0;

  for (let face = 0; face < faces; face++) {
    const a = indices[3 * face], b = indices[3 * face + 1], c = indices[3 * face + 2];
    const pa = a * 3, pb = b * 3, pc = c * 3;
    const ax = positions[pa], ay = positions[pa + 1], az = positions[pa + 2];
    const bx = positions[pb], by = positions[pb + 1], bz = positions[pb + 2];
    const cx = positions[pc], cy = positions[pc + 1], cz = positions[pc + 2];
    const anx = normals[pa], any = normals[pa + 1], anz = normals[pa + 2];
    const bnx = normals[pb], bny = normals[pb + 1], bnz = normals[pb + 2];
    const cnx = normals[pc], cny = normals[pc + 1], cnz = normals[pc + 2];
    let row = face * verticesPerFace;

    for (let i = 0; i <= segments; i++) {
      for (let j = 0; j <= segments - i; j++) {
        const v = i / segments, w = j / segments, u = 1 - v - w;
        const x = u * ax + v * bx + w * cx;
        const y = u * ay + v * by + w * cy;
        const z = u * az + v * bz + w * cz;
        const da = .35 * u * ((x - ax) * anx + (y - ay) * any + (z - az) * anz);
        const db = .35 * v * ((x - bx) * bnx + (y - by) * bny + (z - bz) * bnz);
        const dc = .35 * w * ((x - cx) * cnx + (y - cy) * cny + (z - cz) * cnz);
        vertices[vertexOffset++] = x - da * anx - db * bnx - dc * cnx;
        vertices[vertexOffset++] = y - da * any - db * bny - dc * cny;
        vertices[vertexOffset++] = z - da * anz - db * bnz - dc * cnz;
        vertices[vertexOffset++] = u * anx + v * bnx + w * cnx;
        vertices[vertexOffset++] = u * any + v * bny + w * cny;
        vertices[vertexOffset++] = u * anz + v * bnz + w * cnz;
        if (coordinates) {
          vertices[vertexOffset++] = u * coordinates[2 * a] + v * coordinates[2 * b] + w * coordinates[2 * c];
          vertices[vertexOffset++] = u * coordinates[2 * a + 1] + v * coordinates[2 * b + 1] + w * coordinates[2 * c + 1];
        }
        if (j === segments - i) continue;
        const next = row + segments - i + 1;
        triangles[triangleOffset++] = row + j;
        triangles[triangleOffset++] = next + j;
        triangles[triangleOffset++] = row + j + 1;
        if (j + 1 < segments - i) {
          triangles[triangleOffset++] = next + j;
          triangles[triangleOffset++] = next + j + 1;
          triangles[triangleOffset++] = row + j + 1;
        }
      }
      row += segments - i + 1;
    }
  }
  return { vertices, triangles, stride };
}

self.onmessage = ({ data: { primitives, segments } }) => {
  const meshes = primitives.map(primitive => subdivide(primitive, segments));
  const buffers = meshes.flatMap(mesh => [mesh.vertices.buffer, mesh.triangles.buffer]);
  self.postMessage(meshes, buffers);
};
