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
  // Im laufenden Spiel zaehlt fluessige Bewegung: 85 Prozent Aufloesung, TSR rechnet auf volle Groesse hoch, Tiefenunschaerfe mit weniger Ringen. Filme laufen in voller Guete (gemessen 26 bis 44 Bilder mit allem)
  if (GEngine && !FParse::Param(FCommandLine::Get(), TEXT("KPFilm"))) for (const TCHAR* Z : { TEXT("sg.GlobalIlluminationQuality 2"), TEXT("sg.ReflectionQuality 2"), TEXT("r.VolumetricCloud 0"), TEXT("r.SkinCache.Mode 0"), TEXT("r.ScreenPercentage 85"), TEXT("r.TSR.History.ScreenPercentage 100"), TEXT("r.DOF.Gather.RingCount 3"), TEXT("r.DOF.Kernel.MaxBackgroundRadius 0.014"), TEXT("r.DOF.Kernel.MaxForegroundRadius 0.012"), TEXT("r.DOF.Scatter.BackgroundCompositing 1"), TEXT("r.DOF.Scatter.ForegroundCompositing 0"), TEXT("r.DOF.Recombine.Quality 1") }) GEngine->Exec(GetWorld(), Z);
  if (GEngine) GEngine->SetMaxFPS(60);   // Menue: die Grafikkarte darf sich ausruhen
}
void AKpSpielmodus::Tick(float Dt) { Super::Tick(Dt); static const bool bFilm = FParse::Param(FCommandLine::Get(), TEXT("KPFilm")); if (bTest && O.IsValid()) { if (bFilm) O->Filmen(); else O->Pruefen(Dt); } }
void AKpSpielmodus::EndPlay(const EEndPlayReason::Type R) { if (O.IsValid()) { if (UGameViewportClient* V = GetWorld()->GetGameViewport()) V->RemoveViewportWidgetContent(O.ToSharedRef()); O.Reset(); } Super::EndPlay(R); }
