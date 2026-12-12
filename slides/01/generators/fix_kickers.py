import re
SEC=[(4,14,'01 LA NEURONA ARTIFICIAL'),(15,26,'02 BACKPROPAGATION'),(27,35,'03 FUNCIONES DE ACTIVACIÓN'),(36,42,'04 EL GRADIENTE SE DESVANECE'),(43,45,'05 APROXIMACIÓN UNIVERSAL'),(46,48,'06 SÍNTESIS')]
for a,b,t in SEC:
    for n in range(a,b+1):
        f=f'/home/claude/portada/diapo{n}.html';s=open(f).read()
        s2=re.sub(r'(<div class="kicker"[^>]*>)[^<]*(</div>)',lambda m:m.group(1)+t+m.group(2),s)
        if s2!=s: open(f,'w').write(s2)
