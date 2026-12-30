// Rechenkern des Spiels (JavaScript vom Handy) in QuickJS. Haengt nicht von Unreal ab, laeuft auch im Test unter Linux.
#pragma once
#include <string>
#include <vector>
struct JSRuntime; struct JSContext;
class KpKernRoh {
public:
  ~KpKernRoh();
  bool Laden(const std::string& Quelltext, std::string& Fehler);                 // kp-kern.js
  std::string Ruf(const char* Name, const std::vector<std::string>& Texte, bool& Gut);   // KERN.<Name>(Text, ...) -> Text
private:
  JSRuntime* R = nullptr; JSContext* C = nullptr; std::string Panne();
};
