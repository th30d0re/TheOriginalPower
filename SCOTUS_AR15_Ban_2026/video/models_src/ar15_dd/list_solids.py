import gmsh,sys,json
gmsh.initialize(); gmsh.option.setNumber("General.Terminal",0)
gmsh.option.setNumber("Geometry.OCCImportLabels",1)
gmsh.model.occ.importShapes(sys.argv[1]); gmsh.model.occ.synchronize()
out=[]
for d,t in gmsh.model.getEntities(3):
    name=gmsh.model.getEntityName(d,t)
    bb=gmsh.model.getBoundingBox(d,t)
    out.append({"tag":t,"name":name,"bb":[round(x,1) for x in bb]})
json.dump(out,open(sys.argv[2],'w'),indent=0)
print(len(out))
