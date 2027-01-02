#include "KpLauf.h"
#include <cstdio>
#include <cmath>
#include <fstream>
#include <iterator>
using namespace KP;
int main(int c,char**v){ std::ifstream f(v[1],std::ios::binary); std::vector<uint8_t> d((std::istreambuf_iterator<char>(f)),{}); Lager G; if(!G.laden(d.data(),d.size()))return 1;
 const int N=90; double V[9]={5.11,4.89,4.75,4.28,3.81,3.11,2.41,1.71,.95}; Szene S(G,22,11,0.);
 for(int k=0;k<22;k++){ const double skal=k%11<6?1.:1.25, T=2.44*(k%11<3?1.:k%11<6?.8:k%11<9?1.1:.65); double x=-40; std::vector<V2> P; for(int i=0;i<N;i++){ const double t=i*.2; double w=t<6?5.11*std::min(1.,t/2.):t<6+T?[&]{double u=(t-6)/T*8;int q=(int)u;return V[q]+(V[std::min(8,q+1)]-V[q])*(u-q);}():std::max(0.,.95-(t-6-T)*2.5); x+=w*skal*.2; P.push_back({x,-30.+k*2.8}); } S.weg[k].P=P; }
 for(int i=0;i<N;i++){S.ball.P.push_back({45,0});S.hoehe.push_back(0);S.besitzer(-1);S.weg[22].P.push_back({0,33});} S.plaene({});
 auto id=[&](const char*n){for(int i=0;i<G.B;i++)if(G.nm[i]==n)return i;return 0;}; const int I[]={id("pelvis"),id("neck_01"),id("ball_l"),id("ball_r"),id("thigh_l"),id("thigh_r")};
 for(int i=0;i<N*6-12;i++){S.takt(1/30.,i/30.); for(int k=0;k<22;k++){Figur&F=S.F[k]; printf("%d %d %f %f %f",i,k,F.ort.x,F.ort.z,F.blick); for(int q:I)printf(" %f %f %f",F.J[q].x,F.J[q].y,F.J[q].z); printf(" %s\n",F.name>=0&&F.name<(int)G.tab.size()?G.tab[F.name].n.c_str():"-"); }}
}
