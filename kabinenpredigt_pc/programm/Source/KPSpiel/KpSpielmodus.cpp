#include "KpSpielmodus.h"
#include "SKpOberflaeche.h"
#include "Engine/Engine.h"
#include "Engine/World.h"
#include "Engine/GameViewportClient.h"
#include "GameFramework/PlayerController.h"
#include "Widgets/SWeakWidget.h"
AKpSpielmodus::AKpSpielmodus() { PrimaryActorTick.bCanEverTick = true; DefaultPawnClass = nullptr; }
void AKpSpielmodus::BeginPlay() {
  Super::BeginPlay(); bTest = FParse::Param(FCommandLine::Get(), TEXT("KPTest"));
  if (UGameViewportClient* V = GetWorld()->GetGameViewport()) { V->bDisableWorldRendering = true; SAssignNew(O, SKpOberflaeche).Welt(GetWorld()); V->AddViewportWidgetContent(O.ToSharedRef(), 10); }
  if (APlayerController* P = GetWorld()->GetFirstPlayerController()) { P->bShowMouseCursor = true; FInputModeUIOnly M; M.SetWidgetToFocus(O); P->SetInputMode(M); }
  if (GEngine) GEngine->SetMaxFPS(60);   // Menue: die Grafikkarte darf sich ausruhen
}
void AKpSpielmodus::Tick(float Dt) { Super::Tick(Dt); static const bool bFilm = FParse::Param(FCommandLine::Get(), TEXT("KPFilm")); if (bTest && O.IsValid()) { if (bFilm) O->Filmen(); else O->Pruefen(Dt); } }
void AKpSpielmodus::EndPlay(const EEndPlayReason::Type R) { if (O.IsValid()) { if (UGameViewportClient* V = GetWorld()->GetGameViewport()) V->RemoveViewportWidgetContent(O.ToSharedRef()); O.Reset(); } Super::EndPlay(R); }
