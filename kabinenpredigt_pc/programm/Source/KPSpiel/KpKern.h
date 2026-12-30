// Rechenkern in einem eigenen Faden: die Oberflaeche wartet nie
#pragma once
#include "CoreMinimal.h"
#include "HAL/Runnable.h"
#include "Containers/Queue.h"
class FKpKern : public FRunnable {
public:
  FKpKern(); virtual ~FKpKern();
  void Ruf(const char* Name, TArray<FString> Texte, TFunction<void(bool, const FString&)> Danach);   // Danach laeuft wieder im Spielfaden
  virtual uint32 Run() override; virtual void Stop() override;
  static FString Ordner(); static FString Stand();
private:
  struct FBitte { FString Name; TArray<FString> Texte; TFunction<void(bool, const FString&)> Danach; };
  TQueue<FBitte, EQueueMode::Mpsc> Bitten; FEvent* Wecker; FRunnableThread* Faden; std::atomic<bool> Aus{false};
};
