#!/usr/bin/env python3
"""Prépare une image de recette à couche unique sans modifier le daemon.
Les fichiers du rootfs sont exportés par crane (traitement OCI des whiteouts).
Aucune extraction Python et aucun accès à un volume ou registre en écriture.
"""
import argparse,hashlib,io,json,pathlib,subprocess,tarfile
p=argparse.ArgumentParser();p.add_argument('--crane',required=True);p.add_argument('--image',required=True);p.add_argument('--dossier',required=True)
a=p.parse_args();d=pathlib.Path(a.dossier);d.mkdir(parents=True,exist_ok=True)
def run(*args):return subprocess.check_output([a.crane,*args])
digest=run('digest','--platform','linux/amd64',a.image).decode().strip()
source=a.image.split('@')[0]+'@'+digest
config=json.loads(run('config','--platform','linux/amd64',source));manifest=json.loads(run('manifest','--platform','linux/amd64',source))
rootfs=d/'rootfs.tar'
subprocess.run([a.crane,'export','--platform','linux/amd64',source,str(rootfs)],check=True)
h=hashlib.sha256()
with rootfs.open('rb') as f:
 for block in iter(lambda:f.read(1024*1024),b''):h.update(block)
config['rootfs']={'type':'layers','diff_ids':['sha256:'+h.hexdigest()]};config['history']=[]
config.setdefault('config',{}).setdefault('Labels',{}).update({'fr.avecstudy.recette':'103','fr.avecstudy.source.digest':digest})
raw=json.dumps(config,separators=(',',':')).encode();name=hashlib.sha256(raw).hexdigest()+'.json'
archive=d/'postgres-compact.tar'
with tarfile.open(archive,'w') as t:
 def add(n,b):
  i=tarfile.TarInfo(n);i.size=len(b);t.addfile(i,io.BytesIO(b))
 add(name,raw);add('manifest.json',json.dumps([{'Config':name,'RepoTags':[a.image],'Layers':['rootfs.tar']}]).encode())
 t.add(rootfs,arcname='rootfs.tar',recursive=False)
result={'source':source,'couches_origine':len(manifest['layers']),'couches_recette':1,'rootfs_octets':rootfs.stat().st_size,'archive':str(archive),'configuration_conservee':True,'registre_modifie':False}
(d/'preuve-image.json').write_text(json.dumps(result,indent=2)+'\n');print(json.dumps(result))
