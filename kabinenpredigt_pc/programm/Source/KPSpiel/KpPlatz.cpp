#include "KpPlatz.h"
#include "KpKern.h"
#include "AssetRegistry/AssetRegistryModule.h"
#include "Camera/CameraComponent.h"
#include "Components/DirectionalLightComponent.h"
#include "Components/InstancedStaticMeshComponent.h"
#include "Components/PoseableMeshComponent.h"
#include "Components/SkyLightComponent.h"
#include "Components/StaticMeshComponent.h"
#include "Dom/JsonObject.h"
#include "Engine/DirectionalLight.h"
#include "Engine/SkeletalMesh.h"
#include "Engine/SkinnedAssetCommon.h"
#include "Engine/SkyLight.h"
#include "Engine/StaticMesh.h"
#include "Engine/StaticMeshActor.h"
#include "EngineUtils.h"
#include "Kismet/KismetMaterialLibrary.h"
#include "Kismet/KismetMathLibrary.h"
#include "Materials/MaterialInterface.h"
#include "Materials/MaterialParameterCollection.h"
#include "Misc/FileHelper.h"
#include <limits>
static FVector Wo(double X, double H, double Q) { return FVector(X * 100, Q * 100, H * 100); }          // Meter: laengs, hoch, quer
static FQuat Dreh(const KP::Q4& Q) { return FQuat(-Q.x, -Q.z, -Q.y, Q.w); }                              // rechte Hand, y oben -> linke Hand, z oben
AKpPlatz::AKpPlatz() { PrimaryActorTick.bCanEverTick = true; RootComponent = CreateDefaultSubobject<USceneComponent>(TEXT("Wurzel")); Kamera = CreateDefaultSubobject<UCameraComponent>(TEXT("Kamera")); Kamera->SetupAttachment(RootComponent); Kamera->bConstrainAspectRatio = false; Ball = CreateDefaultSubobject<UStaticMeshComponent>(TEXT("Ball")); Ball->SetupAttachment(RootComponent); }
USkeletalMesh* AKpPlatz::Finde(int32 Nr) {   // neueste Fassung der Figur: L68_45 schlaegt L67_45
  static TArray<FAssetData> Alle; if (!Alle.Num()) { FAssetRegistryModule& M = FModuleManager::LoadModuleChecked<FAssetRegistryModule>("AssetRegistry"); M.Get().ScanPathsSynchronous({ TEXT("/Game/Kabinenpredigt/R5") }, true); FARFilter F; F.PackagePaths.Add(TEXT("/Game/Kabinenpredigt/R5")); F.bRecursivePaths = true; F.ClassPaths.Add(USkeletalMesh::StaticClass()->GetClassPathName()); M.Get().GetAssets(F, Alle); UE_LOG(LogTemp, Display, TEXT("KP Figuren gefunden: %d"), Alle.Num()); }
  const FAssetData* B = nullptr; int32 V = -1; for (const FAssetData& A : Alle) { const FString P = A.PackagePath.ToString(); const int32 i = P.Find(TEXT("/L"), ESearchCase::CaseSensitive); if (i == INDEX_NONE) continue; FString L, R; if (!P.Mid(i + 2).Split(TEXT("_"), &L, &R)) continue; int32 u; if (R.FindChar(TEXT('/'), u)) R.LeftInline(u); if (!L.IsNumeric() || R != FString::FromInt(Nr)) continue; const int32 n = FCString::Atoi(*L); if (n > V) { V = n; B = &A; } }
  if (B) UE_LOG(LogTemp, Display, TEXT("KP Figur %d: %s"), Nr, *B->GetObjectPathString()); return B ? Cast<USkeletalMesh>(B->GetAsset()) : nullptr;
}
bool AKpPlatz::Aufbauen(FString& Fehler) {
  TArray<uint8> D; if (!FFileHelper::LoadFileToArray(D, *(FKpKern::Ordner() / TEXT("kp_bewegung.bin"))) || !Lager.laden(D.GetData(), D.Num())) { Fehler = TEXT("Bewegungen fehlen"); return false; }
  TArray<uint8> K; if (!FFileHelper::LoadFileToArray(K, *(FKpKern::Ordner() / TEXT("kp_koerper.bin")))) { Fehler = TEXT("Koerper fehlen"); return false; } const uint8* p = K.GetData() + 4; auto I = [&p]() { int32 i; FMemory::Memcpy(&i, p, 4); p += 4; return i; }; auto Fl = [&p]() { float f; FMemory::Memcpy(&f, p, 4); p += 4; return f; }; const int32 n = I(), B = I(); if (B != Lager.B) { Fehler = TEXT("Knochenzahl"); return false; }
  for (int32 a = 0; a < n; a++) { const int32 Nr = I(); FFigurTyp& T = Typen.Add(Nr); T.Huefte = Fl(); T.Tiefer = Fl(); for (int32 b = 0; b < B; b++) { const float x = Fl(), y = Fl(), z = Fl(); T.Jp.Add(FVector(x, y, z)); } T.Da.Append(p, B); p += B; }
  const int32 He[4] = { 45, 39, 47, 33 }, Ga[4] = { 211, 219, 222, 221 }, NH[11] = { 1, 2, 4, 5, 3, 6, 8, 10, 7, 9, 11 };
  for (int32 i = 0; i < 23; i++) {
    const int32 Nr = i == 22 ? 900 : i == 0 || i == 11 ? 201 : i < 11 ? He[i % 4] : Ga[i % 4]; Wer.Add(Nr); FFigurTyp& T = Typen[Nr];
    if (!T.Netz) { T.Netz = Finde(Nr); if (!T.Netz) { Fehler = FString::Printf(TEXT("Figur %d fehlt"), Nr); return false; } Netze.Add(T.Netz); const FReferenceSkeleton& R = T.Netz->GetRefSkeleton(); TArray<FTransform> G; for (int32 b = 0; b < R.GetNum(); b++) { const int32 e = R.GetParentIndex(b); G.Add(e < 0 ? R.GetRefBonePose()[b] : R.GetRefBonePose()[b] * G[e]); }
      T.Ruhe = G; for (int32 b = 0; b < B; b++) T.Knochen.Add(Lager.nm[b].empty() ? INDEX_NONE : R.FindBoneIndex(FName(UTF8_TO_TCHAR(Lager.nm[b].c_str()))));
      const int32 pe = T.Knochen[Lager.PEL]; if (pe != INDEX_NONE) { const FVector S0 = Wo(T.Jp[Lager.PEL].X, T.Jp[Lager.PEL].Y, T.Jp[Lager.PEL].Z), I0 = G[pe].GetLocation(); UE_LOG(LogTemp, Display, TEXT("KP Figur %d: %d Knochen, Huefte soll %s ist %s, Drehung %s, Vater %d"), Nr, R.GetNum(), *S0.ToString(), *I0.ToString(), *G[pe].Rotator().ToString(), R.GetParentIndex(pe)); } }
    UPoseableMeshComponent* C = NewObject<UPoseableMeshComponent>(this); C->SetupAttachment(RootComponent); C->SetSkinnedAssetAndUpdate(T.Netz); C->RegisterComponent(); C->SetBoundsScale(3.f); C->SetCollisionEnabled(ECollisionEnabled::NoCollision); Leute.Add(C);
    if (i < 22) if (UMaterialInterface* M = LoadObject<UMaterialInterface>(nullptr, *FString::Printf(TEXT("/Game/Kabinenpredigt/R4/Mat/I_T6_%s%d"), i < 11 ? TEXT("H") : TEXT("G"), NH[i % 11]))) { const TArray<FSkeletalMaterial>& L = T.Netz->GetMaterials(); for (int32 m = 0; m < L.Num(); m++) if (L[m].MaterialSlotName.ToString().Contains(TEXT("M_Trikot_"))) C->SetMaterial(m, M); }
  }
  Ball->SetStaticMesh(LoadObject<UStaticMesh>(nullptr, TEXT("/Engine/BasicShapes/Sphere"))); Ball->SetWorldScale3D(FVector(.22)); Ball->SetCollisionEnabled(ECollisionEnabled::NoCollision); if (UMaterialInterface* M = LoadObject<UMaterialInterface>(nullptr, TEXT("/Game/Kabinenpredigt/R3/Mat/KP_Ball"))) Ball->SetMaterial(0, M);
  Treffer = LoadObject<UMaterialParameterCollection>(nullptr, TEXT("/Game/Kabinenpredigt/R4/Mat/PK_Tor"));
  // Licht, Tornetze, Fans
  bool bNetz3 = true; for (const TCHAR* N : { TEXT("Netz2_Links"), TEXT("Netz2_Rechts"), TEXT("Schleier_Links"), TEXT("Schleier_Rechts") }) { UStaticMesh* M = LoadObject<UStaticMesh>(nullptr, *FString::Printf(TEXT("/Game/Kabinenpredigt/R4/Netz3/%s"), N), nullptr, LOAD_NoWarn | LOAD_Quiet); if (!M) { bNetz3 = false; continue; } AStaticMeshActor* A = GetWorld()->SpawnActor<AStaticMeshActor>(); A->SetMobility(EComponentMobility::Movable); A->GetStaticMeshComponent()->SetStaticMesh(M); if (FString(N).StartsWith(TEXT("Schleier"))) A->GetStaticMeshComponent()->SetCastShadow(false); }
  FAssetRegistryModule& AR = FModuleManager::LoadModuleChecked<FAssetRegistryModule>("AssetRegistry"); AR.Get().ScanPathsSynchronous({ TEXT("/Game/Kabinenpredigt/R4/Fans2") }, true); TArray<FAssetData> FA; { FARFilter F; F.PackagePaths.Add(TEXT("/Game/Kabinenpredigt/R4/Fans2")); F.bRecursivePaths = true; F.ClassPaths.Add(UStaticMesh::StaticClass()->GetClassPathName()); AR.Get().GetAssets(F, FA); }
  TMap<int32, UStaticMesh*> FN; for (const FAssetData& A : FA) { const FString N = A.AssetName.ToString(); const int32 i = N.Find(TEXT("Fan_")); if (i != INDEX_NONE) if (UStaticMesh* M = Cast<UStaticMesh>(A.GetAsset())) { FN.Add(FCString::Atoi(*N.Mid(i + 4, 2)), M); Halten.Add(M); } }
  const float Ab[8] = { .25f, .9f, .45f, 1.3f, .6f, .35f, 1.1f, .75f }; TArray<TPair<FString, AActor*>> FL;
  for (TActorIterator<AActor> It(GetWorld()); It; ++It) {
    if (auto* L = Cast<ADirectionalLight>(*It)) { FRotator R = L->GetActorRotation(); L->SetMobility(EComponentMobility::Movable); R.Pitch = FMath::Min(R.Pitch, -58.); L->SetActorRotation(R); } else if (auto* H = Cast<ASkyLight>(*It)) H->GetLightComponent()->SetIntensity(H->GetLightComponent()->Intensity * 1.7f);
#if WITH_EDITOR
    const FString N = It->GetActorLabel();
#else
    const FString N = It->Tags.Num() ? It->Tags[0].ToString() : FString();
#endif
    if (N.StartsWith(TEXT("Fans_"))) FL.Add({ N, *It }); else if ((bNetz3 && N.StartsWith(TEXT("Netz2"))) || N.StartsWith(TEXT("LIVE_")) || N.StartsWith(TEXT("Anim_"))) It->SetActorHiddenInGame(true);
  }
  FL.Sort([](const TPair<FString, AActor*>& A, const TPair<FString, AActor*>& C) { return A.Key < C.Key; }); int32 q = 0;
  for (auto& X : FL) { TArray<FString> T; X.Key.ParseIntoArray(T, TEXT("_")); auto* C = X.Value->FindComponentByClass<UInstancedStaticMeshComponent>(); if (T.Num() < 3 || !C || !C->GetStaticMesh()) continue; const int32 Nr = FCString::Atoi(*T[1]), r = Nr / 8 * 8, e = Nr % 8; FFans F; F.C = C; F.bGast = T[2] != TEXT("0"); F.bBleibt = e == 7; F.Ruhe = FN.FindRef(r + (e == 1 ? 4 : e == 2 ? 5 : e == 3 ? 6 : e)); F.Hoch = FN.FindRef(r + (e == 4 || e == 0 ? 1 : e == 5 ? 2 : e == 6 ? 3 : e)); F.Ab = Ab[q++ % 8];
    const TArray<FStaticMaterial>& M = C->GetStaticMesh()->GetStaticMaterials(); for (int32 m = 0; m < M.Num(); m++) { FString N = M[m].MaterialSlotName.ToString(), R; if (N.Split(TEXT("F_"), nullptr, &R, ESearchCase::CaseSensitive, ESearchDir::FromEnd)) F.Mat.Add(R, C->GetMaterial(m)); } Fans.Add(F); }
  UE_LOG(LogTemp, Display, TEXT("KP Platz steht: %d Leute, %d Fangruppen, %d Fannetze, Tornetz %d"), Leute.Num(), Fans.Num(), FN.Num(), bNetz3 ? 1 : 0); return true;
}
void AKpPlatz::FansStellen(double t) {
  for (FFans& F : Fans) { const int32 Z = t > F.Ab && F.bGast == bGastTor && !F.bBleibt ? 1 : 0; UStaticMesh* M = Z ? F.Hoch : F.Ruhe; if (Z == F.Z || !M) continue; F.Z = Z; F.C->SetStaticMesh(M); const TArray<FStaticMaterial>& L = M->GetStaticMaterials(); for (int32 m = 0; m < L.Num(); m++) { FString R; if (L[m].MaterialSlotName.ToString().Split(TEXT("F_"), nullptr, &R, ESearchCase::CaseSensitive, ESearchDir::FromEnd)) if (UMaterialInterface** X = F.Mat.Find(R)) F.C->SetMaterial(m, *X); } }
}
void AKpPlatz::Spielen(const TSharedPtr<FJsonObject>& J) {
  const TArray<TSharedPtr<FJsonValue>>*L = nullptr, *A = nullptr; if (!J.IsValid() || !J->TryGetArrayField(TEXT("b"), L) || L->Num() < 12) { if (Fertig) Fertig(); return; } S = MakeUnique<KP::Szene>(Lager, 22, 11, 0.); std::vector<std::vector<KP::V2>> P(23); const double NaN = std::numeric_limits<double>::quiet_NaN();
  for (auto& V : *L) { auto& Z = V->AsArray(); auto N = [&Z, NaN](int32 i) { return Z[i]->IsNull() ? NaN : Z[i]->AsNumber(); }; S->ball.P.push_back({ N(1) - 52.5, N(0) - 34 }); S->hoehe.push_back(N(2)); S->besitz.push_back((int)N(5)); P[22].push_back({ N(4) - 52.5, N(3) - 34 }); for (int32 k = 0; k < 22; k++) P[k].push_back({ N(7 + 2 * k) - 52.5, N(6 + 2 * k) - 34 }); }
  int32 Tor = -1, Sch = -1; J->TryGetNumberField(TEXT("tor"), Tor); J->TryGetNumberField(TEXT("sch"), Sch); KP::Jubel Ju; const bool bTor = Tor > 5 && Sch >= 0 && !std::isnan(P[Sch][Tor].x) && L->Num() > Tor + 40; std::vector<std::pair<int, KP::Plan>> Ak;
  if (bTor) { std::vector<std::vector<KP::V2>> Q(P.begin(), P.begin() + 22); Ju = KP::nachTor(Q, Tor, Sch, 22, 11, Lager.wege); for (int32 k = 0; k < 22; k++) P[k] = Q[k]; Ju.treffer = KP::netzBall(S->ball.P, S->hoehe, Tor, Ju.punkt); }
  for (int32 k = 0; k < 23; k++) { if (k < 22) KP::glatt(P[k]); S->weg[k].P = P[k]; }
  if (J->TryGetArrayField(TEXT("akt"), A)) for (auto& V : *A) { auto& Z = V->AsArray(); KP::Plan p; p.t = Z[0]->AsNumber(); if (bTor && p.t >= Tor * .2 + .3) continue; p.art = TCHAR_TO_UTF8(*Z[2]->AsString()); p.ri = Z[3]->AsNumber(); p.hatRi = true; if (p.art == "parade") p.w.push_back(p.ri); for (auto& W : Z[4]->AsArray()) p.w.push_back(W->AsNumber()); Ak.push_back({ (int)Z[1]->AsNumber(), p }); }
  if (bTor) { for (auto& X : Ju.akt) Ak.push_back(X); S->jubeln(Ju); } S->plaene(Ak); TorZeit = bTor ? Tor * .2 : -1; bGastTor = Sch >= 11; Regie = KP::Regie(); if (bTor) { Regie.tor = TorZeit; Regie.sch = Sch; } Ende = (L->Num() - 2) * .2; Uhr = 0; for (int32 i = 0; i < 55; i++) { S->takt(1 / 30., Uhr); Uhr += 1 / 30.; } Zeit = Uhr; bLaeuft = true; AltBall = FVector::ZeroVector; FansStellen(-1);
}
void AKpPlatz::Haltung(int32 i) {
  const KP::Figur& F = S->F[i]; UPoseableMeshComponent* C = Leute[i]; C->SetVisibility(F.da); if (!F.da) return; const FFigurTyp& T = Typen[Wer[i]]; C->SetRelativeLocationAndRotation(Wo(F.ort.x, 0, F.ort.z), FRotator(0, -FMath::RadiansToDegrees(F.blick), 0));
  TArray<FVector, TInlineAllocator<80>> P; P.SetNumZeroed(Lager.B); const KP::V3 h = F.J[Lager.PEL]; P[Lager.PEL] = FVector(h.x, h.y * T.Huefte, h.z); auto Rot = [](const KP::Q4& q, const FVector& v) { const FVector u(q.x, q.y, q.z), t = 2 * FVector::CrossProduct(u, v); return v + q.w * t + FVector::CrossProduct(u, t); };
  for (int b : Lager.unter) { const int e = Lager.pa[b]; if (e >= 0) P[b] = P[e] + Rot(F.Q[e], T.Jp[b] - T.Jp[e]); }
  for (int32 b = 0; b < Lager.B; b++) { const int32 k = T.Knochen[b]; if (k == INDEX_NONE || !C->BoneSpaceTransforms.IsValidIndex(k)) continue; const int32 e = T.Netz->GetRefSkeleton().GetParentIndex(k); const FTransform Z(Dreh(F.Q[b]) * T.Ruhe[k].GetRotation(), Wo(P[b].X, P[b].Y - T.Tiefer, P[b].Z), T.Ruhe[k].GetScale3D()); C->BoneSpaceTransforms[k] = e < 0 ? Z : Z.GetRelativeTransform(T.Ruhe[e]); } C->MarkRefreshTransformDirty();
}
void AKpPlatz::Tick(float Dt) {
  Super::Tick(Dt); if (!bLaeuft || !S) return; const double D = FMath::Min(Dt, .1f) * Tempo; Zeit += D; const double T0 = FPlatformTime::Seconds(); S->takt(FMath::Max(D, 1e-4), Zeit); static double Sum = 0; static int32 Nz = 0; for (int32 i = 0; i < 23; i++) Haltung(i); Sum += FPlatformTime::Seconds() - T0; if (++Nz == 600) { UE_LOG(LogTemp, Display, TEXT("KP Bewegung: %.2f ms je Bild"), Sum / Nz * 1000); Nz = 0; Sum = 0; }
  const FVector B = Wo(S->ballOrt.x, .11 + S->ballHoehe, S->ballOrt.z); if (AltBall.IsZero()) AltBall = B; const FVector V = B - AltBall; AltBall = B; const double w = V.Size2D(); if (w > .01) { const FVector Achse(-V.Y, V.X, 0); Ball->AddWorldRotation(FQuat(Achse.GetSafeNormal(), w / 11.)); } Ball->SetWorldLocation(B);
  KP::V3 von, nach; double wi; Regie.takt(D, Zeit, S->ballOrt, S->F, von, nach, wi); const FVector Vo = Wo(von.x, von.y, von.z), Na = Wo(nach.x, nach.y, nach.z); Kamera->SetWorldLocationAndRotation(Vo, (Na - Vo).Rotation()); Kamera->SetFieldOfView(wi); if (TorZeit >= 0) FansStellen(Zeit - TorZeit);
  if (Treffer) { const KP::V3& P = S->jubel.punkt; const FVector X = Wo(P.x, P.y, P.z); UKismetMaterialLibrary::SetVectorParameterValue(this, Treffer, TEXT("Treffer"), FLinearColor(X.X, X.Y, X.Z, TorZeit >= 0 ? KP::beule(Zeit, S->jubel.treffer) : 0)); }
  if (Zeit >= Ende) { bLaeuft = false; if (Fertig) Fertig(); }
}
