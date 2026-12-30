#include "KpLauf.h"
#include <cstdio>
#include <fstream>
#include <sstream>
#include <iterator>
#include <chrono>
using namespace KP;
int main(int c,char**v){ std::ifstream f(v[1],std::ios::binary); std::vector<uint8_t> d((std::istreambuf_iterator<char>(f)),{}); Lager G; if(!G.laden(d.data(),d.size())){puts("Lager kaputt");return 1;} std::ifstream s(v[2]); auto R=[&]{std::string x;s>>x;return x=="nan"?NAN:std::stod(x);}; int n=(int)R(),h=(int)R(); double AB=R(),BI=R(); int tor=(int)R(),sch=(int)R(); Szene S(G,22,h,0); std::vector<std::vector<V2>> P(23);
 for(int i=0;i<n;i++){ double x=R(),y=R(),z=R(),rx=R(),ry=R(); int b=(int)R(); S.ball.P.push_back({y-52.5,x-34}); S.hoehe.push_back(z); S.besitz.push_back(b); P[22].push_back({ry-52.5,rx-34}); for(int k=0;k<22;k++){ double a=R(),e=R(); P[k].push_back({e-52.5,a-34}); } }
  Jubel JB; if(tor>=0){ std::vector<std::vector<V2>> Q(P.begin(),P.begin()+22); JB=nachTor(Q,tor,sch,22,h,G.wege); for(int k=0;k<22;k++)P[k]=Q[k]; JB.treffer=netzBall(S.ball.P,S.hoehe,tor,JB.punkt); }
 for(int k=0;k<23;k++){ if(k<22) glatt(P[k]); S.weg[k].P=P[k]; } int m=(int)R(); std::vector<std::pair<int,Plan>> A; for(int i=0;i<m;i++){ Plan p; p.t=R(); int k=(int)R(); s>>p.art; p.ri=R(); p.hatRi=true; int w=(int)R(); if(p.art=="parade")p.w.push_back(p.ri); for(int j=0;j<w;j++)p.w.push_back(R()); if(tor<0||p.t<tor*.2+.3)A.push_back({k,p}); } if(tor>=0){ for(auto&x:JB.akt)A.push_back(x); S.jubeln(JB); } S.plaene(A);
 int ID[8]; const char* N[]={"pelvis","head","hand_l","hand_r","foot_l","foot_r","ball_l","ball_r"}; for(int i=0;i<8;i++) for(int j=0;j<G.B;j++) if(G.nm[j]==N[i]) ID[i]=j; FILE* o=fopen(v[3],"wb"); auto t0=std::chrono::steady_clock::now(); int nb=0; double sek=0;
 for(int q=(int)((AB-2)*30);q<(int)(BI*30);q++){ double t=q/30.; auto a=std::chrono::steady_clock::now(); S.takt(1/30.,t); sek+=std::chrono::duration<double>(std::chrono::steady_clock::now()-a).count(); nb++; if(t<AB) continue; for(int k=0;k<22;k++){ double z[31]={t,(double)k,S.ballOrt.x,S.ballOrt.z}; if(S.F[k].da){ z[4]=S.F[k].ort.x;z[5]=S.F[k].ort.z;z[6]=S.F[k].blick; for(int i=0;i<8;i++){z[7+i*3]=S.F[k].J[ID[i]].x;z[8+i*3]=S.F[k].J[ID[i]].y;z[9+i*3]=S.F[k].J[ID[i]].z;} } fwrite(z,8,31,o);} } fclose(o); printf("%d Bilder, %.3f ms je Bild fuer 23 Leute\n",nb,sek/nb*1000); }
