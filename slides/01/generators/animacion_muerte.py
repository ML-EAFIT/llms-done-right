#!/usr/bin/env python3
"""GIF: una red ReLU con tasa de aprendizaje grande va perdiendo neuronas durante el entrenamiento."""
import pickle, numpy as np
import matplotlib; matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib import font_manager as fm
from PIL import Image
AF='/usr/share/fonts/truetype/google-fonts/ofl/anton/Anton-Regular.ttf'; fm.fontManager.addfont(AF); ANTON=fm.FontProperties(fname=AF)
INK,RED,PAPER='#1A1A1A','#E63027','#F3EDE2'
D=pickle.load(open('espiral_snaps.pkl','rb'));X,Y=D['X'],D['Y']
r=np.random.default_rng(3);H=12;lr=3;STEPS=300
W1=r.normal(0,1,(2,H));b1=np.zeros(H);W2=r.normal(0,np.sqrt(2/H),(H,H));b2=np.zeros(H);w=r.normal(0,np.sqrt(1/H),H);b=0.
hist=[]
for t in range(STEPS+1):
    z1=X@W1+b1;a1=np.maximum(z1,0);z2=a1@W2+b2;a2=np.maximum(z2,0);z=a2@w+b
    s=1/(1+np.exp(-np.clip(z,-30,30)));loss=float(-np.mean(Y*np.log(s+1e-12)+(1-Y)*np.log(1-s+1e-12)))
    hist.append(dict(d1=(z1<=0).all(0),d2=(z2<=0).all(0),loss=loss,acc=float(((z>0)==Y).mean()),P=(W1.copy(),b1.copy(),W2.copy(),b2.copy(),w.copy(),b)))
    dz=(s-Y)/len(Y);gw=a2.T@dz;gb=dz.sum();da2=np.outer(dz,w)*(z2>0);gW2=a1.T@da2;gb2=da2.sum(0);da1=da2@W2.T*(z1>0);gW1=X.T@da1;gb1=da1.sum(0)
    W1-=lr*gW1;b1-=lr*gb1;W2-=lr*gW2;b2-=lr*gb2;w-=lr*gw;b-=lr*gb
cnt=np.array([h['d1'].sum()+h['d2'].sum() for h in hist]);LOSS=np.array([h['loss'] for h in hist])
GG=120;gx=np.linspace(-1.1,1.1,GG);GX,GY=np.meshgrid(gx,gx);GP=np.c_[GX.ravel(),GY.ravel()]
def pred(P):
    W1,b1,W2,b2,w,b=P;return (np.maximum(np.maximum(GP@W1+b1,0)@W2+b2,0)@w+b).reshape(GG,GG)

def frame(t,path):
    h=hist[t];prev=hist[max(t-5,0)]
    fig=plt.figure(figsize=(16,9),dpi=80,facecolor=PAPER)
    fig.text(.06,.915,'04 EL GRADIENTE SE DESVANECE',color=RED,fontsize=13,fontweight='bold')
    fig.text(.06,.835,'CÓMO MUERE ',fontproperties=ANTON,fontsize=46,color=INK)
    fig.text(.272,.835,'UNA RED RELU',fontproperties=ANTON,fontsize=46,color=RED)
    ax=fig.add_axes([.02,.13,.54,.62]);ax.set_xlim(0,1000);ax.set_ylim(500,-10);ax.axis('off')
    N=12;gap=380/(N-1);cols=[110,400,690,900]
    ys=lambda n:[20+gap*(N-1)/2] if n==1 else ([20+gap*3,20+gap*8] if n==2 else [20+i*gap for i in range(n)])
    L=[(2,None,None),(12,h['d1'],prev['d1']),(12,h['d2'],prev['d2']),(1,None,None)];Ys=[ys(n) for n,_,_ in L]
    dead=lambda l,i:L[l][1] is not None and L[l][1][i]
    for l in range(3):
        for i,a in enumerate(Ys[l]):
            for j,c in enumerate(Ys[l+1]):
                off=dead(l,i) or dead(l+1,j)
                ax.plot([cols[l],cols[l+1]],[a,c],color=INK if off else RED,alpha=.05 if off else .22,lw=1)
    for l,(n,d,p) in enumerate(L):
        for i,y in enumerate(Ys[l]):
            x=cols[l]
            if l in (0,3):
                ax.scatter([x],[y],s=600,c=PAPER,edgecolors=INK,linewidths=2.5,zorder=3)
                ax.text(x,y,['$x_1$','$x_2$'][i] if l==0 else '$y$',ha='center',va='center',fontsize=16,zorder=4)
            elif d[i]:
                ax.scatter([x],[y],s=330,c='#DAD4CA',edgecolors='#9A958D',linewidths=1.5,zorder=3)
                ax.text(x,y,'✕',ha='center',va='center',fontsize=11,color=INK,zorder=4)
                if not p[i]: ax.scatter([x],[y],s=750,facecolors='none',edgecolors=RED,linewidths=2.5,zorder=5)
            else: ax.scatter([x],[y],s=330,c=RED,zorder=3)
    for l,tx in enumerate(['ENTRADA','CAPA 1','CAPA 2','SALIDA']): ax.text(cols[l],455,tx,ha='center',fontproperties=ANTON,fontsize=14,color=INK,alpha=.6)
    # derecha: lo que predice la red
    ad=fig.add_axes([.58,.17,.3,.533]);ad.set_facecolor(PAPER)
    Z=pred(h['P']);ad.contourf(GX,GY,Z,levels=[0,1e9],colors=[RED],alpha=.13)
    ad.contour(GX,GY,Z,levels=[0],colors=[RED],linewidths=3)
    ad.scatter(X[Y==0,0],X[Y==0,1],s=12,c=PAPER,edgecolors=INK,linewidths=.9);ad.scatter(X[Y==1,0],X[Y==1,1],s=13,c=RED)
    ad.set_xlim(-1.1,1.1);ad.set_ylim(-1.1,1.1);ad.set_xticks([]);ad.set_yticks([])
    for s_ in ad.spines.values(): s_.set_color(INK);s_.set_linewidth(1.5)
    if (Z>0).all() or (Z<=0).all(): ad.text(0,0,'SIN FRONTERA',ha='center',va='center',fontproperties=ANTON,fontsize=30,color=RED,bbox=dict(fc=PAPER,ec=RED,lw=2,pad=8))
    fig.text(.58,.725,'LO QUE PREDICE LA RED',fontproperties=ANTON,fontsize=16,color=RED)
    n=cnt[t]
    fig.text(.06,.06,f'PASO {t}',fontproperties=ANTON,fontsize=24,color=INK)
    fig.text(.2,.06,f'{n} DE 24 NEURONAS MUERTAS',fontproperties=ANTON,fontsize=24,color=RED if n>4 else INK)
    fig.savefig(path,facecolor=PAPER);plt.close(fig)

if __name__=='__main__':
    ts=list(range(0,STEPS+1,3))
    if ts[-1]!=STEPS: ts.append(STEPS)
    fr=[]
    for t in ts: frame(t,'/tmp/m.png');fr.append(Image.open('/tmp/m.png').convert('RGB'))
    d=[200]*len(fr);d[-1]=4000
    pal=fr[-1].quantize(colors=200);q=[f.quantize(palette=pal,dither=Image.Dither.NONE) for f in fr]
    q[0].save('Como muere una red ReLU.gif',save_all=True,append_images=q[1:],duration=d,loop=0,optimize=True)
    fr[-1].save('/tmp/m_last.png');print('gif ok',len(fr))
