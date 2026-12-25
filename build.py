from pathlib import Path
import hashlib, shutil, subprocess as sp, zipfile, sys

d=Path(__file__).resolve().parent
out=d/'build'
out.mkdir(exist_ok=True)
if len(sys.argv)!=2:
 raise SystemExit('Usage: python3 build.py /path/to/python-3.13.17-macos11.pkg')
pkg=Path(sys.argv[1]).resolve()
if hashlib.sha256(pkg.read_bytes()).hexdigest()!='3053592af66128269efab37fe7851a4894920b27c442aeec99ce4d34d17c07e3':
 raise SystemExit('Check the Python 3.13.17 universal2 installer and its SHA-256.')
def run(*args):
 sp.run(args,check=True)
def put(a,b):
 shutil.copyfile(a,b)
def sign(path):
 run('codesign','-f','-s','-',path)

expanded=out/'expanded'
if not expanded.exists():run('pkgutil','--expand-full',pkg,expanded)
p=expanded/'Python_Framework.pkg/Payload/Versions/3.13'
lib=p/'lib/python3.13'
app=out/'文华殿.app'
if app.exists():shutil.rmtree(app)
c=app/'Contents'
r=c/'Resources'
m=c/'MacOS'
f=c/'Frameworks'
m.mkdir(parents=True)
f.mkdir()
shutil.copytree(d/'Resources',r,copy_function=shutil.copyfile,ignore=shutil.ignore_patterns('.*','__pycache__','*.pyc'))
put(d/'Info.plist',c/'Info.plist')
cc=['clang','-O2','-arch','arm64','-arch','x86_64','-mmacosx-version-min=13.0']
run(*cc,'-fobjc-arc','-I'+str(d/'Native'),d/'Native/main.m','-framework','Cocoa','-framework','QuartzCore','-framework','WebKit','-o',m/'Wenhua')
py=f/'libpython3.13.dylib'
put(p/'Python',py)
run('install_name_tool','-id','@executable_path/../Frameworks/'+py.name,py)
sign(py)
run(*cc,'-I'+str(p/'Headers'),d/'Native/link.c',py,'-o',m/'WenhuaLink')
sign(m/'WenhuaLink')
for module in '_json fcntl _posixsubprocess select math _uuid _heapq _queue unicodedata zlib _datetime _sqlite3 _blake2 _sha1 _sha2 _sha3 _md5 _random _struct binascii _bisect _opcode _contextvars _pickle _decimal _bz2 _lzma array'.split():
 so,=(lib/'lib-dynload').glob(module+'.*.so')
 dest=f/(module+'.so')
 put(so,dest)
 sign(dest)
for file in [*f.iterdir(),*m.iterdir()]:
 run('lipo',file,'-verify_arch','arm64','x86_64')
 deps=sp.check_output(['otool','-L',file],text=True).splitlines()[1:]
 assert all(x.strip().startswith(('/usr/lib/','/System/Library/','@executable_path/../Frameworks/')) for x in deps if x.startswith('\t')),deps
with zipfile.ZipFile(r/'stdlib.zip','w') as z:
 files=list(lib.glob('*.py'))
 for folder in 'encodings collections importlib json pathlib urllib re sqlite3 logging concurrent zipfile tomllib'.split():
  files+=list((lib/folder).rglob('*.py'))
 for file in sorted(files):
  z.writestr(zipfile.ZipInfo(str(file.relative_to(lib))),file.read_bytes())
put(lib/'LICENSE.txt',r/'PYTHON-LICENSE.txt')
(r/'RUNTIME.txt').write_text('CPython 3.13.17 from python.org. Bundled subset of the standard library and extension modules. The shared library install name is relocated. Interpreter source unchanged. See PYTHON-LICENSE.txt.\n')
sign(app)
run('codesign','--verify','--deep','--strict','--all-architectures',app)
