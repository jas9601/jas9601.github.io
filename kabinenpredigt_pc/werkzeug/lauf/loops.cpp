#include "KpLauf.h"
#include <cstdio>
#include <fstream>
#include <iterator>
#include <algorithm>
using namespace KP;
int main(int c,char**v){ std::ifstream f(v[1],std::ios::binary); std::vector<uint8_t> d((std::istreambuf_iterator<char>(f)),{}); Lager G; G.laden(d.data(),d.size()); Koerper K(G);
 for(auto&t:G.tab){ printf("%-8s v %.2f dauer %.2f len %d | ",t.n.c_str(),t.v,t.dauer,t.len); double fps=(t.len-1)/t.dauer; for(int s=0;s<2;s++){ int st=0; double lo=9; for(int i=0;i<t.len-1;i++){ st+=G.st[s][t.a+i]; }
   // Zehe im Koerperraum
   std::vector<V3> Z; for(int i=0;i<t.len;i++){ Haltung h; G.bild(t.a+i,h); std::vector<Q4> Q=h.L; std::vector<V3> J(G.B,h.P); auto mul=[](Q4 a,Q4 b){return Q4{a.w*b.x+a.x*b.w+a.y*b.z-a.z*b.y,a.w*b.y-a.x*b.z+a.y*b.w+a.z*b.x,a.w*b.z+a.x*b.y-a.y*b.x+a.z*b.w,a.w*b.w-a.x*b.x-a.y*b.y-a.z*b.z};}; auto rot=[&](Q4 q,V3 p){Q4 r=mul(mul(q,{p.x,p.y,p.z,0}),{-q.x,-q.y,-q.z,q.w});return V3{r.x,r.y,r.z};}; for(int j:G.unter){int p=G.pa[j];Q[j]=mul(Q[p],h.L[j]);V3 o=rot(Q[p],h.O[j]);J[j]={J[p].x+o.x,J[p].y+o.y,J[p].z+o.z};} Z.push_back(J[G.bei[s][3]]); lo=std::min(lo,Z.back().y);} 
   int nt=0;double sv=0,vm=0,sn=0; for(int i=0;i<t.len-1;i++){ double vz=(Z[i+1].z-Z[i].z)*fps,vx=(Z[i+1].x-Z[i].x)*fps; if(Z[i].y<.045){nt++;sv+=vz;} if(G.st[s][t.a+i]){sn++;vm+=std::hypot(vz,vx);} } printf("%c tiefste %.3f steht %2d tief %2d vz tief %.2f |v| steht %.2f | ",s?'r':'l',lo,st,nt,nt?sv/nt:0.,sn?vm/sn:0.); } puts(""); } }
