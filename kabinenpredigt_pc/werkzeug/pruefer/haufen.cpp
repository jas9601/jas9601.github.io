#include "KpLauf.h"
#include <cstdio>
#include <fstream>
#include <iterator>
using namespace KP;
int main(int c,char**v){ std::ifstream f(v[1],std::ios::binary); std::vector<uint8_t> d((std::istreambuf_iterator<char>(f)),{}); Lager G; if(!G.laden(d.data(),d.size()))return 1; double bank=atof(v[3]); bool ru=atoi(v[4]);
 const int N=110,I0=10; std::vector<std::vector<V2>> P(22,std::vector<V2>(N)); double A[11][2]={{-50,0},{5,-20},{2,-6},{0,7},{6,22},{22,-8},{24,10},{30,-3},{38,-16},{40,14},{43,-2}}; double B[11][2]={{51,0},{40,-12},{42,-3},{43,5},{39,15},{33,-9},{31,4},{34,12},{20,-5},{18,9},{10,0}};
 for(int k=0;k<11;k++)for(int i=0;i<N;i++){P[k][i]={A[k][0]+.0*i,A[k][1]};P[11+k][i]={B[k][0],B[k][1]};}
 for(int i=0;i<=I0;i++)P[10][i]={40+.3*i,-3+.1*i};
 auto R=P; Jubel J=nachTor(P,I0,10,22,11,G.wege,9.,false,ru,bank,-1); Szene S(G,22,11,0.); for(int k=0;k<22;k++)S.weg[k].P=P[k]; for(int i=0;i<N;i++){S.ball.P.push_back({53,1});S.hoehe.push_back(0);S.besitzer(-1);} std::vector<std::pair<int,Plan>> pl=J.akt; for(auto&x:pl)printf("%d %s %.1f\n",x.first,x.second.art.c_str(),x.second.t); S.plaene(pl); S.jubeln(J);
 FILE*o=fopen(v[2],"wb"); int B_=G.B; fwrite(&B_,4,1,o); for(int i=0;i<N*6-12;i++){S.takt(1/30.,i/30.); if(i%6)continue; for(int k=0;k<11;k++){Figur&F=S.F[k];float z[4]={(float)i,(float)k,(float)F.ort.x,(float)F.ort.z};fwrite(z,4,4,o);double co=cos(F.blick),si=sin(F.blick);for(int j=0;j<B_;j++){V3 p=F.J[j];float q[3]={(float)(p.x*co+p.z*si+F.ort.x),(float)p.y,(float)(-p.x*si+p.z*co+F.ort.z)};fwrite(q,4,3,o);}}} fclose(o);}
