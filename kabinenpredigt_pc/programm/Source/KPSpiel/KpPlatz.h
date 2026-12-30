// Das laufende Spiel in 3D: 22 Spieler, Schiedsrichter, Ball, Kamera und Fans. Bewegung kommt aus KpLauf, Szenen aus dem Rechenkern.
#pragma once
#include "CoreMinimal.h"
#include "GameFramework/Actor.h"
#include "KpLauf.h"
#include "KpPlatz.generated.h"
class UPoseableMeshComponent; class UStaticMeshComponent; class UCameraComponent; class UInstancedStaticMeshComponent; class UStaticMesh; class UMaterialInterface; class UMaterialParameterCollection; class USkeletalMesh; class FJsonObject;
UCLASS()
class AKpPlatz : public AActor {
  GENERATED_BODY()
public:
  AKpPlatz(); bool Aufbauen(FString& Fehler); void Spielen(const TSharedPtr<FJsonObject>& Szene); bool Laeuft() const { return bLaeuft; } double Rest() const { return Ende - Zeit; } double Zeit = 0; bool TorGefallen() const { return TorZeit >= 0 && Zeit > TorZeit; } virtual void Tick(float Dt) override; TFunction<void()> Fertig; float Tempo = 1.f;
private:
  struct FFigurTyp { TArray<FVector> Jp; TArray<uint8> Da; float Huefte = 1, Tiefer = 0; USkeletalMesh* Netz = nullptr; TArray<int32> Knochen; TArray<FTransform> Ruhe; };
  struct FFans { UInstancedStaticMeshComponent* C; bool bGast, bBleibt; UStaticMesh *Ruhe, *Hoch; TMap<FString, UMaterialInterface*> Mat; float Ab; int32 Z = -1; };
  UPROPERTY() TArray<TObjectPtr<UPoseableMeshComponent>> Leute; UPROPERTY() TObjectPtr<UStaticMeshComponent> Ball; UPROPERTY() TObjectPtr<UCameraComponent> Kamera; UPROPERTY() TObjectPtr<UMaterialParameterCollection> Treffer; UPROPERTY() TArray<TObjectPtr<UObject>> Halten;
  TMap<int32, FFigurTyp> Typen; TArray<int32> Wer; TArray<FFans> Fans; KP::Lager Lager; TUniquePtr<KP::Szene> S; KP::Regie Regie; bool bLaeuft = false, bGastTor = false; double Ende = 0, TorZeit = -1, Uhr = 0; FVector AltBall = FVector::ZeroVector; double Roll = 0;
  void Haltung(int32 i); void FansStellen(double SeitTor); USkeletalMesh* Finde(int32 Nr); UPROPERTY() TArray<TObjectPtr<USkeletalMesh>> Netze;
};
