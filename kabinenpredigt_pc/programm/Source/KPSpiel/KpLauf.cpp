#include "KpLauf.h"
#include <algorithm>
#include <cstring>
#include <functional>
#include <limits>
namespace KP {
static const double KPI = 3.14159265358979323846;
static double wink(double a) { a = std::fmod(a + KPI, 2 * KPI); if (a < 0) a += 2 * KPI; return a - KPI; }
static double kl(double x, double a, double b) { return x < a ? a : x > b ? b : x; }
static double rest(double a, double b) { a = std::fmod(a, b); return a < 0 ? a + b : a; }
static V3 operator+(V3 a, V3 b) { return { a.x + b.x, a.y + b.y, a.z + b.z }; } static V3 operator-(V3 a, V3 b) { return { a.x - b.x, a.y - b.y, a.z - b.z }; } static V3 operator*(V3 a, double k) { return { a.x * k, a.y * k, a.z * k }; }
static V2 operator+(V2 a, V2 b) { return { a.x + b.x, a.z + b.z }; } static V2 operator-(V2 a, V2 b) { return { a.x - b.x, a.z - b.z }; } static V2 operator*(V2 a, double k) { return { a.x * k, a.z * k }; }
static double pkt(V3 a, V3 b) { return a.x * b.x + a.y * b.y + a.z * b.z; } static double pkt(V2 a, V2 b) { return a.x * b.x + a.z * b.z; } static double lang(V3 a) { return std::sqrt(pkt(a, a)); } static double lang(V2 a) { return std::hypot(a.x, a.z); }
static V3 kreuz(V3 a, V3 b) { return { a.y * b.z - a.z * b.y, a.z * b.x - a.x * b.z, a.x * b.y - a.y * b.x }; }
static Q4 qm(Q4 a, Q4 b) { return { a.w * b.x + a.x * b.w + a.y * b.z - a.z * b.y, a.w * b.y - a.x * b.z + a.y * b.w + a.z * b.x, a.w * b.z + a.x * b.y - a.y * b.x + a.z * b.w, a.w * b.w - a.x * b.x - a.y * b.y - a.z * b.z }; }
static Q4 qi(Q4 a) { return { -a.x, -a.y, -a.z, a.w }; }
static V3 ql(Q4 q) { if (q.w < 0) q = { -q.x, -q.y, -q.z, -q.w }; const double s = std::sqrt(q.x * q.x + q.y * q.y + q.z * q.z), k = s > 1e-7 ? 2 * std::atan2(s, q.w) / std::max(s, 1e-9) : 2.; return { q.x * k, q.y * k, q.z * k }; }
static Q4 qe(V3 v) { const double a = lang(v), k = a > 1e-7 ? std::sin(a / 2) / std::max(a, 1e-9) : .5; return { v.x * k, v.y * k, v.z * k, std::cos(a / 2) }; }
static V3 qd(Q4 q, V3 v) { const V3 u{ q.x, q.y, q.z }, t = kreuz(u, v) * 2; return v + t * q.w + kreuz(u, t); }
static Q4 zu(Q4 a, Q4 b, double w) { const double s = a.x * b.x + a.y * b.y + a.z * b.z + a.w * b.w < 0 ? -w : w, k = 1 - w; Q4 q{ a.x * k + b.x * s, a.y * k + b.y * s, a.z * k + b.z * s, a.w * k + b.w * s }; const double n = 1 / std::sqrt(q.x * q.x + q.y * q.y + q.z * q.z + q.w * q.w); return { q.x * n, q.y * n, q.z * n, q.w * n }; }

bool Lager::laden(const uint8_t* d, size_t n) {
  size_t p = 0; bool gut = true; auto roh = [&](void* z, size_t k) { if (p + k > n) { gut = false; std::memset(z, 0, k); return; } std::memcpy(z, d + p, k); p += k; };
  auto I = [&] { int32_t i; roh(&i, 4); return (int)i; }; auto S = [&] { const int k = I(); std::string s; if (k < 0 || k > 200) { gut = false; return s; } s.resize(k); if (k) roh(&s[0], k); return s; }; auto F = [&](std::vector<float>& v, size_t k) { if (p + k * 4 > n) { gut = false; return; } v.resize(k); roh(v.data(), k * 4); };
  char m[4]; roh(m, 4); if (std::memcmp(m, "KPB1", 4)) return false; B = I(); N = I(); PEL = I(); if (B < 1 || B > 400 || N < 1) return false; for (int i = 0; i < B; i++) pa.push_back(I()); const int u = I(); if (u < 0 || u > B) return false; for (int i = 0; i < u; i++) unter.push_back(I()); for (auto& s : bei) for (int& x : s) x = I(); for (int& x : kf) x = I(); for (int i = 0; i < B; i++) nm.push_back(S());
  F(L, (size_t)N * B * 4); F(P, (size_t)N * 3); F(O, (size_t)N * B * 3); F(JK, (size_t)N * 12); for (auto& s : st) { s.resize(N); roh(s.data(), N); }
  for (int i = I(); i > 0 && gut; i--) { Schleife s; s.n = S(); s.a = I(); s.len = I(); float f[3]; roh(f, 12); s.v = f[0]; s.dauer = f[1]; s.off = f[2]; idx[s.n] = (int)tab.size(); tab.push_back(s); }
  for (int i = I(); i > 0 && gut; i--) { Aktion a; a.n = S(); a.a = I(); a.len = I(); a.k = I(); a.fest = I() != 0; a.kp = I() != 0; float f[3]; roh(f, 12); a.punkt = { f[0], f[1], f[2] }; if (a.n == "annahme") { a.punkt.x += .06f; a.punkt.z += .02f; } if (a.n == "kopf") { a.kp = true; a.punkt = { .09, 2.16, .24 }; } if (a.n == "brust") { a.kp = true; a.punkt = { .08, 1.30, .18 }; } if (a.n == "fangh") { a.kp = true; a.punkt = { -.54, 2.53, .84 }; } if (a.n == "faust1_b" || a.n == "faust1_a") { a.kp = true; a.punkt = { a.n == "faust1_a" ? .25 : -.25, 2.86, 1.52 }; } if (a.n == "fangm") { a.kp = true; a.punkt = { -.05, 1.46, .88 }; } if (a.n == "fangt") { a.kp = true; a.punkt = { -.05, .42, .58 }; } if (a.n == "faust2") { a.kp = true; a.punkt = { -.46, 2.13, .82 }; } idx[a.n] = (int)(tab.size() + akt.size()); akt.push_back(a); }
  const int na = I(); if (na < 0 || na > B) return false; for (int i = 0; i < na; i++) arm.push_back(I()); for (int i = I(); i > 0 && gut; i--) { const std::string k = S(); const int l = I(); F(arme[k], (size_t)l * na * 4); }
  auto W = [&](std::vector<V2>& w) { std::vector<float> f; const int l = I(); if (l < 0 || l > 10000) { gut = false; return; } F(f, (size_t)l * 2); for (size_t i = 0; i + 1 < f.size(); i += 2) w.push_back({ f[i], f[i + 1] }); }; W(wege.knie); for (auto& g : wege.drauf) { float f[4]; roh(f, 16); g.ort = { f[0], f[1] }; g.blick = f[2]; g.ab = f[3]; W(g.weg); } return gut;
}
void Lager::bild(double x, Haltung& h) const {
  const int i = (int)x, j = std::min(i + 1, N - 1); const double w = x - i; h.L.resize(B); h.O.resize(B); const float *a = &L[(size_t)i * B * 4], *b = &L[(size_t)j * B * 4], *oa = &O[(size_t)i * B * 3], *ob = &O[(size_t)j * B * 3];
  for (int k = 0; k < B; k++, a += 4, b += 4, oa += 3, ob += 3) { h.L[k] = zu({ a[0], a[1], a[2], a[3] }, { b[0], b[1], b[2], b[3] }, w); h.O[k] = { oa[0] * (1 - w) + ob[0] * w, oa[1] * (1 - w) + ob[1] * w, oa[2] * (1 - w) + ob[2] * w }; }
  const float *pa_ = &P[(size_t)i * 3], *pb = &P[(size_t)j * 3]; h.P = { pa_[0] * (1 - w) + pb[0] * w, pa_[1] * (1 - w) + pb[1] * w, pa_[2] * (1 - w) + pb[2] * w };
}

// ---------- Bahn ----------
bool Weg::ort(double u, V2& o) const {
  const int n = (int)P.size(); if (n < 2) return false; const int i = std::max(0, std::min(n - 2, (int)u)); const double w = u - i; V2 q[4]; for (int k = 0; k < 4; k++) q[k] = P[std::max(0, std::min(n - 1, i + k - 1))];
  if (std::isnan(q[1].x) || std::isnan(q[2].x)) return false; if (std::isnan(q[0].x)) q[0] = q[1]; if (std::isnan(q[3].x)) q[3] = q[2];
  const double e = lang(q[2] - q[1]); if (e > sprung) { o = q[1]; return true; } if (sprung > 3 && std::max({ e, lang(q[1] - q[0]), lang(q[3] - q[2]) }) > 1.2) { o = q[1] * (1 - w) + q[2] * w; return true; }
  auto sp = [w](double a, double b, double c, double d) { return .5 * (2 * b + (c - a) * w + (2 * a - 5 * b + 4 * c - d) * w * w + (3 * b - a - 3 * c + d) * w * w * w); }; o = { sp(q[0].x, q[1].x, q[2].x, q[3].x), sp(q[0].z, q[1].z, q[2].z, q[3].z) }; return true;
}
void glatt(std::vector<V2>& P, double sig) {
  size_t i = 0; while (i < P.size()) { size_t j = i; if (std::isnan(P[i].x)) { i++; continue; } while (j + 1 < P.size() && !std::isnan(P[j + 1].x) && lang(P[j + 1] - P[j]) < 3) j++;
    const int n = (int)(j - i + 1); if (n > 4) { const int r = (int)(4 * sig + .5); std::vector<double> g; double s = 0; for (int k = -r; k <= r; k++) { g.push_back(std::exp(-.5 * k * k / sig / sig)); s += g.back(); } std::vector<V2> A(P.begin() + i, P.begin() + j + 1);
      for (int k = 0; k < n; k++) { V2 q; for (int m = -r; m <= r; m++) { q = q + A[std::max(0, std::min(n - 1, k + m))] * (g[m + r] / s); } P[i + k] = q; } } i = j + 1; }
}

// ---------- Auswahl der Bewegung ----------
Laeufer::Laeufer(const Lager& g, int nr_, double blick) : G(&g), nr(nr_), b(blick) {
  for (int i = 0; i < (int)g.tab.size(); i++) { const std::string& n = g.tab[i].n; if (n.rfind("geh", 0) == 0 || n[0] == 'v' || n.rfind("sprint", 0) == 0) vor.push_back(i); if (n == "geh" || ((n.rfind("jv", 0) == 0 || n.rfind("js", 0) == 0) && n != "jsteh")) jv.push_back(i); if (n.rfind("steh", 0) == 0) st.push_back(i); }
  std::stable_sort(vor.begin(), vor.end(), [&](int a, int c) { return g.tab[a].v < g.tab[c].v; }); ph = rest(nr * .37, 1); cl = st[nr % st.size()]; zs = rest(nr * 1.7, 5);
}
bool Laeufer::steht(int c) const { return std::find(st.begin(), st.end(), c) != st.end() || c == G->id("jsteh") || c == G->id("twsteh"); }
void Laeufer::takt(double dt, V2 ort, V2 ball, double& blick, double& bild, double& vaus) {
  if (!hatP) { p = ort; hatP = true; } double wx = dt > 1e-6 ? (ort.x - p.x) / dt : vx, wz = dt > 1e-6 ? (ort.z - p.z) / dt : vz; p = ort; if (std::hypot(wx, wz) > 12) wx = wz = 0;
  const double k = 1 - std::exp(-dt / .10); vx += (wx - vx) * k; vz += (wz - vz) * k; const double v = std::hypot(vx, vz); seit += dt; const double lauf = std::atan2(vx, vz); double zb = std::atan2(ball.x - ort.x, ball.z - ort.z); if (lang(ball - ort) < .75) zb = b;
  if (jubel) zb = std::atan2((ort.x > 0 ? 60 : -60) - ort.x, -60 - ort.z); const double w = kl((v - 1.9) / 1.3, 0, 1); double ziel = w >= 1 ? lauf : w > 0 ? zb + wink(lauf - zb) * w : zb; const int tws = G->id("twsteh"), js = G->id("jsteh"); const double db = lang(ball - ort);
  const bool wach = tw && tws >= 0 && db < 38 && !jubel; if (wach && v < 3.2) ziel = zb; else if (v > .5 && w < 1 && std::fabs(wink(lauf - zb)) < 1.0) ziel = lauf;
  const double d = wink(ziel - b), mx = (v > 2 ? 6.5 : tw ? 4.5 : 2.7) * dt; b = wink(b + kl(d * std::min(1., dt * 7), -mx, mx)); const double rel = wink(lauf - b), g = std::fabs(rel * 180 / KPI); const bool ju = jubel && js >= 0; int n;
  if (v < (ju ? .95 : !steht(cl) ? .30 : .55)) n = ju ? js : wach ? tws : st[nr % st.size()];
  else if (wach && v < (cl == tws ? 1.5 : 1.15) && db < 22) n = tws;
  else if (g < 62) { double be = 1e9; n = -1; for (int i : ju ? jv : vor) { const double e = std::fabs(std::log(std::max(v, .3) / G->tab[i].v)) - (i == cl ? .10 : 0); if (e < be) { be = e; n = i; } } }
  else if (g > 122) n = G->id(v < 1.7 ? "rgeh" : "rjog"); else if (wach) n = G->id(rel > 0 ? "tsl" : "tsr"); else n = v > 1.3 ? G->id(rel > 0 ? "sjl" : "sjr") : G->id(rel > 0 ? "sgl" : "sgr");
  auto waehl = [&] { if (koerper && koerper->hat()) ph = rest(koerper->wahl(G->tab[n]), 1); };
  if (n != cl && (seit > .18 || steht(n))) { if (!steht(n) && (steht(cl) || frisch)) waehl(); cl = n; seit = 0; } else if (frisch && n == cl && !steht(n)) waehl(); frisch = false;
  const Schleife& t = G->tab[cl]; if (steht(cl)) { zs += dt; bild_ = t.a + rest(zs * 30, t.len - 1); } else { const double te = t.v > .3 ? t.v : .9; ph = rest(ph + dt / t.dauer * kl(v / te, .4, 1.4), 1); bild_ = t.a + rest(ph + t.off, 1) * (t.len - 1); } blick = b; bild = bild_; vaus = v;
}
int Laeufer::name(const std::string& art, double v, const std::vector<double>& w) const {
  if (art == "bgr") return G->id("tackle"); if (art == "bst") return G->id("annahme"); if (art == "pass" || art == "flanke") return G->id(v > 2.3 ? "jpass" : "pass"); if (art == "schuss") return G->id(v > 4.2 ? "jpass" : "schuss");
  if (art == "parade" && w.size() > 1) { const bool kopf = w.size() > 5 && w[5] != 0; if (kopf && w[4] != 0 && std::fabs(w[0]) < 1.3 && w[1] > .5) return G->id("streck");   // naher Kopfball ueber ihn: er springt auf der Stelle hoch und streckt sich, Vorbild Stuttgart gegen Frankfurt 238,8 s
    if (!kopf && w[1] < 1.35 && w.size() > 4 && w[2] < 6.5 && std::fabs(w[0]) < .85 && !(w[4] != 0 && std::fabs(w[0]) < .42 && w[1] > .4) && G->id("stern") >= 0) return G->id("stern");   // aus kuerzester Distanz stehen bleiben und breit machen, Vorbild Schalke gegen Stuttgart 288 bis 291 s
    if (!kopf && w[1] < 1.2 && w.size() > 2 && w[2] < 6 && std::fabs(w[0]) < 1.9 && G->id("block_a") >= 0) return G->id(w[0] > 0 ? "block_a" : "block_b"); if (std::fabs(w[0]) < .5 && G->id("fangm") >= 0) return G->id(w[1] > .75 ? "fangm" : "fangt"); return G->id(std::string(w[1] > 1.35 ? "hoch" : w[1] > .6 ? "halb" : "flach") + (w[0] > 0 ? "_a" : "_b")); } if (art == "faust1") return G->id(nr % 2 ? "faust1_a" : "faust1_b"); return G->id(art);
}
void Laeufer::zeit(double dt, double t, V2 ort, V2 ball, double& blick, double& bild, double& v, V2& o2, int& na) {
  static const char* HALT[] = { "knie", "drauf1", "drauf2", "sturz1", "sturz2", "sturz3", "schimpf", "karte_g", "karte_r", "umarm", "klatsch", "tafel", "jubelT", "anweis", "klageT", "frust4", "frust5", "frust6", "ohr", "durchsage", "kreis", "kette", "kettel", "ketter" };
  for (;;) {
    if (jetzt.n >= 0) {
      const Aktion& A = G->A(jetzt.n); double f = (t - jetzt.t0) * 30; const double r = rate; f = f * r < A.k ? f * r : A.k + (f - A.k / r);
      const bool weiter = (A.n == "annahme" || A.n == "brust") && f > A.k + .5 && naechst < plan.size() && plan[naechst].t - t < .4 || A.n.rfind("frust", 0) == 0 && f > 70 && std::hypot(vx, vz) > .5 || naechst < plan.size() && plan[naechst].art.rfind("sturz", 0) == 0 && plan[naechst].t - t < .35;
      if (f < A.len - 1.01 && !weiter) {
        na = jetzt.n; bild = A.a + std::max(0., f);
        if (A.fest) { p = ort; const double zl = jetzt.hatZ ? jetzt.ri : jetzt.o.x < 0 ? KPI / 2 : -KPI / 2; blick = wink(jetzt.b0 + wink(zl - jetzt.b0) * kl(f / (jetzt.hatZ ? 10 : 6), 0, 1)); v = 0; o2 = jetzt.o;
          if (jetzt.hatZ) { const double c = std::cos(zl), s = std::sin(zl); V2 d = V2{ jetzt.z.x - (A.punkt.x * c + A.punkt.z * s), jetzt.z.z - (-A.punkt.x * s + A.punkt.z * c) } - jetzt.o; double e = kl(f / A.k, 0, 1); e = e * e * (3 - 2 * e); o2 = jetzt.o + d * (std::min(1., 2.2 / std::max(lang(d), 1e-6)) * e); } return; }
        const bool ta = A.n == "tackle"; if (jetzt.hatRi && f <= A.k + (ta ? 8 : 2)) { const double d = (ta ? 4.2 : 9) * dt; b = wink(b + kl(wink(jetzt.ri - b), -d, d)); } double x, y; o2 = ort; bool h = false; for (auto q : HALT) h = h || A.n == q;
        if (h) { const double q = b; takt(dt, ort, ball, x, y, v); b = wink(q + kl(wink(jetzt.ri - q), -9 * dt, 9 * dt)); blick = b; bild = A.a + std::max(0., f); return; }
        takt(dt, ort, ball, x, y, v); if (jetzt.hatRi && f <= A.k + 6 && !ta) b = wink(x + kl(wink(jetzt.ri - x), -5 * dt, 5 * dt)); blick = b; return;
      }
      if (A.n == "sturz2" || A.n == "sturz3") b = wink(b - 1.61);
      jetzt.n = -1; frisch = true;
    }
    bool neu = false;
    while (naechst < plan.size()) {
      Plan& q = plan[naechst]; const double vv = std::hypot(vx, vz); std::vector<double> w = q.w; if (q.art == "parade" && ort.x < 0 && !w.empty()) w[0] = -w[0]; const int n = name(q.art, vv, w); if (n < 0 || G->istSchleife(n)) { naechst++; continue; }
      const Aktion& A = G->A(n); double t1 = q.t - A.k / 30., r1 = 1; if (q.art == "parade" && w.size() > 4 && A.n == "streck") { t1 = w[3] - .10; r1 = 1.35; } else if (q.art == "parade" && w.size() > 4 && (A.n.rfind("block", 0) == 0 || A.n == "stern")) t1 = std::max(t1, w[3] - .12); else if (q.art == "parade" && w.size() > 4) { const bool drin = w[4] != 0; t1 = std::max(t1, w[3] + (drin ? .13 : .03)); r1 = std::max(1., std::min(drin ? 1.2 : 1.45, A.k / 30. / std::max(.05, q.t - t1))); } else if (q.art == "bgr") t1 -= .05;
      if (t < t1) break; naechst++; if (t > t1 + A.k / 30. + .05) continue; double ri = q.ri; rate = r1; if (q.art == "bgr" && q.hatRi && vv > 2) { const double u = std::atan2(vx, vz); ri = wink(u + kl(wink(ri - u), -1.2, 1.2)); }
      jetzt.n = n; jetzt.t0 = t1; jetzt.ri = ri; jetzt.hatRi = q.hatRi; jetzt.o = ort; jetzt.b0 = b; jetzt.hatZ = A.fest && A.kp && q.art != "parade" && w.size() > 1; if (jetzt.hatZ) jetzt.z = { q.w[0], q.w[1] }; neu = true; break;
    }
    if (neu) continue; takt(dt, ort, ball, blick, bild, v); o2 = ort; na = cl; return;
  }
}

// ---------- Ort mit menschlicher Beschleunigung ----------
V2 Folge::takt(double dt, V2 z, V2 vz, V2 aus) {
  const double AN = 5.2, BR = 7.5, W = 5.5; if (!da || lang(z - p) > 6) { p = z; v = vz; da = true; return p; } V2 a = (z - p) * (W * W) + (vz - v) * (2 * W) + aus; const double g = pkt(a, v) < 0 ? BR : AN; a = a * std::min(1., g / std::max(lang(a), 1e-9)); v = v + a * dt;
  const double m = lang(v), mx = std::max(m < 2.4 ? 2.4 : 0., lang(vz) * 1.12 + .5 * std::min(2., lang(z - p)) + .4); v = v * std::min(1., std::max(mx, m - BR * dt) / std::max(m, 1e-9)); p = p + v * dt; return p;
}

// ---------- Koerper ----------
Koerper::Koerper(const Lager& g) : G(&g) { xq.form(g.B * 3); xo.form(g.B * 3); xp.form(3); for (auto& f : fest) f.d.form(3); }
void Koerper::vorwaerts(const Haltung& h, std::vector<Q4>& Q, std::vector<V3>& J) const { Q = h.L; J.assign(G->B, h.P); for (int i : G->unter) { const int p = G->pa[i]; Q[i] = qm(Q[p], h.L[i]); J[i] = J[p] + qd(Q[p], h.O[i]); } }
double Koerper::wahl(const Schleife& t) const {
  std::vector<Q4> Q; std::vector<V3> J; vorwaerts(a1.h, Q, J); V3 z[4]; for (int k = 0; k < 4; k++) { z[k] = J[G->kf[k]]; z[k].x -= a1.h.P.x; z[k].z -= a1.h.P.z; } double be = 1e9; int bi = 0; static const double g[4] = { 1, 1, .4, .4 };
  for (int i = 0; i < t.len - 1; i++) { double e = 0; for (int k = 0; k < 4; k++) e += lang(G->jk(t.a + i, k) - z[k]) * g[k]; if (e < be) { be = e; bi = i; } } return bi / (t.len - 1.) - t.off;
}
static V3 welt(V3 p, V2 o, double bl) { const double c = std::cos(bl), s = std::sin(bl); return { p.x * c + p.z * s + o.x, p.y, -p.x * s + p.z * c + o.z }; }
V2 Koerper::huefte() const { const V3 p = welt(a1.h.P, a1.ort, a1.bl); return { p.x, p.z }; }
void Koerper::takt(double dt, V2 ort, double bl, double bi, int na, bool geh, const double* mit, double mw, const std::vector<Q4>* arm, double armW, Figur& f) {
  const int B = G->B; Haltung h; G->bild(bi, h); if (mit) { Haltung c; G->bild(*mit, c); for (int i = 0; i < B; i++) { h.L[i] = zu(h.L[i], c.L[i], mw); h.O[i] = h.O[i] * (1 - mw) + c.O[i] * mw; } h.P = h.P * (1 - mw) + c.P * mw; }
  if (arm || avT >= 0) { const int m = (int)G->arm.size(); if (avT < 0) { av0.resize(m); for (int i = 0; i < m; i++) av0[i] = h.L[G->arm[i]]; av1 = av0; avT = 0; } const double w = 1 - std::exp(-dt / .075); avT = arm ? 0 : avT + dt; const double u = std::max(0., 1 - avT / .4); for (int i = 0; i < m; i++) { Q4& b = h.L[G->arm[i]]; av0[i] = zu(av0[i], arm && armW > .35 ? (*arm)[i] : b, w); av1[i] = zu(av1[i], av0[i], w); b = u < 1 ? zu(b, av1[i], u * u * (3 - 2 * u)) : av1[i]; } if (avT >= .4) avT = -1; }
  if (n >= 0) for (int k = 0; k < 2; k++) { if (!(k ? a2da : a1da)) continue; Aus& a = k ? a2 : a1; const double y = a.bl - bl; const Q4 q{ 0, std::sin(y / 2), 0, std::cos(y / 2) }; a.h.L[G->PEL] = qm(q, a.h.L[G->PEL]); const V2 d = a.ort - ort; const double c = std::cos(bl), s = std::sin(bl); a.h.P = qd(q, a.h.P) + V3{ d.x * c - d.z * s, 0, d.x * s + d.z * c }; a.ort = ort; a.bl = bl; }
  if (n >= 0 && (na != n || (!geh && std::fabs(bi - bi_ - dt * 30) > 4))) {
    Haltung h2; G->bild(std::min(bi + 1, G->N - 1.01), h2);
    for (int i = 0; i < B; i++) { V3 q = ql(qm(a1.h.L[i], qi(h.L[i]))), vz{}, vn = ql(qm(h2.L[i], qi(h.L[i]))) * (1 / dt); if (a2da) vz = ql(qm(a1.h.L[i], qi(a2.h.L[i]))) * (1 / dt); const double m = lang(q); q = q * std::min(1., 2.6 / std::max(m, 1e-6)); const double Q[3] = { q.x, q.y, q.z }, Z[3] = { vz.x, vz.y, vz.z }, N[3] = { vn.x, vn.y, vn.z }, A[3] = { a1.h.O[i].x, a1.h.O[i].y, a1.h.O[i].z }, O[3] = { h.O[i].x, h.O[i].y, h.O[i].z }; for (int c = 0; c < 3; c++) { xq.x[i * 3 + c] = Q[c] + kl(N[c], -14, 14) * dt; xq.v[i * 3 + c] = kl(Z[c] - N[c], -9, 9) * .85; xo.x[i * 3 + c] = A[c] - O[c]; xo.v[i * 3 + c] = 0; } }
    const V3 p = a1.h.P - h.P, w = h2.P - h.P; V3 vp{}; if (a2da) vp = a1.h.P - a2.h.P; vp = (vp - w) * (1 / dt); const V3 x = p + w; xp.x = { x.x, x.y, x.z }; xp.v = { kl(vp.x, -4, 4) * .85, kl(vp.y, -4, 4) * .85, kl(vp.z, -4, 4) * .85 };
  }
  const double halb = geh ? .14 : !G->istSchleife(na) && G->A(na).n == "tackle" ? .24 : .18; xq.takt(dt, halb); xp.takt(dt, halb); xo.takt(dt, halb); n = na; bi_ = bi;
  for (int i = 0; i < B; i++) { h.L[i] = qm(qe({ xq.x[i * 3], xq.x[i * 3 + 1], xq.x[i * 3 + 2] }), h.L[i]); h.O[i] = h.O[i] + V3{ xo.x[i * 3], xo.x[i * 3 + 1], xo.x[i * 3 + 2] }; } h.P = h.P + V3{ xp.x[0], xp.x[1], xp.x[2] };
  std::swap(a1, a2); a2da = a1da; a1.h = h; a1.ort = ort; a1.bl = bl; a1da = true; vorwaerts(h, f.Q, f.J); fuesse(dt, ort, bl, bi, f.Q, f.J);
}
void Koerper::greifen(Figur& f, int sd, V3 d) const { const int fu = G->bei[sd][2], b = G->bei[sd][3]; d.y = std::max(d.y, .06 - std::min(f.J[fu].y, f.J[b].y + .05)); if (lang(d) > 1e-4) bein(f.Q, f.J, sd, f.J[fu] + d); }
void Koerper::fuesse(double dt, V2 ort, double bl, double bi, std::vector<Q4>& Q, std::vector<V3>& J) {
  for (int sd = 0; sd < 2; sd++) { const int b = G->bei[sd][3], fu = G->bei[sd][2]; const V3 X = welt(J[b], ort, bl); const bool st = G->st[sd][(int)bi] != 0; auto& z = fest[sd]; auto D = [&] { return V3{ z.d.x[0], z.d.x[1], z.d.x[2] }; };
    if (st && !z.o) { z.op = X + D(); z.op.y = 0; z.o = true; } if (z.o && (!st || std::hypot(X.x - z.op.x, X.z - z.op.z) > .22)) z.o = false; const V3 alt = D();
    if (z.o) { V3 n_ = z.op - X; n_.y = 0; const V3 u = n_ - alt; z.d.v = { kl(u.x / dt, -2, 2) * .5, kl(u.y / dt, -2, 2) * .5, kl(u.z / dt, -2, 2) * .5 }; const V3 m = lang(u) < .05 ? n_ : alt + u * .35; z.d.x = { m.x, m.y, m.z }; } else z.d.takt(dt, .07);
    V3 o = D(); const double u = std::min(J[b].y - .012, J[fu].y - .055); o.y = std::max(0., -u); if (lang(o) > 1e-4) { const double c = std::cos(bl), s = std::sin(bl); bein(Q, J, sd, J[fu] + V3{ o.x * c - o.z * s, o.y, o.x * s + o.z * c }); } }
}
static Q4 dreh(V3 a, V3 b) { a = a * (1 / lang(a)); b = b * (1 / lang(b)); const V3 k = kreuz(a, b); Q4 q{ k.x, k.y, k.z, 1 + pkt(a, b) }; const double n = 1 / std::sqrt(q.x * q.x + q.y * q.y + q.z * q.z + q.w * q.w); return { q.x * n, q.y * n, q.z * n, q.w * n }; }
void Koerper::bein(std::vector<Q4>& Q, std::vector<V3>& J, int sd, V3 ziel) const {
  const int* I = G->bei[sd]; const V3 H = J[I[0]], K = J[I[1]], F = J[I[2]]; const double l1 = lang(K - H), l2 = lang(F - K); V3 d = ziel - H; const double D = std::min(lang(d), (l1 + l2) * .999); d = d * (1 / lang(d)); V3 pol = K - H; pol = pol - d * pkt(pol, d); if (lang(pol) < .02) { const V3 v = qd(Q[G->PEL], { 0, 0, 1 }); pol = v - d * pkt(v, d); }
  pol = pol * (1 / lang(pol)); const double c = kl((l1 * l1 + D * D - l2 * l2) / (2 * l1 * D), -1, 1); const V3 K2 = H + (d * c + pol * std::sqrt(1 - c * c)) * l1, F2 = H + d * D; Q[I[0]] = qm(dreh(K - H, K2 - H), Q[I[0]]); Q[I[1]] = qm(dreh(F - K, F2 - K2), Q[I[1]]); const V3 b = J[I[3]] - F; J[I[1]] = K2; J[I[2]] = F2; J[I[3]] = F2 + b;
}

// ---------- ganze Szene ----------
static bool wurf(const std::string& a) { return a == "einwurf" || a == "abwurf" || a == "rollen" || a == "abschlag"; }
Szene::Szene(const Lager& g, int n, int heim, double) : G(g), ns(n), nah(heim) { weg.resize(n + 1); F.resize(n + 1); KO.reserve(n + 1); LA.reserve(n + 1); FO.resize(n + 1); kontakt.resize(n + 1); ball.sprung = 9; for (int i = 0; i <= n; i++) { KO.emplace_back(g); LA.emplace_back(g, i, i < heim ? 1.57 : -1.57); LA.back().tw = i == 0 || i == heim; LA.back().jv = LA.back().vor; } for (int i = 0; i <= n; i++) LA[i].koerper = &KO[i]; }
void Szene::plaene(std::vector<std::pair<int, Plan>> akt) {   // zu dichte Aktionen fallen weg
  std::stable_sort(akt.begin(), akt.end(), [](auto& a, auto& b) { return a.second.t < b.second.t; }); auto in = [](const std::string& a, std::initializer_list<const char*> L) { for (auto x : L) if (a == x) return true; return false; };
  for (auto& [k, q] : akt) { auto& g = LA[k].plan; if (in(q.art, { "pass", "flanke", "schuss", "annahme", "brust" }) || (q.art == "kopf" && q.w.size() > 1)) kontakt[k].push_back(q); if (!g.empty() && q.t - g.back().t < (in(q.art, { "parade", "bgr", "bst", "sturz1", "sturz2", "sturz3" }) ? 0. : .75)) { if (in(q.art, { "schuss", "pass", "kopf", "flanke" }) && in(g.back().art, { "annahme", "brust" })) { if (q.t - g.back().t < .4 || q.art == "kopf") g.pop_back(); } else continue; } Plan z = q; z.hatRi = in(q.art, { "pass", "schuss", "flanke", "bgr", "bst", "knie", "drauf1", "drauf2", "sturz1", "sturz2", "sturz3", "einwurf", "abwurf", "rollen", "abschlag", "karte_g", "karte_r", "schimpf", "frust4", "frust5", "frust6", "ohr", "durchsage", "kreis", "kette", "kettel", "ketter", "umarm", "klatsch", "tafel", "jubelT", "anweis", "klageT", "kopf" }); g.push_back(z); }
}
// naechste Strecke desselben Spiels: Haltung und Ort der Spieler bleiben, nur Wege, Ball und Plaene werden neu gefuellt
void Szene::anhaengen(double v) {
  ball.P.clear(); hoehe.clear(); besitz.clear(); hand.clear(); for (auto& w : weg) w.P.clear(); for (auto& k : kontakt) k.clear(); for (auto& f : FO) f.wz.clear(); for (auto& l : LA) { l.plan.clear(); l.naechst = 0; l.jetzt.t0 += v; l.jubel = 0; } jubel = Jubel(); arme.clear();
}
void Szene::takt(double dt, double t) {
  const double u = std::min(t / .2, besitz.size() - 1.01), u2 = std::min(u + .1, besitz.size() - 1.01); V2 b; ball.ort(u, b); const int iu = (int)u; ballHoehe = std::max(0., hoehe[iu] * (1 - u + iu) + hoehe[iu + 1] * (u - iu)); const int n = ns + 1; std::vector<V2> Z(n), Y(n), O(n); std::vector<char> da(n), dy(n); for (int i = 0; i < n; i++) { da[i] = weg[i].ort(u, Z[i]); dy[i] = weg[i].ort(u2, Y[i]); }
  struct H_ { bool da = false; V2 p, v; double r = 0; }; std::vector<H_> HI(n); auto fest = [&](int i) { return LA[i].jetzt.n >= 0 && G.A(LA[i].jetzt.n).fest; };
  for (int i = 0; i < n; i++) { if (!da[i] || !FO[i].da) continue; HI[i].da = true; if (fest(i) && KO[i].hat()) { HI[i].p = KO[i].huefte(); HI[i].r = 1.15; } else { HI[i].p = FO[i].p; HI[i].v = FO[i].v; HI[i].r = .85; } }
  auto weiche = [&](int i) { V2 a; if (!HI[i].da) return a; for (int j = 0; j < n; j++) { if (j == i || !HI[j].da) continue; const V2 d = HI[i].p - HI[j].p; if (pkt(d, d) > 16) continue; const V2 w = HI[i].v - HI[j].v; const double t_ = kl(-pkt(d, w) / std::max(pkt(w, w), 1e-6), 0, .8); const V2 q = d + w * t_; const double m = lang(q), r = HI[j].r; if (m < r) { const V2 s = m > .05 ? q * (1 / m) : V2{ d.z, -d.x } * ((i > j ? 1. : -1.) / std::max(lang(d), 1e-6)); a = a + s * ((r - m) / r * 7. * (1 - t_ * .6)); } } return a; };
  for (int i = 0; i < n; i++) { Folge& f = FO[i]; if (!da[i]) { f.da = false; continue; } V2 v; if (dy[i] && lang(Y[i] - Z[i]) < .4) v = (Y[i] - Z[i]) * 50.; const int jn = LA[i].jetzt.n; const bool halt = jn >= 0 && (G.A(jn).n == "knie" || G.A(jn).n == "umarm" || G.A(jn).n == "klatsch" || G.A(jn).n == "kreis" || G.A(jn).n.rfind("kette", 0) == 0 || G.A(jn).n.rfind("drauf", 0) == 0); if (halt) { if (!f.halt && f.da) f.e = f.p - Z[i]; f.halt = true; f.e = f.e * std::exp(-dt / .14); f.p = Z[i] + f.e; f.v = v; f.da = true; O[i] = f.p; continue; } f.halt = false;
    if (fest(i)) O[i] = f.da ? f.p : Z[i]; else O[i] = f.takt(dt, Z[i], v, weiche(i)); }
  auto paarig = [&](int i) { const int a = LA[i].jetzt.n; return a >= 0 && (G.A(a).n == "umarm" || G.A(a).n == "klatsch" || G.A(a).n[0] == 'k' && (G.A(a).n == "kreis" || G.A(a).n.rfind("kette", 0) == 0)); }; std::vector<V2> OA = O; for (int r = 0; r < 3; r++) for (int i = 0; i < n; i++) for (int j = 0; j < i; j++) { if (!da[i] || !da[j] || (paarig(i) && paarig(j))) continue; V2 d = OA[i] - OA[j]; double e = lang(d); if (e >= .62) continue; if (e < 1e-3) { d = { .01, .01 }; e = .014; } const double h = (.62 - e) * .5 / e; OA[i] = OA[i] + d * h; OA[j] = OA[j] - d * h; }
  bool frei = false; for (auto& K : kontakt) for (auto& q : K) if (q.t - t > 0 && q.t - t < .16 && q.art != "annahme" && q.art != "brust") frei = true;
  for (int k = 0; k < n; k++) {
    Figur& fi = F[k]; fi.da = da[k] != 0; Folge& f = FO[k]; if (!da[k]) { KO[k].vergiss(); f.pu = {}; continue; } Laeufer& l = LA[k]; f.pu = f.pu + (OA[k] - O[k] - f.pu) * (1 - std::exp(-dt / .12)); V2 o = O[k] + f.pu, zs; double ws = 0;
    for (int e = 0; e < (int)kontakt[k].size(); e++) { const Plan& pl = kontakt[k][e]; const double q = pl.t - t; if (!(q > -.4 && q < .5) || fest(k)) continue; int nn = l.jetzt.n >= 0 && G.A(l.jetzt.n).kp ? l.jetzt.n : l.name(pl.art, std::hypot(l.vx, l.vz), {}); V2 bk; if (nn < 0 || G.istSchleife(nn) || !G.A(nn).kp || !ball.ort(std::min(pl.t / .2, besitz.size() - 1.01), bk)) continue; const V3 p = G.A(nn).punkt;
      if (q > 0) { const double y = pl.art != "annahme" && pl.art != "brust" ? pl.ri : l.b, c = std::cos(y), s = std::sin(y); f.wz[e] = V2{ bk.x - (p.x * c + p.z * s), bk.z - (-p.x * s + p.z * c) } - o - f.v * q; } auto it = f.wz.find(e); if (it == f.wz.end()) continue; double w = q > 0 ? 1 - q / .5 : 1 + q / .4; w = w * w * (3 - 2 * w); const V2 z = it->second; const double m = lang(z); w *= kl(2.4 - m, 0, 1); zs = zs + z * (std::min(1., 1.1 / std::max(m, 1e-6)) * w); ws += w; }
    if (ws > 0) o = o + zs * (1 / std::max(1., ws)); const bool warFest = fest(k); const int war = l.jetzt.n; double bl, bi, v; V2 o2, bz = b; int na;
    if (jubel.bild >= 0) { const double T = jubel.bild * .2; auto w = jubel.wann.find(k); l.jubel = w != jubel.wann.end() && w->second.first < t - T && t - T < w->second.second ? 1. : 0.;
      if (t > T + 1. && k < ns && !l.jubel) {   // nach dem Tor schaut keiner mehr zum Ball: erst zum Mitspieler, im Gehen dorthin, wo er hinlaeuft
        if (std::hypot(l.vx, l.vz) > .55) bz = { o.x + l.vx * 12, o.z + l.vz * 12 }; else { int q = -1; double be = 1e9; if (w != jubel.wann.end()) for (auto& [m, x] : jubel.wann) { (void)x; if (m == k || !da[m]) continue; const double e = lang(OA[m] - o); if (e < 3.2 && (m == jubel.schuetze || (q != jubel.schuetze && e < be))) { be = e; q = m; } } bz = q >= 0 ? OA[q] : V2{ 0, o.z * .5 }; } } }
    for (const Plan& p : l.plan) if (p.t > t && p.t - t < 1.5 && (p.art == "umarm" || p.art == "klatsch")) { const double w = p.t - t; if (std::hypot(l.vx, l.vz) < 1.6 || w < .5) bz = V2{ o.x + std::sin(p.ri) * 6, o.z + std::cos(p.ri) * 6 }; break; }   // vor Umarmung und Abklatschen schaut man sich an
    const auto bf = beifall.find(k); const bool klat = bf != beifall.end() && t > bf->second && t < beifallBis; if (klat && kurve.x > -900) bz = std::hypot(l.vx, l.vz) > .8 ? V2{ o.x + l.vx * 12, o.z + l.vz * 12 } : V2{ kurve.x, o.z * .6 + kurve.z * .4 };
    l.zeit(dt, t, o, bz, bl, bi, v, o2, na);
    if (warFest && l.jetzt.n != war && KO[k].hat()) { o2 = KO[k].huefte(); f.p = o2; f.v = {}; l.p = o2; l.vx = l.vz = 0; }
    double mb = 0, mw = 0; bool mit = false; const bool schl = G.istSchleife(na); int nk = na; const std::vector<int>& S = l.jubel ? l.jv : l.vor;
    if (schl && std::find(S.begin(), S.end(), na) != S.end()) { std::vector<int> T = S; std::stable_sort(T.begin(), T.end(), [&](int a, int c) { return G.tab[a].v < G.tab[c].v; }); Koerper& K = KO[k]; if (!K.hatTv) { K.tv = v; K.hatTv = true; } K.tv += (v - K.tv) * (1 - std::exp(-dt / .15)); int c = 0; for (int x : T) c += G.tab[x].v <= K.tv; const int i2 = std::max(0, std::min((int)T.size() - 2, c - 1)); const Schleife &x0 = G.tab[T[i2]], &x1 = G.tab[T[i2 + 1]]; mw = kl((K.tv - x0.v) / (x1.v - x0.v), 0, 1); auto g = [&](const Schleife& x) { return x.a + rest(l.ph + x.off, 1) * (x.len - 1); }; bi = g(x0); mb = g(x1); mit = true; nk = 100000; } else { KO[k].tv = v; KO[k].hatTv = true; }
    const std::vector<Q4>* arm = nullptr; double aw = 0; auto ar = arme.find(k); if (ar != arme.end() && ar->second.takt(G, dt, t - jubel.bild * .2, (l.jubel || klat) && schl && na != G.id("jsteh"), aw)) arm = &ar->second.aus;
    { if (hg.size() < (size_t)n) hg.assign(n, 0); const int iq = (int)(t / .2 + .5); const bool h = iq < (int)hand.size() && hand[iq] && besitz[iq] == k && !fest(k) && !(LA[k].jetzt.n >= 0 && wurf(G.A(LA[k].jetzt.n).n)); hg[k] += ((h ? 1. : 0.) - hg[k]) * (1 - std::exp(-dt / .12)); const int hn = G.id("halten"); if (hg[k] > .01 && hn >= 0 && !G.arm.empty()) { const Aktion& H = G.A(hn); const size_t na = G.arm.size(), i = H.a + (size_t)(t * 30) % std::max(1, H.len); if (halt_.size() < (size_t)n) halt_.resize(n); auto& z = halt_[k]; z.resize(na); for (size_t j = 0; j < na; j++) { const float* q = &G.L[(i * G.B + G.arm[j]) * 4]; z[j] = { q[0], q[1], q[2], q[3] }; } arm = &z; aw = hg[k]; } }
    KO[k].takt(dt, o2, bl, bi, nk == 100000 ? (int)(G.tab.size() + G.akt.size()) + 7 : nk, schl, mit ? &mb : nullptr, mw, arm, aw, fi); fi.ort = o2; fi.blick = bl; fi.v = v; fi.name = na;
    // Ballannahme: das letzte Stueck greift der Fuss selbst zum Ball
    for (int e = 0; e < (int)kontakt[k].size(); e++) { const Plan& pl = kontakt[k][e]; const double q = pl.t - t; if (pl.art != "annahme" || !(q > -.2 && q < .2) || fest(k)) continue; V2 bk; const double ub = std::min(pl.t / .2, besitz.size() - 1.01); if (!ball.ort(ub, bk) || (int)ub >= (int)hoehe.size()) continue; const double c = std::cos(bl), s = std::sin(bl), dx = bk.x - o2.x, dz = bk.z - o2.z; const V3 K{ dx * c - dz * s, .11 + std::min(hoehe[(int)ub], .6), dx * s + dz * c };
      double be = 9; int sd = f.fuss; V3 r; for (int i = 0; i < 2; i++) { if (f.fussT == pl.t && i != f.fuss) continue; const V3 a = fi.J[G.bei[i][2]], b = fi.J[G.bei[i][3]], u = b - a; const double h = kl(pkt(K - a, u) / std::max(pkt(u, u), 1e-9), 0, 1.4); const V3 w = K - (a + u * h); if (lang(w) < be) { be = lang(w); sd = i; r = w; } }
      f.fuss = sd; f.fussT = pl.t; const double w1 = 1 - (q / .2) * (q / .2), res = be - .15; if (res > 0 && res < .42) KO[k].greifen(fi, sd, r * (std::min(res, .30) * w1 * w1 / be)); }
  }
  // Ball am Fuss: antippen, vorausrollen, einholen
  int k = wer(t / .2 + .5); if (frei) k = -1; if (k < 0 && wer(t / .2 + 1.7) >= 0 && fk < .05) k = -1; V2 z; bool hz = false;
  if (k >= 0 && k < n && F[k].da) { const Laeufer& l = LA[k]; const double v = std::hypot(l.vx, l.vz), f = rest(l.ph - .46, 1), a = v > .6 ? std::min(.08 + .07 * v, .6) : 0., vo = .30 + std::min(v, 5.) * .035 + a * 4 * f * (1 - f), s = std::sin(l.b), c = std::cos(l.b), q = -.10; z = { F[k].ort.x + s * vo + c * q, F[k].ort.z + c * vo - s * q }; hz = true; }
  { const int iq = (int)(t / .2 + .5), kh = iq >= 0 && iq < (int)hand.size() && hand[iq] ? besitz[iq] : -1; const bool h = kh >= 0 && kh < n && F[kh].da; hw += ((h ? 1. : 0.) - hw) * (1 - std::exp(-dt / (h ? .05 : .07))); if (hw < .004) hw = 0;
    if (h) { if (FM[0] < 0) for (int j = 0; j < G.B; j++) { if (G.nm[j] == "middle_01_l") FM[0] = j; if (G.nm[j] == "middle_01_r") FM[1] = j; } if (FM[0] >= 0 && FM[1] >= 0) { double re = .5; { const int jn = LA[kh].jetzt.n; if (jn >= 0) { const Aktion& W = G.A(jn); const double fw = (t - LA[kh].jetzt.t0) * 30; if (W.n == "abwurf" || W.n == "rollen") re = .5 + .5 * kl((fw - W.k + 24) / 6., 0, 1); } } const V3 m = F[kh].J[FM[0]] * (1 - re) + F[kh].J[FM[1]] * re; const double c = std::cos(F[kh].blick), s = std::sin(F[kh].blick); ho = { F[kh].ort.x + m.x * c + m.z * s, m.y - .11, F[kh].ort.z - m.x * s + m.z * c }; } } if (h) hz = false; }
  const double r = 1 - std::exp(-dt / .09); if (hz) fv = fv + (z - b - fv) * r; else fv = fv * (1 - r); ballOrt = b + fv; if (hw > 0) { ballOrt = ballOrt + (V2{ ho.x, ho.z } - ballOrt) * hw; ballHoehe += (ho.y - ballHoehe) * hw; }
}
// ---------- Nach dem Tor ----------
static V2 dr(V2 p, double y) { const double c = std::cos(y), s = std::sin(y); return { p.x * c + p.z * s, -p.x * s + p.z * c }; }
static V2 an(const std::vector<V2>& W, double t) { const double u = kl(t * 5, 0, W.size() - 1.001); const int i = (int)u; const double w = u - i; return W[i] * (1 - w) + W[i + 1] * w; }
Jubel nachTor(std::vector<std::vector<V2>>& P, int i0, int sch, int ns, int nah0, const Wege& W, double dauer, bool eile, bool ruhig) {
  Jubel J; J.schuetze = sch; J.bild = i0; const int n = (int)P[sch].size(); const V2 s0 = P[sch][i0]; const int sx = s0.x > 0 ? 1 : -1; const V2 ziel{ sx * 45.5, -25. }; std::vector<int> team, geg; for (int k = 0; k < ns; k++) ((k < nah0) == (sch < nah0) ? team : geg).push_back(k); auto tw = [&](int k) { return k == 0 || k == nah0; };
  auto sortiert = [&](std::vector<int> L, V2 z, int i) { std::vector<int> A; for (int k : L) if (k != sch && !tw(k) && !std::isnan(P[k][i].x)) A.push_back(k); std::stable_sort(A.begin(), A.end(), [&](int a, int b) { return lang(P[a][i] - z) < lang(P[b][i] - z); }); return A; };
  auto bahn = [&](int k, const std::vector<V2>& pk, const std::function<V2(double)>& fn, double vmax, double a, double ab) {
    V2 x = P[k][i0], q = P[k][i0 - 1], v; if (!std::isnan(q.x)) v = (x - q) * 5; size_t j = 0;
    for (int i = i0 + 1; i < n; i++) { const double t = (i - i0) / 5.; V2 p = fn ? fn(t) : pk[std::min(j, pk.size() - 1)]; double d = lang(x - p); if (!fn && d < 2.2 && j < pk.size() - 1) { j++; p = pk[j]; d = lang(x - p); } const double w = t < ab ? 0. : std::min(vmax, std::max(0., d) * 1.5), e = std::max(lang(x - p), 1e-6); const V2 D = (p - x) * (1 / e * w) - v; const double m = lang(D), g = m > 1e-6 ? std::min(1., a * .2 / m) : 0.; v = v + D * g; x = x + v * .2; P[k][i] = x; } };
  std::vector<int> N0;
  if (eile) {   // Vorbild Mainz gegen Union, 1:1: kurz die Arme hoch, dann sofort zurueck zum Mittelkreis, zwei laufen neben ihm her
    std::vector<int> E = sortiert(team, s0, i0); bahn(sch, { { s0.x - sx * 4., s0.z * .8 }, { s0.x - sx * 14., s0.z * .5 }, { -sx * 1.5, 1. } }, nullptr, 5.4, 5., .7); J.wann[sch] = { .25, 2.6 };
    for (int m = 0; m < (int)E.size(); m++) { const int k = E[m]; const V2 q = P[k][i0]; if (m < 2) { const double r = m ? 1.25 : -1.25; bahn(k, {}, [&, r](double t) { const int i = std::min(n - 1, i0 + (int)(t * 5)); const V2 a = P[sch][i], g = a - P[sch][std::max(i0, i - 2)]; const double e = std::max(lang(g), 1e-3); return e < .02 ? V2{ a.x, a.z + r } : V2{ a.x - g.z / e * r, a.z + g.x / e * r }; }, 6., 5., .3 + .2 * m); J.wann[k] = { .3 + .1 * m, 2.2 + .5 * m }; }
      else { bahn(k, { { q.x - sx * (std::fabs(q.x - s0.x) < 30 ? 24. : 8.), q.z * .95 } }, nullptr, 4.2 - .25 * (m % 4), 3.4, .9 + .25 * (m % 4)); J.wann[k] = { .3, 1.3 + .2 * (m % 3) }; } }
  } else {
  N0 = sortiert(team, s0, i0); if (ruhig) { const V2 d = ziel - s0; const double l = std::max(lang(d), 1.); bahn(sch, { s0 + d * std::min(1., 17. / l) }, nullptr, 4.9, 5., 0); } else bahn(sch, { { sx * 43.5, s0.z * .5 - 7. }, ziel }, nullptr, 6.1, 6., 0); J.wann[sch] = { .5, dauer };
  for (int m = 0; m < (int)N0.size() && m < 4; m++) { const int k = N0[m]; const double w = m * 1.45 - 2.2 + KPI * (sx < 0 ? 0 : 1) + KPI / 2; bahn(k, {}, [&, w](double t) { const V2 q = P[sch][std::min(n - 1, i0 + (int)(t * 5))]; return V2{ q.x + .95 * std::cos(w), q.z + .95 * std::sin(w) }; }, 6.4 - .15 * m, 5.5, .25 + .12 * m); J.wann[k] = { .35 + .15 * m, dauer }; }
  for (size_t m = 4; m < N0.size(); m++) { const int k = N0[m]; const V2 q = P[k][i0]; bahn(k, { { q.x + (s0.x - q.x) * .35, q.z * .8 - 4. } }, nullptr, 3.1, 3., .3); J.wann[k] = { .3, 2.6 }; }
  }
  std::vector<int> T3 = sortiert(geg, { sx * 47., 0. }, i0); { std::vector<int> U; const int gt = sch < nah0 ? nah0 : 0; for (int k : T3) { if ((int)U.size() == 3) break; bool ok = std::isnan(P[gt][i0].x) || lang(P[k][i0 + 3] - P[gt][i0 + 3]) > 1.5; for (int q : U) ok = ok && lang(P[k][i0 + 3] - P[q][i0 + 3]) > 1.6; if (ok) U.push_back(k); } T3 = U; } std::vector<std::pair<int, Plan>> frust; for (int m = 0; m < (int)T3.size(); m++) frust.push_back({ T3[m], Plan{ i0 * .2 + 1.15 + .55 * m, "frust" + std::to_string(m + 1), false, 0, { 0 } } });
  for (int m = 0; m < (int)geg.size(); m++) { const int k = geg[m]; if (tw(k) || std::isnan(P[k][i0].x)) continue; const V2 q = P[k][i0]; auto it = std::find(T3.begin(), T3.end(), k); if (it != T3.end()) { bahn(k, { { q.x - sx * 12., q.z * .9 } }, nullptr, 1.4, 3.4, 6.6 + .5 * (it - T3.begin())); continue; }
    const bool weg = lang(q - ziel) < 16 || q.z < s0.z - 1; bahn(k, { { q.x - sx * (weg ? 14. : 4 + m % 3 * 3), std::max(q.z * .92 + (weg ? 9 : 0), weg ? -4. : -99.) } }, nullptr, weg ? 2.3 : .95 + .1 * (m % 3), 2.6, weg ? .4 : .6 + .2 * (m % 4)); }
  { const int gt = sch < nah0 ? nah0 : 0, s = i0 + 17, e = s + 28; if (e + 4 < n && (sch + i0) % 5 < 3 && !std::isnan(P[gt][s].x)) { std::vector<int> V = sortiert(geg, P[gt][s], s); V2 m; int q = 0; for (int k : V) if (q < 3 && lang(P[k][s] - P[gt][s]) > 1.2) { m = m + P[k][s]; q++; } if (q) { m = m * (1. / q) - P[gt][s];   // Torwart schimpft mit seiner Abwehr
    const V2 st = P[gt][s]; V2 x = st; for (int i = s; i < n; i++) { if (i <= e) { P[gt][i] = st; continue; } const V2 d = P[gt][i] - x; const double l = std::max(lang(d), 1e-6), w = std::min(l, std::min(1.6, .3 * (i - e)) * .2); x = x + d * (w / l); P[gt][i] = x; } J.akt.push_back({ gt, Plan{ s * .2 + .1, "schimpf", true, std::atan2(m.x, m.z), { 0 } } }); } } }
  if (eile) { for (auto& f : frust) J.akt.push_back(f); return J; }
  std::vector<std::pair<int, int>> frei; V2 ruh; int m = 0;
  if (ruhig && N0.size() > 3) {   // Vorbild Leverkusen gegen Paderborn (153 bis 162 s, 349 bis 354 s): zur Eckfahne traben, Umarmung, dann Abklatschen mit dem Naechsten
    int is = i0 + 12; while (is < std::min(n - 60, i0 + 30) && lang(P[sch][is] - P[sch][is - 1]) * 5 > .7) is++; const V2 X0 = P[sch][is]; ruh = X0; std::vector<int> M(N0.begin(), N0.begin() + 4); std::stable_sort(M.begin(), M.end(), [&](int p, int q) { return lang(P[p][is] - X0) < lang(P[q][is] - X0); });
    auto ri = [](V2 v) { return std::atan2(v.x, v.z); }; auto lok = [](double w, double x, double z) { return V2{ x * std::cos(w) + z * std::sin(w), -x * std::sin(w) + z * std::cos(w) }; }; const double y = ri(P[M[0]][is] - X0); const V2 X = X0 + lok(y, 0, .30); auto an_ = [&](int k, V2 z) { return is - 1 + (int)std::ceil(1.25 * lang(z - P[k][is - 1])) + 1; }; const int th = std::max(is + 5, an_(M[0], X)), tk = std::max(th + 18, an_(M[1], X) + 7), ende = tk + 6;
    const double y1 = y + (wink(ri(P[M[1]][is] - X) - y) > 0 ? 1.45 : -1.45), se = y1 > y ? 1. : -1.;
    auto gleit = [&](int k, int i, int e, V2 z) { const V2 a = P[k][i]; for (int j = i + 1; j < n; j++) { double w = kl((j - i) / (double)(e - i), 0, 1); w = w * w * (3 - 2 * w); P[k][j] = a + (z - a) * w; } };
    gleit(sch, is, is + 4, X); gleit(M[0], is - 1, th, X + lok(y, -.18, .47)); gleit(M[0], th + 15, th + 22, X + lok(y, -.30, 1.15)); gleit(M[1], is - 1, std::max(th + 2, an_(M[1], X)), X + lok(y1, -.24, 1.45)); gleit(M[1], tk - 6, tk - 1, X + lok(y1, -.24, .74)); gleit(M[2], is - 1, std::max(th + 4, an_(M[2], X)), X + lok(y - 1.5 * se, 0, 1.65)); gleit(M[3], is - 1, std::max(th + 5, an_(M[3], X)), X + lok(y + 2.75 * se, 0, 1.55));
    J.akt.push_back({ sch, Plan{ th * .2, "umarm", true, y, { 0 } } }); J.akt.push_back({ M[0], Plan{ th * .2, "umarm", true, y + KPI, { 0 } } }); J.akt.push_back({ sch, Plan{ tk * .2, "klatsch", true, y1, { 0 } } }); J.akt.push_back({ M[1], Plan{ tk * .2, "klatsch", true, y1 + KPI, { 0 } } });
    for (int k : team) if (k != sch && !tw(k) && std::find(M.begin(), M.end(), k) == M.end() && !std::isnan(P[k][is].x)) for (int i = i0; i < n; i++) { const V2 d = P[k][i] - X; const double l = std::max(lang(d), 1e-3), r = 2.3 * kl((i - i0) / 12., 0, 1); if (l < r) P[k][i] = X + d * (r / l); }
    const double g0 = i0 * .2; J.wann[sch] = { .5, is * .2 - g0 - .5 }; J.wann[M[0]] = { .35, is * .2 - g0 - .4 }; J.wann[M[1]] = { .5, th * .2 - g0 + .6 }; J.wann[M[2]] = { .6, tk * .2 - g0 - .4 }; J.wann[M[3]] = { .8, tk * .2 - g0 - 1. };
    frei = { { sch, ende }, { M[0], ende - 5 }, { M[1], ende + 1 }, { M[2], ende - 2 }, { M[3], ende - 7 } };
  } else {
  // Knierutscher, zwei stuerzen sich drauf, der Rest kommt dazu
  int i1 = i0 + 10; while (i1 < std::min(n - 30, i0 + 24) && !(lang(P[sch][i1] - P[sch][i1 - 1]) * 5 > 5.2 && std::fabs(P[sch][i1].z) > 17)) i1++;
  const V2 a = P[sch][i1 - 1], b = P[sch][i1]; const double y = std::atan2(b.x - a.x, b.z - a.z), tc = i1 * .2 + .4, dk = (W.knie.size() - 1) * .2; for (int i = i1; i < n; i++) P[sch][i] = b + dr(an(W.knie, (i - i1) * .2), y);
  J.akt.push_back({ sch, Plan{ tc, "knie", true, y, { 0 } } }); ruh = P[sch][std::min(n - 1, i1 + 12)]; J.wann[sch] = { .5, (i1 - i0) * .2 + .2 }; frei = { { sch, i1 + (int)(dk * 5) } }; std::vector<int> N1 = sortiert(team, ruh, i1); if (N1.size() > 4) N1.resize(4); std::vector<int> seite;
  auto dabei = [&](int k) { return std::find(seite.begin(), seite.end(), k) != seite.end(); };
  for (int m = 0; m < 2 && (int)seite.size() < (int)N1.size(); m++) { const auto& g = W.drauf[m]; const double e_ = std::max(.05, lang(g.ort)); const V2 z = dr(g.ort * (1 + .13 / e_), y); int k = -1; double be = 1e9; for (int q : N1) if (!dabei(q)) { const double e = lang(P[q][i1] - (ruh + z)); if (e < be) { be = e; k = q; } } seite.push_back(k);
    const double yy = y + g.blick; const V2 end = ruh + z, L = g.weg.back(), st = end + dr(L * -1., yy), x = P[k][i0 + 4]; const double tv = (i0 + 4) * .2, ts = std::max(tc + g.ab - 1 / 3., tv + lang(x - st) / 5.1);
    for (int i = i0 + 5; i < n; i++) { const double t = i * .2; if (t < ts) { double w = (t - tv) / (ts - tv); w = (w * w * w - 2 * w * w + w) * .8 + 3 * w * w - 2 * w * w * w + (w * w * w - w * w) * .5; P[k][i] = x + (st - x) * w; } else P[k][i] = end + dr(an(g.weg, t - ts) - L, yy); }
    J.akt.push_back({ k, Plan{ ts + 1 / 3., m ? "drauf2" : "drauf1", true, yy, { 0 } } }); J.wann[k] = { .4 + .2 * m, std::max(.5, ts - i0 * .2) }; frei.push_back({ k, (int)((ts + (g.weg.size() - 1) * .2) * 5) + 1 }); }
  m = 0; for (int k : N1) { if (dabei(k)) continue; const int sk = ruh.x > 0 ? 1 : -1; const double w = std::atan2(ruh.x - sk * 33.5, ruh.z + 38.2) + (m ? 1.15 : -1.15); const V2 z{ ruh.x + 1.5 * std::sin(w), ruh.z + 1.5 * std::cos(w) }; V2 x = P[k][i0 + 5], v; for (int i = i0 + 6; i < n; i++) { const double d = lang(x - z), u = std::min(6., std::max(0., d) * 1.4), e = std::max(d, 1e-6); v = v + ((z - x) * (1 / e * u) - v) * .55; x = x + v * .2; P[k][i] = x; } frei.push_back({ k, frei[0].second - 4 + 3 * m }); J.wann[k] = { .4, (frei.back().second - i0) * .2 }; m++; }
  }
  std::map<int, V2> mitte; for (auto& [k, f] : frei) { (void)f; V2 s; int c = 0; for (int i = 0; i <= i0; i++) if (!std::isnan(P[k][i].x)) { s = s + P[k][i]; c++; } mitte[k] = s * (1. / std::max(1, c)); }
  std::vector<int> tief; for (auto& q : frei) tief.push_back(q.first); std::stable_sort(tief.begin(), tief.end(), [&](int p, int q) { const double r = ruh.x > 0 ? 1 : -1; return -mitte[p].x * r < -mitte[q].x * r; }); static const double ver[7] = { 0., .9, .3, 1.5, .6, 1.2, .2 }; std::vector<std::pair<int, int>> R = frei; std::stable_sort(R.begin(), R.end(), [](auto& p, auto& q) { return p.second < q.second; });
  for (m = 0; m < (int)R.size(); m++) { const int k = R[m].first, fr = R[m].second; const int i2 = std::min(n - 1, fr + (int)(ver[m % 7] * 5) - (m % 7 == 0 || m % 7 == 6 ? 3 : 0)); for (int i = fr + 1; i <= i2; i++) P[k][i] = fr < n ? P[k][fr] : P[k][n - 1]; if (i2 >= n - 1) continue; V2 x = P[k][i2], v; const int sq = x.x > 0 ? 1 : -1; const V2 z{ -sq * (2. + 6.5 * (std::find(tief.begin(), tief.end(), k) - tief.begin())), kl(mitte[k].z * 1.1 + 3. * (m % 3 - 1), -26., 26.) };
    for (int i = i2 + 1; i < n; i++) { const double e = std::max(lang(x - z), 1e-6), tg = (i - i2) * .2 - .5 * (m % 3), u = std::min(e, tg < .2 ? 0. : tg < 2.6 + .5 * (m % 2) ? 1.25 : std::min(2.7, 1.25 + (tg - 2.6) * .7)); v = v + ((z - x) * (1 / e * u) - v) * .16; x = x + v * .2; P[k][i] = x; } }
  for (auto& f : frust) J.akt.push_back(f);
  // Niemand laeuft durch einen anderen: weiche Ausweichbewegung, wer gerade umarmt, rutscht oder schimpft bleibt stehen
  { std::vector<std::pair<int, int>> fest(P.size(), { 1 << 30, -1 }); for (auto& [k, p] : J.akt) { const double L = p.art == "umarm" ? 3.2 : p.art == "klatsch" ? 1.8 : p.art == "knie" ? 5.6 : p.art.rfind("drauf", 0) == 0 ? 4.6 : p.art == "schimpf" ? 5.8 : p.art.rfind("frust", 0) == 0 ? 3. : 0.; if (L <= 0) continue; const int u = (int)(p.t * 5) - 3, o = (int)((p.t + L) * 5); fest[k] = { std::min(fest[k].first, u), std::max(fest[k].second, o) }; }
    for (int lauf = 0; lauf < 5; lauf++) { std::vector<std::vector<V2>> D(P.size(), std::vector<V2>(n)); bool was = false;
      for (int i = i0 + 4; i < n; i++) for (int k = 0; k < (int)P.size(); k++) for (int l = k + 1; l < (int)P.size(); l++) { if (std::isnan(P[k][i].x) || std::isnan(P[l][i].x)) continue; const bool fk = i >= fest[k].first && i <= fest[k].second, fl = i >= fest[l].first && i <= fest[l].second; if (fk && fl) continue; V2 d = P[l][i] - P[k][i]; const double e = lang(d); if (e > .78) continue; was = true; if (e < .05) d = V2{ .3, .7 }; else d = d * (1 / e); const V2 g = P[l][i] - P[l][i - 1] - (P[k][i] - P[k][i - 1]); const double s = d.x * g.z - d.z * g.x; const V2 q = d + V2{ -d.z, d.x } * (s < 0 ? -.45 : .45); const double w = .86 - e; if (!fl) D[l][i] = D[l][i] + q * (w * (fk ? 1. : .5)); if (!fk) D[k][i] = D[k][i] - q * (w * (fl ? 1. : .5)); }
      if (!was) break; for (int k = 0; k < (int)P.size(); k++) { if (std::isnan(P[k][i0].x)) continue; std::vector<V2> S(n); for (int i = i0; i < n; i++) { double best = 0; V2 z; for (int j = -5; j <= 5; j++) if (i + j >= i0 && i + j < n) { const V2 u = D[k][i + j] * (.5 + .5 * std::cos(j * KPI / 6)); z = z + u; best += lang(u); } const double m = lang(z); double mx = 0; for (int j = -5; j <= 5; j++) if (i + j >= i0 && i + j < n) mx = std::max(mx, lang(D[k][i + j]) * (.5 + .5 * std::cos(j * KPI / 6))); S[i] = m > 1e-6 ? z * (mx / m) : V2{}; }
        for (int i = i0 + 1; i < n; i++) if (!std::isnan(P[k][i].x)) { const double r = fest[k].second < 0 ? 1. : i < fest[k].first ? kl((fest[k].first - i) / 6., 0, 1) : i > fest[k].second ? kl((i - fest[k].second) / 6., 0, 1) : 0.; P[k][i] = P[k][i] + S[i] * (r * kl((i - i0) / 6., 0, 1)); } } } }
  return J;
}
Arme::Arme(const Lager& g, int k, bool erster) {
  if (erster) { P.push_back({ .35, 9., "breit", 0 }); return; } Wuerfel z(77 + k * 13); static const char* A[] = { "faeuste", "winken", "faust", "klatschen", "breit", "faust", "klatschen" }; const size_t m = g.arm.size() * 4;
  double t = .25 + z.rand() * .5; while (t < 9) { const std::string a = A[((int)(z.rand() * 7) + k) % 7]; const double d = 1.1 + z.rand() * 1.5; auto it = g.arme.find(a); const double l = it == g.arme.end() ? 1. : (double)(it->second.size() / m); P.push_back({ t, t + d, a, z.rand() * l }); t += d + .5 + z.rand() * 1.4; }
}
bool Arme::takt(const Lager& g, double dt, double u, bool an, double& gew) {
  const E* e = nullptr; if (an) for (auto& q : P) if (q.a <= u && u < q.b) { e = &q; break; } if (!e && hatNach && nach.a <= u && u < nach.b) e = &nach; w += ((e ? 1. : 0.) - w) * (1 - std::exp(-dt / .13)); if (e) { x = *e; hatX = true; } if (w < .01 || !hatX) return false;
  const size_t m = g.arm.size(); aus.resize(m); if (x.art == "breit") { const float* q = &g.L[(size_t)(g.A(g.id("knie")).a + 60) * g.B * 4]; for (size_t i = 0; i < m; i++) { const float* r = q + g.arm[i] * 4; aus[i] = { r[0], r[1], r[2], r[3] }; } gew = w * .92; return true; }
  auto it = g.arme.find(x.art); if (it == g.arme.end()) return false; const int l = (int)(it->second.size() / (m * 4)); double i = rest(x.i + (u - x.a) * 30, 2 * l - 2); if (!(i < l - 1)) i = 2 * l - 2 - i; const int j = (int)std::min(i, l - 1.01); const double f = i - j; const float* a = &it->second[j * m * 4];
  for (size_t c = 0; c < m; c++) { const float *p = a + c * 4, *q = p + m * 4; const double s = p[0] * q[0] + p[1] * q[1] + p[2] * q[2] + p[3] * q[3] < 0 ? -f : f; aus[c] = { p[0] * (1 - f) + q[0] * s, p[1] * (1 - f) + q[1] * s, p[2] * (1 - f) + q[2] * s, p[3] * (1 - f) + q[3] * s }; } gew = w; return true;
}
// Nach dem Abpfiff: die Mannschaft geht geschlossen zur Kurve und bedankt sich (Vorbild Frankfurt gegen Bremen, 12. Spieltag, 381 bis 397 s)
void Szene::klatschen(const std::vector<int>& wer, double ab, V2 wohin, double bis) { kurve = wohin; beifallBis = bis; Wuerfel z(4711); for (int k : wer) { const double t0 = ab + z.rand() * 1.6; beifall[k] = ab; arme.erase(k); Arme a(G, k, true); a.P.clear(); double t = t0; while (t < std::min(ab + 60, bis)) { const double d = 2.4 + z.rand() * 3.2; a.P.push_back({ t, std::min(t + d, bis), z.rand() < .16 ? "winken" : "klatschen", z.rand() * 20 }); t += d + .3 + z.rand() * .9; } arme.emplace(k, a); } }
void Szene::jubeln(const Jubel& j) {
  jubel = j; for (auto& [k, x] : j.wann) { (void)x; arme.emplace(k, Arme(G, k, k == j.schuetze)); } std::vector<int> R; for (auto& q : j.wann) R.push_back(q.first); std::stable_sort(R.begin(), R.end(), [](int a, int b) { return a * 7 % 11 < b * 7 % 11; });
  for (int m = 0; m < 3 && m < (int)R.size(); m++) { Arme& a = arme.at(R[m]); const double b = j.wann.at(R[m]).second; a.hatNach = true; a.nach = { b + .5 + .6 * m, b + 3.4 + .9 * m, m == 1 ? "faust" : "klatschen", 3. * m }; }
}
void zumAnstoss(std::vector<std::vector<V2>>& P, const std::vector<std::vector<V2>>& R, std::vector<V2>& ball, std::vector<double>& hoehe, const std::vector<V2>& bR, const std::vector<double>& hR, int i0, int kick) {
  const int n = (int)ball.size(), e = std::min(kick - 6, n - 10); static const int warte[5] = { 0, 6, 2, 9, 4 };
  for (size_t k = 0; k < P.size() && k < R.size(); k++) { if (std::isnan(R[k][i0].x) || std::isnan(R[k][e].x)) { P[k] = R[k]; continue; } const V2 z = R[k][e]; int a = std::min(i0 + 66 + warte[k % 5], e - 20); if (a <= i0) continue; V2 x = P[k][a], v = (x - P[k][a - 1]) * 5;
    for (int i = a + 1; i < n; i++) { const V2 zi = i >= e ? R[k][i] : z; const V2 d = zi - x; const double l = lang(d), rest = std::max(.4, (e - i) * .2), noetig = l / rest * 1.18, u = i >= e ? std::min(7., l * 3) : l < .15 ? 0. : std::min(std::max(noetig, std::min(1.5, l)), 6.8); const V2 w = l > 1e-6 ? d * (u / l) : V2{}; V2 dv = w - v; const double m = lang(dv); if (m > .9) dv = dv * (.9 / m); v = v + dv; x = x + v * .2; P[k][i] = x; } }
  int j = i0; while (j < n && lang(bR[j] - bR[std::min(n - 1, i0 + 3)]) < 1.) j++; j = std::max(j, i0 + 12); for (int i = j; i < n; i++) { const double w = kl((i - j) / 4., 0, 1); ball[i] = ball[i] * (1 - w) + bR[i] * w; hoehe[i] = hoehe[i] * (1 - w) + hR[i] * w; }
}
double netzBall(std::vector<V2>& T, std::vector<double>& H, int i0, V3& pk) {
  const int n = (int)T.size(); const bool v = T[i0].x > 0; auto f = [v](double y) { return v ? y - 52.5 : 52.5 - y; }; const double dx = kl((T[i0].z - T[i0 - 1].z) * .3, -.25, .25), q0 = T[i0].z, h0 = kl(H[i0 - 1] > .3 ? H[i0 - 1] * .85 : .12, .25, 1.9); const double A[6][3] = { { 106.35, h0, .5 }, { 106.95, h0 * .75, 1. }, { 106.82, 0, 1.1 }, { 106.7, 0, 1.2 }, { 106.62, 0, 1.25 }, { 106.58, 0, 1.3 } };
  for (int k = 0; k < 6; k++) if (i0 + k < n) { T[i0 + k] = { f(A[k][0]), q0 + dx * A[k][2] }; H[i0 + k] = A[k][1]; } for (int i = i0 + 6; i < n; i++) { T[i] = { f(106.58), q0 + dx * 1.3 }; H[i] = 0; } pk = { f(106.95), h0 * .8 + .11, q0 + dx }; return i0 * .2 + .12;
}
double beule(double t, double tt) { const double u = t - tt; return u < 0 ? 0. : u < .12 ? 34. * u / .12 : 7. + 27. * std::exp(-(u - .12) * 4.2) * std::cos((u - .12) * 9.); }
static V2 mitte(const std::vector<Figur>& F, int a) { V2 m{ 0, 0 }; int n = 0; for (int i = a; i < a + 11 && i < (int)F.size(); i++) if (F[i].da) { m.x += F[i].ort.x; m.z += F[i].ort.z; n++; } return n ? V2{ m.x / n, m.z / n } : m; }
void Regie::takt(double dt, double t, V2 ball, const std::vector<Figur>& F, V3& von, V3& nach, double& wi) {
  // Trinkpause oder langer Halt: liegt der Ball im Aus und niemand ist in seiner Naehe, schaut die Kamera zu den Leuten statt auf ein leeres Tor
  if (schluss >= 0 && t > schluss && elf.size()) { V2 m{ 0, 0 }; int n = 0; for (int i : elf) if (i < (int)F.size() && F[i].da) { m.x += F[i].ort.x; m.z += F[i].ort.z; n++; } if (n) ball = { m.x / n, m.z / n }; }   // zur Kurve
  V2 bz = ball; if (std::fabs(ball.x) > 53.5 || std::fabs(ball.z) > 35) { int nahe = 0, n = 0; V2 m{ 0, 0 }; for (int i = 0; i < 22 && i < (int)F.size(); i++) if (F[i].da) { nahe += lang(F[i].ort - ball) < 26; m.x += F[i].ort.x; m.z += F[i].ort.z; n++; } if (n > 10 && nahe < 3) bz = { m.x / n, m.z / n }; }
  const Nah* g0 = nullptr; for (const Nah& x : nah) if (t >= x.a && t < x.b && x.f >= 0 && x.f < (int)F.size() && (x.art == 3 || F[x.f].da) && (tor < 0 || x.b < tor - 6 || x.a > tor + 11.4)) g0 = &x; const double u = tor >= 0 ? t - tor : -1.; const bool da = sch >= 0 && sch < (int)F.size() && F[sch].da, na = g0 || (tor >= 0 && 1.7 < u && u < 11.5 && da); const V2 p = g0 && g0->art == 3 ? bank[g0->f > 0] : g0 ? g0->art >= 4 ? mitte(F, g0->f) : V2{ F[g0->f].ort.x + (g0->art == 1 ? .75 * std::sin(g0->ri) : 0.), F[g0->f].ort.z + (g0->art == 1 ? .75 * std::cos(g0->ri) : 0.) } : tor >= 0 && u > .9 && da ? F[sch].ort : V2{ kl(bz.x, -51.5, 51.5), kl(bz.z, -33.8, 33.8) }; const int wj = na ? (g0 ? g0->f + (g0->art == 3 ? 100 : 0) : sch) : -1; const bool neu = (int)na != k || (na && wj != wen); k = na; wen = wj; const bool ecke = !na && std::fabs(p.x) > 51 && std::fabs(p.z) > 32; const V3 q{ ecke ? (p.x > 0 ? 47. : -47.) : p.x, na ? (g0 && g0->art == 1 ? 1.25 : .95) : 1., na ? p.z : ecke ? (p.z < 0 ? -21. : p.z * .62) : p.z * (p.z < 0 ? .80 : .68) }; const double g = neu || !hat ? 1. : std::min(1., dt * (na ? 6. : 2.6)); z = g == 1. ? q : z + (q - z) * g; hat = true;
  if (na) { const double x0 = (p.x > 0 ? 1 : -1) * 33.5; double best = 1e9, wo = neu ? 0. : seitl; for (double s : { 0., -2.5, 2.5, -5., 5., -8., 8. }) { double e = std::fabs(s) * .10 + std::fabs(s - seitl) * .12; const V2 c{ x0 + s, -38.2 }, r = V2{ z.x, z.z } - c; const double L = lang(r); for (int i = 0; i < (int)F.size(); i++) { if (i == wen || !F[i].da) continue; const V2 q = F[i].ort - c; const double w = (q.x * r.x + q.z * r.z) / std::max(L * L, 1.); if (w < .08 || w > .93) continue; const double ab = std::fabs(q.x * r.z - q.z * r.x) / std::max(L, 1.); if (ab < .85) e += (1.2 - ab) * (1.6 - w); } if (e < best) { best = e; wo = s; } }
    seitl = neu ? wo : seitl + kl(wo - seitl, -2.2 * dt, 2.2 * dt); von = g0 && g0->art == 5 ? V3{ z.x - (z.x > 0 ? 1 : -1) * 15.5, 2.5, z.z - 5.5 } : g0 && (g0->art == 2 || g0->art == 3) ? V3{ z.x + 3.2, 1.75, -21.5 } : V3{ x0 + seitl, 1.65, -38.2 }; const double d = std::hypot(von.x - z.x, von.z - z.z), f = 2 * std::atan((g0 ? (g0->art == 5 ? 5.4 : g0->art == 4 ? 5.2 : g0->art == 3 ? 1.75 : g0->art == 2 ? 2.2 : 2.45) : 2.9) / std::max(d, 3.)) * 180 / KPI; fov = neu ? f : fov + (f - fov) * std::min(1., dt * 2.5); } else { von = { kl(z.x, -44, 44) * .55, ky, -kz }; const double n = kl((std::fabs(z.x) - 20) / 20, 0, 1), nahe = kl((-z.z - 12) / 14, 0, 1), f = (ecke ? (p.z < 0 ? 37. : 27.) : (28.5 - 7. * n * n * (3 - 2 * n)) + 5. * nahe) * 61 / kz; fov = neu || fov < 15 ? f : fov + (f - fov) * std::min(1., dt * 1.2); }
  nach = z; wi = fov;   // Kamera im Mittelfeld weit wie im Fernsehen, am Strafraum naeher
}
}
