import json
h=open('admin.html',encoding='utf-8').read()
w=open('worker.tpl.js',encoding='utf-8').read().replace('__ADMIN_HTML__',json.dumps(h,ensure_ascii=False).replace('</script','<\\/script') if False else json.dumps(h,ensure_ascii=False))
open('worker.js','w',encoding='utf-8').write(w)
print(len(w))
