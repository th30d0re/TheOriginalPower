import bpy,pickle,sys,math
S=sys.argv[-1]; bpy.ops.wm.read_factory_settings(use_empty=True)
d=pickle.load(open(S+'/sw/m4.pkl','rb')); BUD=dict(lower=12000,upper=9000,barrel=9000,muzzle=5000,shroud=14000,stock=14000,tube=3000,grip=7000,magazine=6000)
for g,l in d.items():
    V=[];F=[];o=0
    for _,v,t in l: V+=[tuple((x*10,y*10,z*10)) for x,y,z in v.tolist()]; F+=[tuple(i+o for i in f) for f in t.tolist()]; o+=len(v)
    m=bpy.data.meshes.new(g); m.from_pydata(V,[],F); m.validate(); ob=bpy.data.objects.new(g,m); bpy.context.scene.collection.objects.link(ob)
    bpy.context.view_layer.objects.active=ob; ob.select_set(True)
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.mesh.remove_doubles(threshold=0.0002); bpy.ops.mesh.normals_make_consistent(inside=False); bpy.ops.object.mode_set(mode='OBJECT')
    n=len(m.polygons); k=ob.modifiers.new('d','DECIMATE'); k.ratio=min(1,BUD[g]/n); bpy.ops.object.modifier_apply(modifier='d')
    try: bpy.ops.object.shade_smooth_by_angle(angle=math.radians(35))
    except Exception as e: print(e)
    print('PART',g,n,len(m.polygons)); ob.select_set(False)
bpy.ops.export_scene.gltf(filepath=S+'/sw/m4.glb',export_format='GLB',export_yup=False,export_apply=True,export_materials='NONE',export_texcoords=False)
