import FreeCAD, Part, json, sys

path = r"C:\Learning kids\robot\mecanica\Piezas_imprimibles.FCStd"
doc = FreeCAD.openDocument(path)
out = []
for obj in doc.Objects:
    rec = {
        "name": obj.Name,
        "label": obj.Label,
        "type": obj.TypeId,
        "group": [g.Name for g in getattr(obj, "Group", [])] if hasattr(obj, "Group") else None,
    }
    if obj.TypeId == "Sketcher::SketchObject" or hasattr(obj, "Geometry"):
        try:
            rec["sketch"] = {
                "geoms": [g.__class__.__name__ for g in obj.Geometry],
                "constraints": [c.Type for c in obj.Constraints],
                "n_geo": len(obj.Geometry),
            }
        except Exception as e:
            rec["sketch_err"] = str(e)
    if obj.TypeId in ("PartDesign::Pad", "PartDesign::Pocket", "PartDesign::Revolution", "PartDesign::Groove"):
        try:
            rec["value"] = obj.Length.Value if hasattr(obj, "Length") else None
            rec["profile"] = obj.Profile[0].Name if getattr(obj, "Profile", None) else None
            rec["midplane"] = getattr(obj, "Midplane", None)
            rec["reversed"] = getattr(obj, "Reversed", None)
            rec["upToFace"] = getattr(obj, "UpToFace", None)
        except Exception:
            pass
    if obj.TypeId == "PartDesign::Body":
        try:
            rec["features"] = [f.Name + ":" + f.TypeId.split("::")[-1] for f in obj.Group]
            rec["tip"] = obj.Tip.Name if obj.Tip else None
        except Exception:
            pass
    out.append(rec)

print("=== OBJECTS ===")
for r in out:
    print(json.dumps(r, ensure_ascii=False))

print("=== TREE ===")
def walk(o, d=0):
    print("  " * d + f"{o.Name} [{o.TypeId}] label={o.Label}")
    for c in getattr(o, "Group", []):
        walk(c, d + 1)
for o in doc.Objects:
    if o.TypeId in ("App::DocumentObjectGroup", "App::Part"):
        walk(o)

try:
    m = doc.getObject("Montaje")
    if m:
        print("=== MONTAJE PLACEMENTS ===")
        for o in m.Group:
            p = o.Placement
            print(o.Name, "|", o.Label, "| base=", tuple(round(v, 3) for v in p.Base), "| rot=", tuple(round(v, 3) for v in p.Rotation.Q))
except Exception as e:
    print("montaje err", e)
