"""Regeln des Baukastens (gleich in C++ und im Kern): Ecke nur, wenn beide Nachbarn stehen und mindestens Stufe 2 haben, dann in Hoehe des kleineren; Dach nur, wenn beide eins haben und gleich hoch sind. Giebel am freien oder hoeheren Ende"""
import numpy as np
A,B,R=60.5,41.5,11.;a,b=A-R,B-R
def region(x,z):
    x=np.asarray(x);z=np.asarray(z);e=1e-3;r=np.full(x.shape,-1);mx=np.abs(x)<=a+e;mz=np.abs(z)<=b+e
    r[mx&(z<0)&~mz]=0;r[mx&(z>0)&~mz]=4;r[mz&(x>0)&~mx]=2;r[mz&(x<0)&~mx]=6;k=~mx&~mz;r[k&(x>0)&(z<0)]=1;r[k&(x>0)&(z>0)]=3;r[k&(x<0)&(z>0)]=5;r[k&(x<0)&(z<0)]=7;return r
def ecken(st,da,offen=(0,0,0,0)):
    E={};G=[[0,0] for _ in range(4)]
    for i in range(4):   # Ecke zwischen Tribuene i und i+1
        j=(i+1)%4;m=min(st[i],st[j]);n=m if m>=2 and not offen[i] else 0;E[2*i+1]=(n,int(n>0 and da[i] and da[j] and st[i]==st[j]))
        G[i][1]=int(st[i]!=n);G[j][0]=int(st[j]!=n)
    return E,G
