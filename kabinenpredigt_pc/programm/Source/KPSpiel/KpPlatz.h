// Das laufende Spiel in 3D: 22 Spieler, Schiedsrichter, Ball, Kamera und Fans. Bewegung kommt aus KpLauf, Szenen aus dem Rechenkern.
#pragma once
#include "CoreMinimal.h"
#include "GameFramework/Actor.h"
#include "KpLauf.h"
#include "KpPlatz.generated.h"
class UPoseableMeshComponent; class UStaticMeshComponent; class UCameraComponent; class UInstancedStaticMeshComponent; class UStaticMesh; class UMaterialInterface; class UMaterialInstanceDynamic; class UTextureRenderTarget2D; class UTexture2D; class UMaterialParameterCollection; class USkeletalMesh; class FJsonObject; class FJsonValue;
UCLASS()
class AKpPlatz : public AActor {
  GENERATED_BODY()
public:
  AKpPlatz(); bool Aufbauen(FString& Fehler); void Spielen(const TSharedPtr<FJsonObject>& Szene); bool Laeuft() const { return bLaeuft; } double Rest() const { return Ende - Zeit; } double Zeit = 0; double SeitTor() const { return Zeit - TorZeit; } bool TorGefallen() const { return TorZeit >= 0 && Zeit > TorZeit; } virtual void Tick(float Dt) override; TFunction<void()> Fertig; float Tempo = 1.f;
private:
  struct FFigurTyp { TArray<FVector> Jp; TArray<uint8> Da; float Huefte = 1, Tiefer = 0; USkeletalMesh* Netz = nullptr; TArray<int32> Knochen; TArray<FTransform> Ruhe; };
  struct FFans { UInstancedStaticMeshComponent* C; bool bGast, bBleibt; UStaticMesh *Ruhe, *Hoch; TMap<FString, UMaterialInterface*> Mat; float Ab; int32 Z = -1; };
  UPROPERTY() TArray<TObjectPtr<UPoseableMeshComponent>> Leute; UPROPERTY() TObjectPtr<UStaticMeshComponent> Ball; UPROPERTY() TObjectPtr<UCameraComponent> Kamera; UPROPERTY() TObjectPtr<UMaterialParameterCollection> Treffer; UPROPERTY() TArray<TObjectPtr<UObject>> Halten;
  TMap<int32, FFigurTyp> Typen; TArray<int32> Wer; TArray<FFans> Fans; KP::Lager Lager; TUniquePtr<KP::Szene> S; KP::Regie Regie; bool bLaeuft = false, bGastTor = false; double Ende = 0, TorZeit = -1, Uhr = 0; FVector AltBall = FVector::ZeroVector; double Roll = 0; int32 AltN = 0; UPROPERTY() TObjectPtr<class USpotLightComponent> Hell; float SonneLux = 1, HellW = 0;
  void Anziehen(const TSharedPtr<FJsonObject>& J); void Schmuecken(const TArray<TSharedPtr<FJsonValue>>& Kl); FString Schmuck; void Fahnen(const TArray<TSharedPtr<FJsonValue>>& Kl); UPROPERTY() TArray<TObjectPtr<UTextureRenderTarget2D>> Tuch; UPROPERTY() TObjectPtr<UMaterialInstanceDynamic> SitzStoff; TSharedPtr<FJsonObject> Kleid; int32 Nachmalen = 0; UTexture2D* Malen(int32 B, int32 H, TFunctionRef<FColor(int32, int32)> F, bool bHart); void Schreiben(class UCanvas* C, float x, float y, const FString& Text, const TCHAR* Art, float Px, const FLinearColor& F, float MaxB, float SY); UPROPERTY() TArray<TObjectPtr<UTextureRenderTarget2D>> Hemden; UPROPERTY() TArray<TObjectPtr<UMaterialInstanceDynamic>> Stoffe; UPROPERTY() TMap<FString, TObjectPtr<UTexture2D>> Einfarbig; TArray<FString> Traegt; struct FZeichen { float x, y, w, h, ox, oy, vor, s; }; TMap<FString, FZeichen> Zeichen; UPROPERTY() TObjectPtr<UTexture2D> SchriftBild;
  void Haltung(int32 i); void FansStellen(double SeitTor); USkeletalMesh* Finde(int32 Nr); UPROPERTY() TArray<TObjectPtr<USkeletalMesh>> Netze;
};
