#include "KpLauf.h"
#include <cstdio>
#include <fstream>
#include <iterator>
#include <algorithm>
#include <chrono>
#include <map>
#include <array>
using namespace KP;
// dump BIN SZENEN.txt AUS.bin : 30 Bilder je Sekunde, je Spieler Ort, Blick, Tempo, Bewegung, Zehen und Huefte in der Welt
int main(int c,char**v){ std::ifstream f(v[1],std::ios::binary); std::vector<uint8_t> d((std::istreambuf_iterator<char>(f)),{}); Lager G; if(!G.laden(d.data(),d.size())){puts("bin");return 1;} std::ifstream s(v[2]); auto R=[&]{std::string x;s>>x;return x=="nan"?NAN:std::stod(x);}; int NS=(int)R(); FILE* o=fopen(v[3],"wb"); double ms=0;long nb=0;
 for(int q0=0;q0<NS;q0++){ int n=(int)R(),tor=(int)R();R();R();int m=(int)R(); Szene S(G,22,11,0.); 
  for(int i=0;i<n;i++){ double z[6];for(double&x:z)x=R(); S.ball.P.push_back({z[1]-52.5,z[0]-34}); S.hoehe.push_back(z[2]); S.besitzer((int)z[5]); for(int k=0;k<22;k++){ double a=R(),e=R(); S.weg[k].P.push_back({e-52.5,a-34}); } S.weg[22].P.push_back({NAN,NAN}); }
  for(int k=0;k<22;k++)glatt(S.weg[k].P);
  std::vector<std::pair<int,Plan>> A; for(int i=0;i<m;i++){ Plan p; p.t=R(); int k=(int)R(); s>>p.art; p.ri=R(); p.hatRi=true; int w=(int)R(); for(int j=0;j<w;j++)p.w.push_back(R()); A.push_back({k,p}); } S.plaene(A);
  static const std::vector<std::string> W={"frust7","frust8","kniet1","kniet2","kniet3","puste1","puste2","schuh","dirig","mauer"}; static std::map<std::string,int> gez;
  int bis=(int)(n*.2*30)-8; std::vector<std::array<double,3>> X; std::vector<std::string> NA; for(auto&a:A) for(auto&w:W) if(a.second.art==w&&gez[w]<2&&a.second.t>1){gez[w]++;X.push_back({a.second.t,(double)a.first,0});NA.push_back(w);}
  for(int i=0;i<bis;i++){ S.takt(1/30.,i/30.); for(size_t x=0;x<X.size();x++){ double t=i/30.-X[x][0]; if(t>-1&&t<12&&i%6==0){ Figur&F=S.F[(int)X[x][1]]; fprintf(o,"%s %d %.2f %d",NA[x].c_str(),q0,t,(int)X[x][1]); double co=1,si=0; for(auto&p:F.J)fprintf(o," %.3f %.3f %.3f",p.x+F.ort.x,p.y,p.z+F.ort.z); fprintf(o," %s\n",F.name>=0&&F.name<100000?(F.name<(int)G.tab.size()?G.tab[F.name].n:G.A(F.name).n).c_str():"-"); } } } }
 fclose(o); printf("%ld Bilder, %.2f ms je Bild\n",nb,ms/std::max(1L,(long)nb)); }
