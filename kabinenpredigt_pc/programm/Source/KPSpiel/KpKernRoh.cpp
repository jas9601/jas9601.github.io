#include "KpKernRoh.h"
#if defined(_MSC_VER)
#pragma warning(push)
#pragma warning(disable: 4100 4244 4267 4018 4389 4456 4457 4458 4668 4191 4365 4310 4146 4242 4996)
#endif
extern "C" {
#include "quickjs.h"
}
#if defined(_MSC_VER)
#pragma warning(pop)
#endif
KpKernRoh::~KpKernRoh() { if (C) JS_FreeContext(C); if (R) JS_FreeRuntime(R); }
std::string KpKernRoh::Panne() {
  JSValue E = JS_GetException(C); std::string T; if (const char* S = JS_ToCString(C, E)) { T = S; JS_FreeCString(C, S); }
  JSValue St = JS_GetPropertyStr(C, E, "stack"); if (!JS_IsUndefined(St)) if (const char* S = JS_ToCString(C, St)) { T += "\n"; T += S; JS_FreeCString(C, S); }
  JS_FreeValue(C, St); JS_FreeValue(C, E); return T;
}
bool KpKernRoh::Laden(const std::string& Q, std::string& F) {
  R = JS_NewRuntime(); JS_SetMaxStackSize(R, 24 * 1024 * 1024); JS_SetMemoryLimit(R, (size_t)3 << 30); JS_SetGCThreshold(R, (size_t)64 << 20); C = JS_NewContext(R);
  JSValue V = JS_Eval(C, Q.c_str(), Q.size(), "kp-kern.js", JS_EVAL_TYPE_GLOBAL); const bool Gut = !JS_IsException(V); if (!Gut) F = Panne(); JS_FreeValue(C, V); return Gut;
}
std::string KpKernRoh::Ruf(const char* Name, const std::vector<std::string>& Texte, bool& Gut) {
  JSValue G = JS_GetGlobalObject(C), K = JS_GetPropertyStr(C, G, "KERN"), Fn = JS_GetPropertyStr(C, K, Name); std::vector<JSValue> A; for (const std::string& T : Texte) A.push_back(JS_NewStringLen(C, T.c_str(), T.size()));
  JSValue V = JS_Call(C, Fn, K, (int)A.size(), A.data()); std::string Aus; Gut = !JS_IsException(V);
  if (!Gut) Aus = Panne(); else { size_t N = 0; if (const char* S = JS_ToCStringLen(C, &N, V)) { Aus.assign(S, N); JS_FreeCString(C, S); } }
  for (JSValue X : A) JS_FreeValue(C, X); JS_FreeValue(C, V); JS_FreeValue(C, Fn); JS_FreeValue(C, K); JS_FreeValue(C, G);
  for (JSContext* D = nullptr; JS_ExecutePendingJob(R, &D) > 0;) {} return Aus;
}
