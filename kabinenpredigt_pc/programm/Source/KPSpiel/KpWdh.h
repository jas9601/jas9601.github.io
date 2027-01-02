// Bildgedaechtnis fuer Wiederholungen (Jascha, 1.1.27 22:22 und 22:32): merkt sich die letzten Sekunden aller Spieler und des Balls.
// Das Spiel laeuft dahinter live weiter, gezeigt wird nur ein frueherer Augenblick in Zeitlupe aus einer anderen Kamera.
#pragma once
#include "KpLauf.h"
#include <deque>
#include <algorithm>
namespace KP {
struct Wdh {
  struct Kurz { bool da = false; float x = 0, z = 0, bl = 0, vo = 0, hi = 0; V3 pel; int name = -1; std::vector<short> Q; };   // vo/hi: aeusserste Koerperstelle laengs des Platzes ohne Arme, fuers Abseits
  struct Bild { double t; V3 b; std::vector<Kurz> f; };
  std::deque<Bild> L; double letzt = -9; double dauer = 46.;
  void leer() { L.clear(); letzt = -9; }
  void schieben(double d) { for (auto& b : L) b.t += d; letzt += d; }
  void merken(const Lager& G, double t, const std::vector<Figur>& F, V2 ball, double hoehe) {
    if (t < letzt - .001) leer(); if (t - letzt < 1 / 31.) return; letzt = t; static std::vector<char> arm; if ((int)arm.size() != G.B) { arm.assign(G.B, 0); for (int j = 0; j < G.B; j++) { const std::string& n = G.nm[j]; for (const char* w : { "lowerarm", "hand", "thumb", "index", "middle", "ring", "pinky", "upperarm", "clavicle" }) if (n.rfind(w, 0) == 0) arm[j] = 1; } }
    Bild b; b.t = t; b.b = { ball.x, hoehe, ball.z }; b.f.resize(std::min<size_t>(F.size(), 23)); for (size_t k = 0; k < b.f.size(); k++) { const Figur& p = F[k]; Kurz& q = b.f[k]; q.da = p.da && (int)p.Q.size() >= G.B && (int)p.J.size() >= G.B; if (!q.da) continue; q.x = (float)p.ort.x; q.z = (float)p.ort.z; q.bl = (float)p.blick; q.pel = p.J[G.PEL]; q.name = p.name; q.Q.resize((size_t)G.B * 4);
      const double c = std::cos(p.blick), s = std::sin(p.blick); double lo = 1e9, hi = -1e9; for (int j = 0; j < G.B; j++) { const Q4& a = p.Q[j]; q.Q[j * 4] = (short)std::lround(a.x * 32000); q.Q[j * 4 + 1] = (short)std::lround(a.y * 32000); q.Q[j * 4 + 2] = (short)std::lround(a.z * 32000); q.Q[j * 4 + 3] = (short)std::lround(a.w * 32000); if (!arm[j] && !G.nm[j].empty()) { const double x = p.ort.x + p.J[j].x * c + p.J[j].z * s; lo = std::min(lo, x); hi = std::max(hi, x); } } q.vo = (float)hi; q.hi = (float)lo; }
    L.push_back(std::move(b)); while (!L.empty() && L.back().t - L.front().t > dauer) L.pop_front();
  }
  bool hat(double a, double b) const { return L.size() > 3 && L.front().t <= a + .05 && L.back().t >= b - .05; }
  int stelle(double t) const { if (L.size() < 2) return -1; auto it = std::upper_bound(L.begin(), L.end(), t, [](double v, const Bild& b) { return v < b.t; }); return std::max(0, std::min((int)L.size() - 2, (int)(it - L.begin()) - 1)); }
  V3 ball(double t) const { const int i = stelle(t); if (i < 0) return {}; const Bild &a = L[i], &b = L[i + 1]; const double w = std::max(0., std::min(1., (t - a.t) / std::max(1e-6, b.t - a.t))); return { a.b.x + (b.b.x - a.b.x) * w, a.b.y + (b.b.y - a.b.y) * w, a.b.z + (b.b.z - a.b.z) * w }; }
  V3 ruhig(double t, double r = .45) const { V3 s{ 0, 0, 0 }; double g = 0; for (int i = -4; i <= 4; i++) { const double w = 5 - std::abs(i); const V3 b = ball(t + i * r / 4); s.x += b.x * w; s.y += b.y * w; s.z += b.z * w; g += w; } return { s.x / g, s.y / g, s.z / g }; }
  bool bei(const Lager& G, double t, std::vector<Figur>& A, V3& kugel) const {
    const int i = stelle(t); if (i < 0) return false; const Bild &a = L[i], &b = L[i + 1]; const double w = std::max(0., std::min(1., (t - a.t) / std::max(1e-6, b.t - a.t))); kugel = ball(t); A.resize(a.f.size());
    for (size_t k = 0; k < a.f.size(); k++) { const Kurz &p = a.f[k], &q = b.f[k].da ? b.f[k] : a.f[k]; Figur& F = A[k]; F.da = p.da; if (!p.da) continue; F.ort = { p.x + (q.x - p.x) * w, p.z + (q.z - p.z) * w }; F.blick = p.bl + std::remainder((double)q.bl - p.bl, 2 * 3.14159265358979) * w; F.name = p.name; F.v = 0; F.Q.resize(G.B); F.J.assign(G.B, V3{ 0, 0, 0 }); F.J[G.PEL] = { p.pel.x + (q.pel.x - p.pel.x) * w, p.pel.y + (q.pel.y - p.pel.y) * w, p.pel.z + (q.pel.z - p.pel.z) * w };
      for (int j = 0; j < G.B; j++) { const short *u = &p.Q[j * 4], *v = &q.Q[j * 4]; const double d = (double)u[0] * v[0] + (double)u[1] * v[1] + (double)u[2] * v[2] + (double)u[3] * v[3], s = d < 0 ? -1 : 1; double r[4], n = 0; for (int e = 0; e < 4; e++) { r[e] = u[e] * (1 - w) + v[e] * s * w; n += r[e] * r[e]; } n = 1 / std::sqrt(std::max(n, 1e-9)); F.Q[j] = { r[0] * n, r[1] * n, r[2] * n, r[3] * n }; } } return true;
  }
  // Abseits im Augenblick des Passes: Linie = vorletzter Gegner (oder der Ball, wenn er weiter vorn liegt), ri = Angriffsrichtung laengs (+1/-1), an = Mannschaft des Angreifers
  struct Abseits { bool ok = false; double linie = 0, spieler = 0, cm = 0; int wer = -1, letzter = -1; double zA = 0, zV = 0; };
  Abseits abseits(double t, int an) const { Abseits r; const int i = stelle(t); if (i < 0) return r; const Bild& b = L[i]; if (b.f.size() < 22) return r; const int tv = an ? 0 : 11, ta = an ? 11 : 0; if (!b.f[tv].da) return r; const double ri = b.f[tv].x > 0 ? 1 : -1; auto weit = [&](const Kurz& k) { return ri > 0 ? (double)k.vo : -(double)k.hi; };
    std::vector<std::pair<double, int>> V; for (int k = tv; k < tv + 11; k++) if (b.f[k].da) V.push_back({ weit(b.f[k]), k }); if (V.size() < 2) return r; std::sort(V.begin(), V.end(), [](auto& x, auto& y) { return x.first > y.first; }); double li = V[1].first; r.letzter = V[1].second; if (b.b.x * ri > li) li = b.b.x * ri; if (li < 0) li = 0;
    for (int k = ta; k < ta + 11; k++) { if (!b.f[k].da) continue; const double x = weit(b.f[k]), e = std::hypot(b.f[k].x - b.b.x, b.f[k].z - b.b.z); if (e > 1.5 && x > li && (r.wer < 0 || x > r.spieler)) { r.spieler = x; r.wer = k; } } if (r.wer < 0) return r; r.ok = true; r.cm = (r.spieler - li) * 100; r.linie = li * ri; r.spieler *= ri; r.zA = b.f[r.wer].z; r.zV = b.f[r.letzter].z; return r; }
};
}
