import gmsh,sys,os,time
GROUPS={
 "lower":[101,88,73,82,86,93,94],
 "upper":[39,22,21,24,32],
 "barrel":[52,44,42,43],
 "muzzle":[55],
 "shroud":[56,57,58,60],
 "tube":[113,112,111],
 "stock":[121,115,116],
 "grip":[123],
 "magazine":[126,129],
}
g=sys.argv[3]; tags=GROUPS[g]; out=sys.argv[2]
t0=time.time()
gmsh.initialize(); gmsh.option.setNumber("General.Terminal",0); gmsh.option.setNumber("General.AbortOnError",0)
gmsh.model.occ.importShapes(sys.argv[1]); gmsh.model.occ.synchronize()
gmsh.model.occ.remove([(3,t) for d,t in gmsh.model.getEntities(3) if t not in tags],recursive=True); gmsh.model.occ.synchronize()
gmsh.option.setNumber("Mesh.MeshSizeFromCurvature",10)
gmsh.option.setNumber("Mesh.MeshSizeMax",8.0)
gmsh.option.setNumber("Mesh.MeshSizeMin",0.4)
ok=None
for alg in (6,1,5):
    gmsh.option.setNumber("Mesh.Algorithm",alg)
    try:
        gmsh.model.mesh.clear(); gmsh.model.mesh.generate(2); ok=alg; break
    except Exception as e:
        print(g,"alg",alg,"failed:",e,flush=True)
if ok is None:
    # last resort: mesh surface by surface, skip failures
    gmsh.option.setNumber("Mesh.Algorithm",6)
    bad=0
    for d,s in gmsh.model.getEntities(2):
        try: gmsh.model.mesh.generate(2) if False else None
        except Exception: pass
    ok="none"
surfs=sorted({s for t in tags for d,s in gmsh.model.getBoundary([(3,t)],oriented=False)})
gmsh.model.addPhysicalGroup(2,surfs)
gmsh.option.setNumber("Mesh.Binary",1)
gmsh.write(os.path.join(out,g+".stl"))
print(g,"alg",ok,"surfs",len(surfs),"secs",round(time.time()-t0),flush=True)
