"""Mesh the carry handle body from the printable carry handle STEP (GFiles/AR/Printable Carry Handle and FSB.zip).

  gmsh-python mesh_handle.py <step> <out.stl> [tag]

Solid 9 is the handle with the rear sight (182 mm long). Solids 1-8 are screws and nuts, 10 is the clamp bar,
11 is the front sight block; none of them is used. Exterior part only.
"""
import gmsh, sys, time
step, out = sys.argv[1], sys.argv[2]
tags = [int(sys.argv[3])] if len(sys.argv) > 3 else [9]
t0 = time.time()
gmsh.initialize(); gmsh.option.setNumber("General.Terminal", 0); gmsh.option.setNumber("General.AbortOnError", 0)
gmsh.model.occ.importShapes(step); gmsh.model.occ.synchronize()
gmsh.model.occ.remove([(3, t) for d, t in gmsh.model.getEntities(3) if t not in tags], recursive=True)
gmsh.model.occ.synchronize()
gmsh.option.setNumber("Mesh.MeshSizeFromCurvature", 12)
gmsh.option.setNumber("Mesh.MeshSizeMax", 4.0)
gmsh.option.setNumber("Mesh.MeshSizeMin", 0.2)
for alg in (6, 1, 5):
    gmsh.option.setNumber("Mesh.Algorithm", alg)
    try:
        gmsh.model.mesh.clear(); gmsh.model.mesh.generate(2); break
    except Exception as e:
        print("alg", alg, "failed:", e, flush=True)
surfs = sorted({s for t in tags for d, s in gmsh.model.getBoundary([(3, t)], oriented=False)})
gmsh.model.addPhysicalGroup(2, surfs)
gmsh.option.setNumber("Mesh.Binary", 1)
gmsh.write(out)
print("HANDLE surfs", len(surfs), "secs", round(time.time() - t0), flush=True)
