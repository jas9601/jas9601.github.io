#include "KpKern.h"
#include "KpKernRoh.h"
#include "HAL/RunnableThread.h"
#include "HAL/Event.h"
#include "HAL/PlatformProcess.h"
#include "Misc/Paths.h"
#include "Misc/FileHelper.h"
#include "HAL/FileManager.h"
#include "Async/Async.h"
#include "Misc/CommandLine.h"
#include "Misc/Parse.h"
#include "Misc/Compression.h"
FString FKpKern::Ordner() { return FPaths::ConvertRelativePathToFull(FPaths::ProjectDir() / TEXT("Kern")); }
FString FKpKern::Stand() {   // ein gemeinsamer Ort fuer beide Startarten: AppData/Local/Kabinenpredigt. Aeltere Staende ziehen einmal um
  if (FParse::Param(FCommandLine::Get(), TEXT("KPTest"))) return FPaths::ConvertRelativePathToFull(FPaths::ProjectSavedDir() / TEXT("Staende/pc_test.json"));
  static FString Ort; if (!Ort.IsEmpty()) return Ort; const FString Neu = FPaths::ConvertRelativePathToFull(FPaths::Combine(FPlatformProcess::UserSettingsDir(), TEXT("Kabinenpredigt/pc.json"))); IFileManager& M = IFileManager::Get();
  if (!M.FileExists(*Neu)) for (const FString& Alt : { FPaths::ConvertRelativePathToFull(FPaths::ProjectSavedDir() / TEXT("Staende/pc.json")), FPaths::ConvertRelativePathToFull(FPaths::ProjectDir() / TEXT("../../../KPSpiel/Saved/Staende/pc.json")) }) if (M.FileExists(*Alt)) { M.MakeDirectory(*FPaths::GetPath(Neu), true); M.Copy(*Neu, *Alt); break; }
  Ort = Neu; return Ort;
}
FKpKern::FKpKern() { Wecker = FPlatformProcess::GetSynchEventFromPool(); Faden = FRunnableThread::Create(this, TEXT("KpKern"), 64 * 1024 * 1024, TPri_Normal); }
FKpKern::~FKpKern() { Stop(); if (Faden) { Faden->WaitForCompletion(); delete Faden; } FPlatformProcess::ReturnSynchEventToPool(Wecker); }
void FKpKern::Stop() { Aus = true; Wecker->Trigger(); }
void FKpKern::Ruf(const char* Name, TArray<FString> Texte, TFunction<void(bool, const FString&)> Danach) { Bitten.Enqueue(FBitte{ FString(ANSI_TO_TCHAR(Name)), MoveTemp(Texte), MoveTemp(Danach) }); Wecker->Trigger(); }
static std::string U8(const FString& S) { FTCHARToUTF8 C(*S); return std::string(C.Get(), C.Length()); }
static FString Un(const std::string& S) { FUTF8ToTCHAR C(S.c_str(), (int32)S.size()); return FString(C.Length(), C.Get()); }
static FString Heim() { return FPaths::ConvertRelativePathToFull(FPaths::Combine(FPlatformProcess::UserHomeDir(), TEXT("Downloads"))); }
static bool LiesKp(const FString& Pfad, std::string& Aus_) {   // .kp ist gepackter Text (gzip), aeltere Sicherungen sind blanker Text
  TArray<uint8> D; if (!FFileHelper::LoadFileToArray(D, *Pfad) || D.Num() < 20) return false; if (D[0] != 0x1f || D[1] != 0x8b) { Aus_.assign((const char*)D.GetData(), D.Num()); return true; }
  const int32 n = D.Num(); const uint32 G = (uint32)D[n - 4] | (uint32)D[n - 3] << 8 | (uint32)D[n - 2] << 16 | (uint32)D[n - 1] << 24; if (G == 0 || G > 400u * 1024 * 1024) return false; Aus_.resize(G); return FCompression::UncompressMemory(NAME_Gzip, Aus_.data(), (int32)G, D.GetData(), n);
}
uint32 FKpKern::Run() {
  KpKernRoh K; bool Da = false; std::string Fehler; TArray<uint8> B;
  if (FFileHelper::LoadFileToArray(B, *(Ordner() / TEXT("kp-kern.js")))) Da = K.Laden(std::string((const char*)B.GetData(), B.Num()), Fehler); else Fehler = "kp-kern.js fehlt";
  UE_LOG(LogTemp, Display, TEXT("KP Kern geladen: %d %s"), Da ? 1 : 0, *Un(Fehler));
  while (!Aus) {
    FBitte X; if (!Bitten.Dequeue(X)) { Wecker->Wait(200); continue; }
    bool Gut = Da; std::string A = Fehler; const double T0 = FPlatformTime::Seconds();
    if (Da) {
      if (X.Name == TEXT("STAND_LADEN")) { TArray<uint8> S; Gut = FFileHelper::LoadFileToArray(S, *Stand()); if (Gut) A = K.Ruf("laden", { std::string((const char*)S.GetData(), S.Num()) }, Gut); }
      else if (X.Name == TEXT("STAND_SICHERN")) {   // erst daneben schreiben, dann tauschen: ein Absturz kostet nie den Spielstand
        A = K.Ruf("sichern", {}, Gut); if (Gut) { const FString Neu = Stand() + TEXT(".neu"); Gut = FFileHelper::SaveArrayToFile(TArrayView<const uint8>((const uint8*)A.data(), (int32)A.size()), *Neu) && IFileManager::Get().Move(*Stand(), *Neu, true, true); A.clear(); } }
      else if (X.Name == TEXT("HANDY_SUCHEN")) {   // nur Dateien mit unserem eigenen Namen, die drei neuesten
        TArray<FString> N; IFileManager::Get().FindFiles(N, *(Heim() / TEXT("Kabinenpredigt*.kp")), true, false); N.Sort([](const FString& a, const FString& b) { return IFileManager::Get().GetTimeStamp(*(Heim() / a)) > IFileManager::Get().GetTimeStamp(*(Heim() / b)); }); A = "["; int32 z = 0;
        for (const FString& D : N) { if (z >= 3) break; std::string T; bool g = false; if (!LiesKp(Heim() / D, T)) continue; const std::string I = K.Ruf("handyInfo", { T }, g); if (!g) continue; const FDateTime Z = IFileManager::Get().GetTimeStamp(*(Heim() / D)); A += std::string(z ? "," : "") + "{\"datei\":\"" + U8(D) + "\",\"zeit\":\"" + U8(FString::Printf(TEXT("%02d.%02d.%d"), Z.GetDay(), Z.GetMonth(), Z.GetYear())) + "\",\"staende\":" + I + "}"; z++; } A += "]"; Gut = true; }
      else if (X.Name == TEXT("HANDY_LADEN") && X.Texte.Num() > 1) { std::string T; Gut = LiesKp(Heim() / FPaths::GetCleanFilename(X.Texte[0]), T); if (Gut) { IFileManager::Get().Copy(*(Stand() + TEXT(".vorher")), *Stand(), true); A = K.Ruf("handyLaden", { T, U8(X.Texte[1]) }, Gut); } }
      else if (X.Name == TEXT("HANDY_SICHERN")) { const std::string T = K.Ruf("handySichern", {}, Gut); if (Gut) { int32 n = FCompression::CompressMemoryBound(NAME_Gzip, (int32)T.size()); TArray<uint8> D; D.SetNumUninitialized(n); Gut = FCompression::CompressMemory(NAME_Gzip, D.GetData(), n, T.data(), (int32)T.size()); D.SetNum(n); const FDateTime Z = FDateTime::Now(); const FString F = FString::Printf(TEXT("Kabinenpredigt-Sicherung-PC-%d-%02d-%02d.kp"), Z.GetYear(), Z.GetMonth(), Z.GetDay()); Gut = Gut && FFileHelper::SaveArrayToFile(D, *(FParse::Param(FCommandLine::Get(), TEXT("KPTest")) ? FPaths::ConvertRelativePathToFull(FPaths::ProjectSavedDir() / TEXT("Staende") / F) : Heim() / F)); A = Gut ? U8(F) : std::string("Schreiben ging nicht"); } }
      else { std::vector<std::string> P; for (const FString& S : X.Texte) P.push_back(U8(S)); A = K.Ruf(TCHAR_TO_ANSI(*X.Name), P, Gut); }
    }
    UE_LOG(LogTemp, Display, TEXT("KP %s: %d, %.0f ms"), *X.Name, Gut ? 1 : 0, (FPlatformTime::Seconds() - T0) * 1000); if (!Gut) { UE_LOG(LogTemp, Error, TEXT("KP %s: %s"), *X.Name, *Un(A).Left(600)); }
    if (X.Danach) AsyncTask(ENamedThreads::GameThread, [D = MoveTemp(X.Danach), Gut, T = Un(A)]() { D(Gut, T); });
  }
  return 0;
}
