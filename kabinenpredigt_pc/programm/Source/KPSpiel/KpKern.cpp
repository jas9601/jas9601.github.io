#include "KpKern.h"
#include "KpKernRoh.h"
#include "HAL/RunnableThread.h"
#include "HAL/Event.h"
#include "HAL/PlatformProcess.h"
#include "Misc/Paths.h"
#include "Misc/FileHelper.h"
#include "HAL/FileManager.h"
#include "Async/Async.h"
FString FKpKern::Ordner() { return FPaths::ConvertRelativePathToFull(FPaths::ProjectDir() / TEXT("Kern")); }
FString FKpKern::Stand() { return FPaths::ConvertRelativePathToFull(FPaths::ProjectSavedDir() / TEXT("Staende/pc.json")); }
FKpKern::FKpKern() { Wecker = FPlatformProcess::GetSynchEventFromPool(); Faden = FRunnableThread::Create(this, TEXT("KpKern"), 64 * 1024 * 1024, TPri_Normal); }
FKpKern::~FKpKern() { Stop(); if (Faden) { Faden->WaitForCompletion(); delete Faden; } FPlatformProcess::ReturnSynchEventToPool(Wecker); }
void FKpKern::Stop() { Aus = true; Wecker->Trigger(); }
void FKpKern::Ruf(const char* Name, TArray<FString> Texte, TFunction<void(bool, const FString&)> Danach) { Bitten.Enqueue(FBitte{ FString(ANSI_TO_TCHAR(Name)), MoveTemp(Texte), MoveTemp(Danach) }); Wecker->Trigger(); }
static std::string U8(const FString& S) { FTCHARToUTF8 C(*S); return std::string(C.Get(), C.Length()); }
static FString Un(const std::string& S) { FUTF8ToTCHAR C(S.c_str(), (int32)S.size()); return FString(C.Length(), C.Get()); }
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
      else { std::vector<std::string> P; for (const FString& S : X.Texte) P.push_back(U8(S)); A = K.Ruf(TCHAR_TO_ANSI(*X.Name), P, Gut); }
    }
    UE_LOG(LogTemp, Display, TEXT("KP %s: %d, %.0f ms"), *X.Name, Gut ? 1 : 0, (FPlatformTime::Seconds() - T0) * 1000); if (!Gut) { UE_LOG(LogTemp, Error, TEXT("KP %s: %s"), *X.Name, *Un(A).Left(600)); }
    if (X.Danach) AsyncTask(ENamedThreads::GameThread, [D = MoveTemp(X.Danach), Gut, T = Un(A)]() { D(Gut, T); });
  }
  return 0;
}
