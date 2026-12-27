"""Pin occt-import-js. Set CM_STEP_LIB to a compatible replacement dist directory."""
import hashlib,io,os,tarfile,urllib.request
from pathlib import Path
URL='https://registry.npmjs.org/occt-import-js/-/occt-import-js-0.0.23.tgz'
SHA='4457d84176055f90b5981d40cb09b44a17142b35ceaff5734e797384148324e47a60200fb751d80b37975a0d6fc308e7fdc531c2a44d861b5fd5d95ec2865809'
def runtime(root):
    lib=Path(os.environ.get('CM_STEP_LIB',root/'build'/'step'))
    names=['occt-import-js.js','occt-import-js.wasm','license.occt-import-js.txt','license.occt.txt']
    if not os.environ.get('CM_STEP_LIB') and not all((lib/k).exists() for k in names):
        with urllib.request.urlopen(URL,timeout=90) as s: raw=s.read(32*1024*1024)
        if hashlib.sha512(raw).hexdigest()!=SHA: raise ValueError('occt-import-js SHA-512')
        lib.mkdir(parents=True,exist_ok=True)
        with tarfile.open(fileobj=io.BytesIO(raw),mode='r:gz') as archive:
            for k in names:
                (lib/k).write_bytes(archive.extractfile('package/dist/'+k).read())
    return [(lib/k).read_bytes() for k in names]

# Synchronous CSP-safe Embind closures adapted from CM Nesting on 2026-12-27.
INVOKER="""
function craftInvokerFunction(humanName,argTypes,classType,cppInvokerFunc,cppTargetFunc,isAsync){
  const first=(argTypes[1]!==null && classType!==null)?1:2;
  const stack=usesDestructorStack(argTypes),returns=argTypes[0].name!=='void';
  return createNamedFunction(humanName,function(...args){
    const cleanup=stack?[]:null, values=[];
    for(let i=first;i<argTypes.length;i++){
      const arg=i===1?this:args[i-2];
      values.push(argTypes[i].toWireType(cleanup,arg));
    }
    const result=cppInvokerFunc(cppTargetFunc,...values);
    if(stack)runDestructors(cleanup);
    else for(let i=first;i<argTypes.length;i++){
      const destroy=argTypes[i].destructorFunction;
      if(destroy!==null)destroy(values[i-first]);
    }
    if(returns)return argTypes[0].fromWireType(result);
  });
}
"""
EMVAL="""
var invokerFunction=function(obj,func,destructorsRef,args){
  const values=[];
  let offset=0;
  for(const type of types){
    values.push(type.readValueFromPointer(args+offset));
    offset+=type.argPackAdvance;
  }
  const rv=kind===1?Reflect.construct(func,values):func.apply(obj,values);
  if(!retType.isVoid)return emval_returnValue(retType,destructorsRef,rv);
};
"""
def replace_between(js,start,end,new):
    a=js.index(start)
    b=js.index(end,a+len(start))
    return js[:a]+new+js[b:]
def adapt(code):
    if "newFunc(Function" not in code: return code
    code=replace_between(code,'function newFunc(constructor,argumentList)','var ensureOverloadTable=',INVOKER)
    code=replace_between(code,'var emval_get_global=','var __emval_get_global=', 'var emval_get_global=()=>globalThis;')
    code=replace_between(code,'var functionBody=`return function (obj, func, destructorsRef, args)','var functionName=`methodCaller',EMVAL)
    assert 'newFunc(Function' not in code and 'new Function(' not in code and 'eval(' not in code
    return code
