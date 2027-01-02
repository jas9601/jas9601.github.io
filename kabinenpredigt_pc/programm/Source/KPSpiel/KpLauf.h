// Weiche Bewegung der Spieler zur Laufzeit. Port von unreal/live/laufen.py und weich.py, haengt nicht von Unreal ab.
// Ort in Metern (x laengs, z quer), y hoch. Drehungen als Quaternionen (x,y,z,w).
#pragma once
#include <array>
#include <cmath>
#include <cstdint>
#include <map>
#include <string>
#include <vector>
#include <functional>
namespace KP {
struct V2 { double x = 0, z = 0; };
struct V3 { double x = 0, y = 0, z = 0; };
struct Q4 { double x = 0, y = 0, z = 0, w = 1; };
struct Schleife { std::string n; int a = 0, len = 0; double v = 0, dauer = 1, off = 0; };
struct Aktion { std::string n; int a = 0, len = 0, k = 0; bool fest = false, kp = false; V3 punkt; };
struct Haltung { std::vector<Q4> L; V3 P; std::vector<V3> O; };           // gegen den Elternknochen
struct Figur { bool da = false; V2 ort; double blick = 0, v = 0; int name = -1; std::vector<Q4> Q; std::vector<V3> J; };   // im Koerperraum
struct Plan { double t; std::string art; bool hatRi; double ri; std::vector<double> w; };
struct Wege { std::vector<V2> knie; struct { V2 ort; double blick = 0, ab = 0; std::vector<V2> weg; } drauf[2]; };
struct Lager {
  Wege wege;
  int B = 0, N = 0, PEL = 0; std::vector<int> pa, unter; int bei[2][4]; int kf[4]; std::vector<std::string> nm; std::vector<float> L, P, O, JK; std::vector<uint8_t> st[2]; std::vector<Schleife> tab; std::vector<Aktion> akt; std::map<std::string, int> idx; std::vector<int> arm; std::map<std::string, std::vector<float>> arme;
  bool laden(const uint8_t* d, size_t n); int id(const std::string& n) const { auto i = idx.find(n); return i == idx.end() ? -1 : i->second; }
  bool istSchleife(int i) const { return i < (int)tab.size(); } const Aktion& A(int i) const { return akt[i - tab.size()]; }
  void bild(double x, Haltung& h) const; V3 jk(int i, int k) const { const float* q = &JK[(size_t)(i * 4 + k) * 3]; return { q[0], q[1], q[2] }; }
};
struct Traeg { std::vector<double> x, v; void form(int n) { x.assign(n, 0); v.assign(n, 0); } void takt(double dt, double halb) { const double y = 4 * .6931 / halb / 2, e = std::exp(-y * dt); for (size_t i = 0; i < x.size(); i++) { const double j = v[i] + x[i] * y; x[i] = e * (x[i] + j * dt); v[i] = e * (v[i] - j * y * dt); } } };
class Koerper;
struct Laeufer {   // waehlt Bewegung und Bild aus Ort, Tempo und Plan
  const Lager* G; int nr; double hnd = 0; int hndS = -1; V3 hndZ{}; double stz = 0, aw = 0, b, ph, zs, vx = 0, vz = 0, seit = 9, bild_ = 0, rate = 1; int cl; bool hatP = false, frisch = false, tw = false, ruhe = false, amBall = false, beid = false; int zwei = 0; double tiefe = 0, tief = 0, weite = 1; double jubel = 0; V2 p; std::vector<int> vor, jv, st; const Koerper* koerper = nullptr;
  std::vector<Plan> plan; size_t naechst = 0; struct { int n = -1; double t0 = 0, ri = 0; bool hatRi = false; V2 o; double b0 = 0; bool hatZ = false; V2 z; bool par = false; double tk = -99, ts = -99; bool tor = false, halt = false, tunnel = false; int n2 = -1; double w2 = 0; double zr[8] = {}; double kt = -99; int fu = -1; } jetzt;
  Laeufer(const Lager& g, int nr, double blick); void takt(double dt, V2 ort, V2 ball, double& blick, double& bild, double& v);
  int mische(int n, const Plan& q, double& w) const; int name(const std::string& art, double v, const std::vector<double>& w) const; void zeit(double dt, double t, V2 ort, V2 ball, double& blick, double& bild, double& v, V2& o2, int& na); bool steht(int c) const;
};
double zweihand(int art, double t, double& tief);   // Ball mit beiden Haenden aufheben (2), hinlegen (2 rueckwaerts gleich) oder an den Fuenfer schleudern (1): Bild im Clip, t=0 ist der Griff bzw. das Loslassen
// Stil: aus jeder echten Aufnahme werden beliebig viele Varianten. Persoenliche Eigenart, langsame Schwankung und Zufall je Aktion, alles in den Grenzen der Gelenke
struct Stil { double g = 0, arm = 1, ab[2] = { 0, 0 }, ell[2] = { 0, 0 }, vor = 0, seit = 0, dreh = 0, knie = 0, kopf = 0, bh = 0, bk = 0, zur = 0, aus = 0, spitz = 0; int bein = -1; };
struct Folge { bool da = false, halt = false; V2 p, v, e, pu; int fuss = -1; double fussT = -99; std::map<int, V2> wz; V2 takt(double dt, V2 z, V2 vz, V2 aus); };
class Koerper {
public: double erden = 0;
  const Lager* G; explicit Koerper(const Lager& g); void takt(double dt, V2 ort, double bl, double bi, int na, bool geh, const double* mitBild, double mitW, const std::vector<Q4>* arm, double armW, Figur& f); void vergiss() { n = -1; a1da = a2da = false; } bool hat() const { return a1da; }
  double wahl(const Schleife& t) const; V2 huefte() const; void greifen(Figur& f, int sd, V3 d) const; void stellung(double bild, double we, std::vector<Q4>& Q, std::vector<V3>& J) const { Haltung h; G->bild(bild, h); h.P.x *= we; vorwaerts(h, Q, J); } Stil stil; void stilisiere(Haltung& h, double dt); double am_[2] = { 0, 0 }; bool amDa = false; double tv = -1; bool hatTv = false; double tief = 0, weite = 1, wende = 0, vorn = 0, vAlt = 0, acS = 0;
  struct Aus { Haltung h; V2 ort; double bl = 0; }; Aus a1, a2; bool a1da = false, a2da = false; double zdt = 0, tempo = 0; V2 ortV; bool hatO = false;
private:
  int n = -1; double bi_ = 0; Traeg xq, xp, xo; struct { bool o = false; V3 op; Traeg d; V3 vor; bool hv = false;  double heb = 0; } fest[2]; std::vector<Q4> av0, av1; double avT = -1;
  void vorwaerts(const Haltung& h, std::vector<Q4>& Q, std::vector<V3>& J) const; void hueftdreh(Haltung& h, double w) const; void vorlage(Haltung& h, double a) const; void fuesse(double dt, V2 ort, double bl, double bi, std::vector<Q4>& Q, std::vector<V3>& J); void bein(std::vector<Q4>& Q, std::vector<V3>& J, int sd, V3 ziel) const;
};
struct Weg { std::vector<V2> P; double sprung = 3; bool ort(double u, V2& o) const; };   // 5 Punkte je Sekunde, NaN = nicht da
void glatt(std::vector<V2>& P, double sig = .9);
// Nach dem Tor: Schuetze jubelt, Mitspieler stuerzen sich drauf, Gegner lassen die Koepfe haengen, danach gehen alle einzeln zurueck
struct Jubel { int schuetze = -1, bild = -1; std::map<int, std::pair<double, double>> wann; std::vector<std::pair<int, Plan>> akt; double treffer = 0; V3 punkt; bool hatTreff = false; V2 treff; double treffRi = 0, treffT = 0; };   // treff: dort laufen ihm die Ersatzspieler entgegen
struct Wuerfel { uint32_t x; explicit Wuerfel(uint32_t n) { x = n * 2654435761u + 12345u; for (int i = 0; i < 3; i++) rand(); } double rand() { x = x * 1664525u + 1013904223u; return (x >> 8) / 16777216.; } };
struct Arme { struct E { double a, b; std::string art; double i; }; std::vector<E> P; bool hatNach = false; E nach, x; bool hatX = false; double w = 0; std::vector<Q4> aus; Arme(const Lager& g, int k, bool erster); bool takt(const Lager& g, double dt, double u, bool an, double& gewicht); };
Jubel nachTor(std::vector<std::vector<V2>>& P, int i0, int sch, int ns, int nah, const Wege& W, double dauer = 9., bool eile = false, bool ruhig = false, double bankx = 0, int holer = -1);   // eile: noch hinten oder spaeter Ausgleich, dann gibt es keinen langen Jubel
void zumAnstoss(std::vector<std::vector<V2>>& P, const std::vector<std::vector<V2>>& roh, std::vector<V2>& ball, std::vector<double>& hoehe, const std::vector<V2>& ballRoh, const std::vector<double>& hRoh, int i0, int kick);   // nach dem Jubel zurueck in die Aufstellung
double netzBall(std::vector<V2>& ball, std::vector<double>& hoehe, int i0, V3& punkt);
double beule(double t, double treffer);
struct Regie { std::function<bool(int, double, V2&)> spaeter; double leerT = 0; double tor = -1; int sch = -1; int k = -1; bool hat = false; V3 z; double fov = 24; double ky = 15, kz = 61, seitl = 0; struct Nah { double a, b; int f; double ri; int art; double von = 0, tempo = .5, steht = -99; }; std::vector<Nah> nah; int wen = -1; double schluss = -1; std::vector<int> elf; V3 kurve[2]; V2 bank[2] = { { -8, -36.4 }, { 8, -36.4 } }; V3 fest, zv{ 0, 0, 0 }; int festN = -1; double festX = 0; void stufe(int n) { ky = n == 1 ? 9.5 : n == 2 ? 10. : 17.2; /* DFL: 12 bis 16 Grad zum Anstosspunkt; hoeher, damit das Bankdach niemanden verdeckt (BZ, 2.1.) */ kz = n == 1 ? 55 : n == 2 ? 52 : 61; } void takt(double dt, double t, V2 ball, const std::vector<Figur>& F, V3& von, V3& nach, double& winkel); };
class Szene {   // 22 Spieler, Schiedsrichter und Ball
public:
  Szene(const Lager& g, int ns, int heim, double t0); std::vector<Weg> weg; Weg ball; std::vector<double> hoehe; std::vector<int> besitz; std::vector<char> hand; std::vector<double> tec; double sprungE = .56; struct Fall { bool an = false; int k = -1; double h = 0, v = 0, t0 = -9, rest = 0; bool hoch = false; int zahl = 0; } fall; double annT(int k, double t) const; void fallen(double dt, double t); double flughoehe(double u) const; void besitzer(int b) { hand.push_back(b >= 100); besitz.push_back(b >= 100 ? b - 100 : b); } void plaene(std::vector<std::pair<int, Plan>> akt);
  void takt(double dt, double t); std::vector<Figur> F; Jubel jubel; std::map<int, Arme> arme; void jubeln(const Jubel& j); std::map<int, double> beifall; V2 kurve; double beifallBis = 1e9; void klatschen(const std::vector<int>& wer, double ab, V2 wohin, double bis = 1e9); void anhaengen(double versatz); V2 ballOrt; double ballHoehe = 0;
private:
  const Lager& G; int ns, nah; std::vector<Laeufer> LA; std::vector<Koerper> KO; std::vector<Folge> FO; V2 fv; double fk = 0; double hw = 0; V3 ho; std::vector<double> hg, wt, ww; int teamB = -1; double teamT = -9; V2 bv0; V2 bLieg; double liegtSeit = -9; std::vector<double> wa_, ko_; void kopf(int k, double dt, double t, V2 b, Figur& f); void beidhand(Figur& f, double g); void armzu(Figur& f, int s, V3 z, V3 pol, double g); void stuetz(Figur& f, double g); void breitbein(Figur& f, double g); void schwung(Figur& f, double q, bool beine = false); struct Griff { double t0 = -1; int glied = -1; bool beide = false; double an = 0; V3 schub, weg; double s = 0; V3 letzt[2]; bool hatL = false; }; std::vector<Griff> gr_; std::vector<V2> ver_, aus_, ausV_; public: struct Dribbel { int k = -1; V2 p, v, ziel, roh, zul; bool erst = false; double tt = -9, tt0 = -9, ab = 0, phv = 1.3, phA = 0; int fuss = -1; int zahl = 0; bool neu = false; } dr; private: void dribbeln(double dt, double t, int k, V2 b); void antippen(int k, double t, double bl, V2 o2, Figur& f); static double rolle(double v) { return .55 + .012 * v * v; } void griff(int k, double t, double dt, V2& o2, double bl, Figur& f); void sichern(int k, double t, double dt, Figur& f); std::vector<std::pair<int, double>> hopp;  std::vector<std::vector<Q4>> halt_, leer_; int FM[2] = { -1, -1 }; std::vector<std::vector<Plan>> kontakt; int wer(double u) const { const int i = (int)u; return i >= 0 && i < (int)besitz.size() ? besitz[i] : -1; }
};
// Kartenhand des Schiedsrichters (Jascha, 1.1.27 22:18): Karte zwischen Daumen und Zeigefinger, die anderen drei Finger sind zur Faust geschlossen.
// J: Gelenke in Ruhe, Q: Drehungen gegen Ruhe (Figurraum). Liefert Mitte zwischen den Fingerkuppen, Richtung nach oben und Flaechennormale der Karte, relativ zum Handgelenk
struct Kartengriff { V3 mitte, hoch, flach; };
Kartengriff kartenhand(const std::vector<V3>& J, std::vector<Q4>& Q, const int (&f)[15], int ha);
}
