# STUFE B 9 Stadion-Baukasten: 40 Tribuenenteile einlesen (Material wie bei den fertigen Stadien)
# STILL 14
import sys, os, importlib, zipfile, glob; sys.path.insert(0, os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'lib'))
import kpl; importlib.reload(kpl); from kpl import *
log = Log('auftrag_354.txt')
try:
    R4 = '/Game/Kabinenpredigt/R4'; Z = os.path.join(HIER, 'stadionteile'); os.makedirs(Z, exist_ok=True); S = unreal.get_editor_subsystem(unreal.StaticMeshEditorSubsystem)
    for q in sorted(glob.glob(os.path.join(HIER, 'stadionteile_*.zip'))): zipfile.ZipFile(q).extractall(Z)
    L = sorted(glob.glob(os.path.join(Z, 'St*_*.glb'))); log('Dateien %d' % len(L)); ges = 0; f = {}
    for d in L:
        n = os.path.basename(d)[2:-4]; z = R4 + '/Bk/T' + n
        if EAS.does_directory_exist(z): EAS.delete_directory(z)
        p = unreal.ImportAssetParameters(); p.is_automated = True; unreal.InterchangeManager.get_interchange_manager_scripted().import_asset(z, unreal.InterchangeManager.create_source_data(d.replace('\\', '/')), p); k = 0
        for q in netze(z):
            m = unreal.load_asset(q)
            try: e = S.get_nanite_settings(m); e.set_editor_property('enabled', False); S.set_nanite_settings(m, e, True)
            except Exception as x: log(str(x)[:100])
            for i, sl in enumerate(m.get_editor_property('static_materials')):
                t = str(sl.get_editor_property('material_slot_name')); t = t[t.find('S_'):]; a = unreal.load_asset(R4 + '/Mat/' + t) if EAS.does_asset_exist(R4 + '/Mat/' + t) else None
                if a: m.set_material(i, a)
                else: f[t] = f.get(t, 0) + 1
            EAS.save_loaded_asset(m, False); k += 1
        ges += k; log('T%s: %d Netze %s' % (n, k, [q.split('.')[-1] for q in netze(z)][:3] if n in ('1_0', '4_1') else ''))
    log('Zusammen %d Netze, ohne Material %s' % (ges, f))
    G_ = os.path.join(HIER, 'KPSpiel', 'Config', 'DefaultGame.ini'); t = open(G_, encoding='utf-8').read()
    if 'R4/Bk"' not in t: open(G_, 'a', encoding='utf-8').write('\n+DirectoriesToAlwaysCook=(Path="/Game/Kabinenpredigt/R4/Bk")\n')
except Exception as e:
    import traceback; log(traceback.format_exc()[-1500:])
log('FERTIG')
