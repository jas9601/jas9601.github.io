#include "KpLauf.h"
#include <cstdio>
#include <fstream>
#include <iterator>
#include <algorithm>
#include <chrono>
using namespace KP;
// dump BIN SZENEN.txt AUS.bin : 30 Bilder je Sekunde, je Spieler Ort, Blick, Tempo, Bewegung, Zehen und Huefte in der Welt
int main(int c,char**v){ std::ifstream f(v[1],std::ios::binary); std::vector<uint8_t> d((std::istreambuf_iterator<char>(f)),{}); Lager G; if(!G.laden(d.data(),d.size())){puts("bin");return 1;} std::ifstream s(v[2]); auto R=[&]{std::string x;s>>x;return x=="nan"?NAN:std::stod(x);}; int NS=(int)R(); FILE* o=fopen(v[3],"wb"); double ms=0;long nb=0;
 for(int q0=0;q0<NS;q0++){ int n=(int)R(),tor=(int)R();R();R();int m=(int)R(); Szene S(G,22,11,0.); 
  for(int i=0;i<n;i++){ double z[6];for(double&x:z)x=R(); S.ball.P.push_back({z[1]-52.5,z[0]-34}); S.hoehe.push_back(z[2]); S.besitzer((int)z[5]); for(int k=0;k<22;k++){ double a=R(),e=R(); S.weg[k].P.push_back({e-52.5,a-34}); } S.weg[22].P.push_back({NAN,NAN}); }
  for(int k=0;k<22;k++)glatt(S.weg[k].P);
  std::vector<std::pair<int,Plan>> A; for(int i=0;i<m;i++){ Plan p; p.t=R(); int k=(int)R(); s>>p.art; p.ri=R(); p.hatRi=true; int w=(int)R(); for(int j=0;j<w;j++)p.w.push_back(R()); A.push_back({k,p}); } S.plaene(A);
  int bis=(int)(n*.2*30)-8; if(tor>=0)bis=std::min(bis,tor*6);
  for(int i=0;i<bis;i++){ auto t0=std::chrono::steady_clock::now(); S.takt(1/30.,i/30.); ms+=std::chrono::duration<double,std::milli>(std::chrono::steady_clock::now()-t0).count();nb++; for(int k=0;k<22;k++){ Figur&F=S.F[k]; float z[24]={(float)q0,(float)i,(float)k,(float)(F.da?1:0)}; if(F.da){ z[4]=F.ort.x;z[5]=F.ort.z;z[6]=F.blick;z[7]=F.v;z[8]=F.name; z[9]=G.istSchleife(F.name)?1:0; double co=cos(F.blick),si=sin(F.blick); int J[4]={G.bei[0][3],G.bei[1][3],G.PEL,G.kf[2]}; for(int j=0;j<4;j++){V3 p=F.J[J[j]];z[10+j*3]=p.x*co+p.z*si+F.ort.x;z[11+j*3]=p.y;z[12+j*3]=-p.x*si+p.z*co+F.ort.z;} } fwrite(z,4,24,o); } } }
 fclose(o); printf("%ld Bilder, %.2f ms je Bild\n",nb,ms/nb); }
