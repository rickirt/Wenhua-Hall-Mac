#include <Python.h>
#include <mach-o/dyld.h>
#include <limits.h>
#include <libgen.h>
#define CHECK(expr) do {PyStatus status=(expr);if(PyStatus_Exception(status))Py_ExitStatusException(status);}while(0)
static void addpath(PyConfig *cfg,const char *base,const char *suffix){
    char path[PATH_MAX];
    if(snprintf(path,sizeof(path),"%s/%s",base,suffix)>=sizeof(path))exit(1);
    wchar_t *w=Py_DecodeLocale(path,NULL);
    if(!w)exit(1);
    CHECK(PyWideStringList_Append(&cfg->module_search_paths,w));
    PyMem_RawFree(w);
}
int main(int argc,char **argv){
    char path[PATH_MAX],bin[PATH_MAX],home[PATH_MAX],script[PATH_MAX];
    uint32_t n=sizeof(path);
    if(_NSGetExecutablePath(path,&n)||!realpath(path,bin))return 1;
    int service=argc>1&&!strcmp(argv[1],"--service");
    if(service){argc--;argv++;}
    if(argc!=1 && !(argc==3 && !strcmp(argv[1],"--test")))return 2;
    PyPreConfig pre;
    PyPreConfig_InitIsolatedConfig(&pre);
    pre.utf8_mode=1;
    CHECK(Py_PreInitialize(&pre));
    PyConfig cfg;
    PyConfig_InitIsolatedConfig(&cfg);
    cfg.site_import=cfg.write_bytecode=cfg.buffered_stdio=cfg.parse_argv=0;
    cfg.module_search_paths_set=1;
    CHECK(PyConfig_SetBytesString(&cfg,&cfg.program_name,bin));
    if(snprintf(home,sizeof(home),"%s/../Resources",dirname(bin))>=sizeof(home))return 1;
    if(snprintf(script,sizeof(script),"%s/%s.py",home,service?"service":"bridge")>=sizeof(script))return 1;
    CHECK(PyConfig_SetBytesString(&cfg,&cfg.home,home));
    CHECK(PyConfig_SetBytesString(&cfg,&cfg.run_filename,script));
    addpath(&cfg,home,"stdlib.zip");
    addpath(&cfg,home,"../Frameworks");
    addpath(&cfg,home,".");
    argv[0]=script;
    CHECK(PyConfig_SetBytesArgv(&cfg,argc,argv));
    CHECK(Py_InitializeFromConfig(&cfg));
    PyConfig_Clear(&cfg);
    return Py_RunMain();
}
