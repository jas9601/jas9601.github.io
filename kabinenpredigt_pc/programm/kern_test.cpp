#include "KPSpiel/Source/KPSpiel/KpKernRoh.h"
#include <cstdio>
#include <fstream>
#include <sstream>
#include <thread>
#include <chrono>
int main(){ std::ifstream f("KPSpiel/Kern/kp-kern.js"); std::stringstream s; s<<f.rdbuf(); KpKernRoh K; std::string F; auto t=[]{return std::chrono::duration<double>(std::chrono::steady_clock::now().time_since_epoch()).count();}; double a=t(); bool g=K.Laden(s.str(),F); printf("laden %d %.2f %s\n",g,t()-a,F.c_str());
 a=t(); auto r=K.Ruf("neu",{"{\"verein\":\"VfL Bochum\",\"seed\":7}"},g); printf("neu %d %s %.2f\n",g,r.c_str(),t()-a); a=t(); for(int i=0;i<10;i++) r=K.Ruf("tag",{},g); printf("tag %d %s %.3f\n",g,r.c_str(),(t()-a)/10); std::string sv=K.Ruf("sichern",{},g); KpKernRoh K2; K2.Laden(s.str(),F); r=K2.Ruf("laden",{sv},g); printf("laden aus Stand %d %s %zu\n",g,r.c_str(),sv.size()); r=K2.Ruf("gibtesnicht",{},g); printf("Fehlerfall %d %.60s\n",g,r.c_str()); }
