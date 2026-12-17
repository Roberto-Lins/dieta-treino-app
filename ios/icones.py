"""Desenha ios/icones/*.png (o halter do app), sem bibliotecas. Uso: python3 ios/icones.py"""
import os,struct,zlib
A=os.path.dirname(os.path.abspath(__file__));H=lambda c:tuple(int(c[i:i+2],16) for i in(0,2,4));FUNDO=H('0b1131')
R=[(32,69,26,54,8,H('2b59ff')),(134,69,26,54,8,H('2b59ff')),(54,55,24,82,8,H('ff5233')),(114,55,24,82,8,H('ff5233')),(73,89,46,14,3,H('f2f5ff'))]
def cor(x,y):
    c=FUNDO
    for a,b,w,h,r,k in R:
        if a<=x<=a+w and b<=y<=b+h:
            dx=max(a+r-x,0,x-(a+w-r));dy=max(b+r-y,0,y-(b+h-r))
            if dx*dx+dy*dy<=r*r:c=k
    return c
for n in(180,192,512):
    S=3;e=192/n;lin=[]
    for y in range(n):
        l=bytearray([0])
        for x in range(n):
            p=[cor((x+(i+.5)/S)*e,(y+(j+.5)/S)*e) for i in range(S) for j in range(S)];l+=bytes(sum(q[k] for q in p)//len(p) for k in range(3))
        lin.append(bytes(l))
    b=lambda t,d:struct.pack('>I',len(d))+t+d+struct.pack('>I',zlib.crc32(t+d))
    os.makedirs(A+'/icones',exist_ok=True);open(f'{A}/icones/{n}.png','wb').write(b'\x89PNG\r\n\x1a\n'+b(b'IHDR',struct.pack('>IIBBBBB',n,n,8,2,0,0,0))+b(b'IDAT',zlib.compress(b''.join(lin),9))+b(b'IEND',b''))
