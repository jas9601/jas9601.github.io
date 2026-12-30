#pragma once
#include "CoreMinimal.h"
#include "GameFramework/GameModeBase.h"
#include "KpSpielmodus.generated.h"
class SKpOberflaeche;
UCLASS()
class AKpSpielmodus : public AGameModeBase {
  GENERATED_BODY()
public:
  AKpSpielmodus(); virtual void BeginPlay() override; virtual void Tick(float Dt) override; virtual void EndPlay(const EEndPlayReason::Type R) override;
private:
  TSharedPtr<SKpOberflaeche> O; bool bTest = false;
};
