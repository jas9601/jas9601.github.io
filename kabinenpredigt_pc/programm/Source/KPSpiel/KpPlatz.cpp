#include "KpPlatz.h"
#include "KpKern.h"
#include "AssetRegistry/AssetRegistryModule.h"
#include "Camera/CameraComponent.h"
#include "Components/DirectionalLightComponent.h"
#include "Components/InstancedStaticMeshComponent.h"
#include "Components/PoseableMeshComponent.h"
#include "Components/SkyLightComponent.h"
#include "Components/SpotLightComponent.h"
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
#include "Materials/MaterialInstanceDynamic.h"
#include "Engine/TextureRenderTarget2D.h"
#include "Engine/Texture2D.h"
#include "Engine/Canvas.h"
#include "CanvasItem.h"
#include "CanvasTypes.h"
#include "Kismet/KismetRenderingLibrary.h"
#include "ImageUtils.h"
#include "Serialization/JsonReader.h"
#include "Serialization/JsonSerializer.h"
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
  // Aufhelllicht fuer Nahaufnahmen im Schatten: trifft nur die Spieler (Lichtkanal 1), ohne Schatten
  for (TActorIterator<ADirectionalLight> It(GetWorld()); It; ++It) if (auto* So = Cast<UDirectionalLightComponent>(It->GetLightComponent())) { SonneLux = FMath::Max(SonneLux, So->Intensity); } UE_LOG(LogTemp, Display, TEXT("KP Sonne: %.1f"), SonneLux);
  Hell = NewObject<USpotLightComponent>(this); Hell->SetupAttachment(Kamera); Hell->SetMobility(EComponentMobility::Movable); Hell->SetRelativeLocation(FVector(0, 0, 60)); Hell->bUseInverseSquaredFalloff = false; Hell->LightFalloffExponent = .01f; Hell->SetIntensityUnits(ELightUnits::Unitless); Hell->SetIntensity(0); Hell->SetAttenuationRadius(6000); Hell->SetInnerConeAngle(20); Hell->SetOuterConeAngle(34); Hell->SetCastShadows(false); Hell->SetSpecularScale(.3f); Hell->SetLightColor(FLinearColor(1.f, .96f, .9f)); Hell->SetLightingChannels(false, true, false); Hell->RegisterComponent(); for (auto& C : Leute) C->SetLightingChannels(true, true, false);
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
// Trikots malt das Programm selbst: linke Haelfte Brust, rechte Haelfte Ruecken, 1,08 m breit und 0,78 m hoch. Farben, Name und Nummer kommen aus dem Rechenkern
static FLinearColor Fh(const FString& H) { return FLinearColor::FromSRGBColor(FColor::FromHex(H)); }
void AKpPlatz::Schreiben(UCanvas* C, float x, float y, const FString& S, const TCHAR* Art, float Px, const FLinearColor& F, float MaxB, float SY) {
  // Buchstaben kommen aus einer eigenen Vorlage (schrift.png), weil Unreal Schrift nicht zuverlaessig auf Texturen malt. '#5' sind die grossen Ziffern
  if (S.IsEmpty()) return; if (!SchriftBild) { SchriftBild = FImageUtils::ImportFileAsTexture2D(FKpKern::Ordner() / TEXT("bild/schrift.png")); FString J; TSharedPtr<FJsonObject> O; if (FFileHelper::LoadFileToString(J, *(FKpKern::Ordner() / TEXT("bild/schrift.json")))) FJsonSerializer::Deserialize(TJsonReaderFactory<>::Create(J), O); if (O.IsValid()) for (auto& X : O->Values) { auto& A = X.Value->AsArray(); Zeichen.Add(FString(*X.Key), { (float)A[0]->AsNumber(), (float)A[1]->AsNumber(), (float)A[2]->AsNumber(), (float)A[3]->AsNumber(), (float)A[4]->AsNumber(), (float)A[5]->AsNumber(), (float)A[6]->AsNumber(), (float)A[7]->AsNumber() }); } UE_LOG(LogTemp, Display, TEXT("KP Schriftzeichen: %d"), Zeichen.Num()); }
  if (!SchriftBild || !SchriftBild->GetResource()) return; TArray<const FZeichen*> Z; float Br = 0; for (int32 q = 0; q < S.Len(); q++) { const FString K = S.Mid(q, 1); const FZeichen* G = Px > 200 ? Zeichen.Find(TEXT("#") + K) : nullptr; if (!G) G = Zeichen.Find(K); if (!G) G = Zeichen.Find(TEXT("-")); if (G) { Z.Add(G); Br += G->vor * Px; } }
  if (Br > MaxB) { Px *= MaxB / Br; Br = MaxB; } float u = x - Br / 2; const float g = y + Px * .35f * SY, TW = SchriftBild->GetSizeX(), TH = SchriftBild->GetSizeY();   // Grossbuchstaben sind 0,7 hoch
  for (const FZeichen* G : Z) { const float k = Px / G->s; FCanvasTileItem T(FVector2D(u + G->ox * Px, g + G->oy * Px * SY), SchriftBild->GetResource(), FVector2D(G->w * k, G->h * k * SY), FVector2D(G->x / TW, G->y / TH), FVector2D((G->x + G->w) / TW, (G->y + G->h) / TH), F); T.BlendMode = SE_BLEND_Translucent; C->DrawItem(T); u += G->vor * Px; }
}
UTexture2D* AKpPlatz::Malen(int32 B, int32 H, TFunctionRef<FColor(int32, int32)> F, bool bHart) {
  UTexture2D* T = UTexture2D::CreateTransient(B, H, PF_B8G8R8A8); T->SRGB = true; T->Filter = bHart ? TF_Nearest : TF_Bilinear; FColor* D = (FColor*)T->GetPlatformData()->Mips[0].BulkData.Lock(LOCK_READ_WRITE); for (int32 y = 0; y < H; y++) for (int32 x = 0; x < B; x++) D[y * B + x] = F(x, y); T->GetPlatformData()->Mips[0].BulkData.Unlock(); T->UpdateResource(); Halten.Add(T); return T;
}
void AKpPlatz::Fahnen(const TArray<TSharedPtr<FJsonValue>>& Kl) {
  FString G[2], Zw[2], Na[2], Kz[2]; for (int32 t = 0; t < 2; t++) { auto K = Kl[t]->AsObject(); K->TryGetStringField(TEXT("g"), G[t]); K->TryGetStringField(TEXT("z"), Zw[t]); K->TryGetStringField(TEXT("gross"), Na[t]); K->TryGetStringField(TEXT("kz"), Kz[t]); }
  const FString Tx[10] = { TEXT("KURVE LEBT"), TEXT("NUR DER VEREIN"), Kz[0], Na[0], TEXT("IMMER WEITER"), TEXT("BLOCK 7"), TEXT("EIN LEBEN LANG"), TEXT("AUSWÄRTS DABEI"), Na[1], TEXT("REISEKADER") }; if (Tuch.Num() != 10) Tuch.SetNum(10);
  for (int32 k = 0; k < 10; k++) { const int32 t = k > 6 ? 1 : 0; const bool bU = k % 2 == 1; const FLinearColor A = Fh(bU ? Zw[t] : G[t]), B = Fh(bU ? G[t] : Zw[t]); UTextureRenderTarget2D* R = Tuch[k]; if (!R) { R = NewObject<UTextureRenderTarget2D>(this); R->RenderTargetFormat = RTF_RGBA8_SRGB; R->bAutoGenerateMips = true; R->MipsSamplerFilter = TF_Trilinear; R->Filter = TF_Trilinear; R->TargetGamma = 1.f; R->InitAutoFormat(1024, 256); R->UpdateResourceImmediate(true); Tuch[k] = R; }
    UCanvas* C = nullptr; FVector2D Gr; FDrawToRenderTargetContext Kx; UKismetRenderingLibrary::BeginDrawCanvasToRenderTarget(this, R, C, Gr, Kx); if (!C) continue; auto Fl = [C](float x, float y, float w, float h, const FLinearColor& F) { FCanvasTileItem T(FVector2D(x, y), FVector2D(w, h), F); T.BlendMode = SE_BLEND_Opaque; C->DrawItem(T); };
    Fl(0, 0, 1024, 256, A * .82f); Fl(8, 10, 1008, 236, B * .82f); Fl(13, 17, 998, 222, A * .82f); Schreiben(C, 512, 128, Tx[k], TEXT("barlow-condensed-700"), 170, B * .82f, 900, 1.15f); UKismetRenderingLibrary::EndDrawCanvasToRenderTarget(this, Kx); R->UpdateResourceImmediate(false); }
}
// Fans, Schals und Zaunfahnen in den Farben der beiden Vereine
void AKpPlatz::Schmuecken(const TArray<TSharedPtr<FJsonValue>>& Kl) {
  FString G[2], Zw[2], Na[2], Kz[2]; for (int32 t = 0; t < 2; t++) { auto K = Kl[t]->AsObject(); K->TryGetStringField(TEXT("g"), G[t]); K->TryGetStringField(TEXT("z"), Zw[t]); K->TryGetStringField(TEXT("name"), Na[t]); K->TryGetStringField(TEXT("kz"), Kz[t]); } const FString Schl = G[0] + Zw[0] + G[1] + Zw[1] + Na[0] + Na[1]; if (Schl == Schmuck) return; Schmuck = Schl;
  UTexture2D *Pal[2], *Sch[2]; const TCHAR* Alltag[] = { TEXT("141416"), TEXT("23262c"), TEXT("3a3d44"), TEXT("1c2740"), TEXT("5a5e66"), TEXT("c9c9c4"), TEXT("41506b"), TEXT("4a3b2c"), TEXT("7d8590"), TEXT("d8d2c4") };
  for (int32 t = 0; t < 2; t++) { FRandomStream R(17 + t); TArray<FColor> C; for (int32 q = 0; q < 64; q++) { const float w = R.FRand(); FLinearColor L = FLinearColor(FColor::FromHex(w < .38f ? G[t] : w < .52f ? Zw[t] : FString(Alltag[R.RandHelper(10)]))); L *= R.FRandRange(.62f, 1.f); C.Add(L.ToFColor(true)); }
    Pal[t] = Malen(512, 8, [&C](int32 x, int32) { return C[x / 8]; }, true); const FColor A = FColor::FromHex(G[t]), B = FColor::FromHex(Zw[t]); Sch[t] = Malen(64, 256, [A, B](int32, int32 y) { return y / 32 % 2 ? A : B; }, false); }
  for (FFans& F : Fans) { const int32 t = F.bGast ? 1 : 0; for (auto& X : F.Mat) { const bool bJ = X.Key.StartsWith(TEXT("Jacke")), bS = X.Key.StartsWith(TEXT("Schal")); if (!bJ && !bS) continue; UMaterialInstanceDynamic* D = Cast<UMaterialInstanceDynamic>(X.Value); if (!D) { D = UMaterialInstanceDynamic::Create(X.Value, this); Stoffe.Add(D); X.Value = D; } D->SetTextureParameterValue(bJ ? TEXT("Palette") : TEXT("Bild"), bJ ? Pal[t] : Sch[t]); } F.Z = -1; }
  Fahnen(Kl);
  if (UMaterialInterface* Si = LoadObject<UMaterialInterface>(nullptr, TEXT("/Game/Kabinenpredigt/R4/Mat/S_SitzF"), nullptr, LOAD_NoWarn | LOAD_Quiet)) {   // Sitze in der Farbe der Heimmannschaft
    if (!SitzStoff) { SitzStoff = UMaterialInstanceDynamic::Create(Si, this); int32 Ns = 0; for (TActorIterator<AActor> It(GetWorld()); It; ++It) { TArray<UInstancedStaticMeshComponent*> L; It->GetComponents(L); for (auto* C : L) for (int32 m = 0; m < C->GetNumMaterials(); m++) if (UMaterialInterface* M = C->GetMaterial(m)) if (M->GetName() == TEXT("S_Sitz")) { C->SetMaterial(m, SitzStoff); Ns++; } } UE_LOG(LogTemp, Display, TEXT("KP Sitzfelder: %d"), Ns); }
    SitzStoff->SetVectorParameterValue(TEXT("Farbe"), Fh(G[0]) * .8f); }
  int32 Nb = 0; for (TActorIterator<AStaticMeshActor> It(GetWorld()); It; ++It) { UStaticMeshComponent* C = It->GetStaticMeshComponent(); if (!C) continue; for (int32 m = 0; m < C->GetNumMaterials(); m++) { UMaterialInterface* M = C->GetMaterial(m); if (!M) continue; FString N = M->GetName(), L; if (UMaterialInstanceDynamic* D0 = Cast<UMaterialInstanceDynamic>(M)) if (D0->Parent) N = D0->Parent->GetName(); if (!N.Split(TEXT("Banner_"), nullptr, &L, ESearchCase::CaseSensitive, ESearchDir::FromEnd) || !L.IsNumeric()) continue; const int32 k = FCString::Atoi(*L); if (k < 0 || k > 9) continue; UMaterialInstanceDynamic* D = Cast<UMaterialInstanceDynamic>(M); if (!D) { D = UMaterialInstanceDynamic::Create(M, this); Stoffe.Add(D); C->SetMaterial(m, D); } D->SetTextureParameterValue(TEXT("Bild"), Tuch[k]); Nb++; } }
  UE_LOG(LogTemp, Display, TEXT("KP Schmuck: %s gegen %s, %d Zaunfahnen"), *Na[0], *Na[1], Nb);
}
void AKpPlatz::Anziehen(const TSharedPtr<FJsonObject>& J) {
  const TArray<TSharedPtr<FJsonValue>>*Kl = nullptr, *Nr = nullptr; if (!J->TryGetArrayField(TEXT("kleid"), Kl) || Kl->Num() < 5 || !J->TryGetArrayField(TEXT("nr"), Nr) || Nr->Num() < 22) return; const float W = 2048, H = 1024, PX = W / 2.16f, SY = H / .78f / PX;
  Schmuecken(*Kl); auto X = [PX](float x, bool r) { return r ? (.54f - x + 1.08f) * PX : (x + .54f) * PX; }; auto Y = [H](float y) { return (1.58f - y) / .78f * H; }; UTexture* Glatt = LoadObject<UTexture>(nullptr, TEXT("/Engine/EngineMaterials/DefaultNormal"));
  if (Traegt.Num() != 23) { Traegt.Init(FString(), 23); Hemden.SetNum(23); } int32 Neu = 0; const double T0 = FPlatformTime::Seconds();
  for (int32 i = 0; i < 23; i++) {
    const TSharedPtr<FJsonObject> K = (*Kl)[i == 22 ? 4 : i == 0 ? 2 : i == 11 ? 3 : i < 11 ? 0 : 1]->AsObject(); FString Na, Zi; if (i < 22) { auto& A = (*Nr)[i]->AsArray(); Zi = FString::FromInt((int32)A[0]->AsNumber()); Na = A[A.Num() > 2 ? 2 : 1]->AsString(); }
    auto G = [&K](const TCHAR* F) { FString T; K->TryGetStringField(F, T); return T; }; const FString Schl = Na + Zi + G(TEXT("g")) + G(TEXT("z")) + G(TEXT("kz")); if (Traegt[i] == Schl) continue; Traegt[i] = Schl; Neu++;
    if (!Hemden[i]) { UTextureRenderTarget2D* R = NewObject<UTextureRenderTarget2D>(this); R->RenderTargetFormat = RTF_RGBA8_SRGB; R->ClearColor = FLinearColor::White; R->bAutoGenerateMips = true; R->MipsSamplerFilter = TF_Trilinear; R->Filter = TF_Trilinear; R->TargetGamma = 1.f; R->InitAutoFormat((int32)W, (int32)H); R->UpdateResourceImmediate(true); Hemden[i] = R; }
    const FLinearColor Cg = Fh(G(TEXT("g"))), Cm = Fh(G(TEXT("m"))), Cz = Fh(G(TEXT("z"))), Ct = Fh(G(TEXT("t"))); int32 Art = 0; K->TryGetNumberField(TEXT("art"), Art);
    UCanvas* C = nullptr; FVector2D Gr; FDrawToRenderTargetContext Kx; UKismetRenderingLibrary::BeginDrawCanvasToRenderTarget(this, Hemden[i], C, Gr, Kx); if (!C) continue;
    auto Fl = [C](float x0, float y0, float x1, float y1, const FLinearColor& F) { FCanvasTileItem T(FVector2D(x0, y0), FVector2D(x1 - x0, y1 - y0), F); T.BlendMode = SE_BLEND_Opaque; C->DrawItem(T); };
    auto Tx = [&](float x, float y, const FString& S, const TCHAR* Art_, float Px, const FLinearColor& F, float MaxB) { Schreiben(C, x, y, S, Art_, Px, F, MaxB, SY); };
    Fl(0, 0, W, H, Cg);
    if (Art == 0) for (float x = -.54f; x < 1.62f; x += .088f) Fl((x + .54f) * PX, 0, (x + .584f) * PX, H, Cm);            // feine Laengsstreifen
    else if (Art == 1) Fl(0, Y(1.285f), W / 2, Y(1.165f), Cz);                                                            // Brustring
    else if (Art == 2) for (float y = .80f; y < 1.58f; y += .10f) Fl(0, Y(y + .05f), W, Y(y), Cm);                       // Ton in Ton quer
    else { Fl(0, 0, W, Y(1.44f), Cz); Fl(0, Y(1.44f), W, Y(1.432f), Cm); }                                                // Schulterpasse
    if (i < 22) {
      const float wx = X(.088f, false), wy = Y(1.335f), wb = PX * .030f, wh = wb * SY * 1.15f; Fl(wx - wb * 1.12f, wy - wh * 1.10f, wx + wb * 1.12f, wy + wh * 1.10f, Ct); Fl(wx - wb, wy - wh, wx + wb, wy + wh, Art == 1 ? Cg : Cz); const FLinearColor Cw = (Art == 1 ? Cg : Cz).GetLuminance() > .3f ? FLinearColor(.01f, .01f, .012f) : FLinearColor::White; Tx(wx, wy, G(TEXT("kz")), TEXT("barlow-700"), 30, Cw, wb * 1.7f);
      const FLinearColor Cs = Art == 1 ? (Cz.GetLuminance() > .3f ? FLinearColor(.01f, .01f, .012f) : FLinearColor::White) : Ct; Tx(X(0, false), Y(1.225f), G(TEXT("sp")), TEXT("barlow-700"), 72, Cs, PX * .25f);
      const FLinearColor Cn = Art == 3 && Fh(G(TEXT("z"))).Equals(Ct, .02f) ? Cg : Ct; Tx(X(0, true), Y(Art == 3 ? 1.465f : 1.425f), Na, TEXT("barlow-condensed-700"), 66, Cn, PX * .27f); Tx(X(0, true), Y(1.262f), Zi, TEXT("barlow-condensed-700"), 262, Ct, PX * .30f);
    }
    UKismetRenderingLibrary::EndDrawCanvasToRenderTarget(this, Kx); Hemden[i]->UpdateResourceImmediate(false);   // erst jetzt die Verkleinerungsstufen rechnen
    auto Uni = [this](const FString& F) -> UTexture2D* { TObjectPtr<UTexture2D>& T = Einfarbig.FindOrAdd(F); if (!T) { T = UTexture2D::CreateTransient(4, 4, PF_B8G8R8A8); T->SRGB = true; FColor* D = (FColor*)T->GetPlatformData()->Mips[0].BulkData.Lock(LOCK_READ_WRITE); for (int32 q = 0; q < 16; q++) D[q] = FColor::FromHex(F); T->GetPlatformData()->Mips[0].BulkData.Unlock(); T->UpdateResource(); } return T; };
    UPoseableMeshComponent* L = Leute[i]; const TArray<FSkeletalMaterial>& Ma = Typen[Wer[i]].Netz->GetMaterials();
    for (int32 m = 0; m < Ma.Num(); m++) { const FString N = Ma[m].MaterialSlotName.ToString(); const TCHAR* F = N.Contains(TEXT("M_Trikot_")) ? TEXT("*") : N.Contains(TEXT("Trikotsaum")) ? TEXT("g") : N.Contains(TEXT("SchuhKragen")) ? nullptr : N.Contains(TEXT("M_Kragen_")) ? TEXT("+z") : N.Contains(TEXT("Stutzenbund")) ? TEXT("+bund") : N.Contains(TEXT("M_Stutzen_")) ? TEXT("st") : N.Contains(TEXT("Hosensaum")) ? TEXT("saum") : N.Contains(TEXT("M_Hose_")) || N.Contains(TEXT("Bund_")) ? TEXT("hose") : N.Contains(TEXT("Unterhemd")) ? TEXT("g") : nullptr; if (!F) continue;
      UMaterialInstanceDynamic* D = Cast<UMaterialInstanceDynamic>(L->GetMaterial(m)); if (!D) { D = UMaterialInstanceDynamic::Create(L->GetMaterial(m), this); Stoffe.Add(D); L->SetMaterial(m, D); }
      if (*F == '*') { D->SetTextureParameterValue(TEXT("Bild"), Hemden[i]); if (Glatt) D->SetTextureParameterValue(TEXT("Relief"), Glatt); } else if (*F == '+') D->SetTextureParameterValue(TEXT("Bild"), Uni(G(F + 1))); else D->SetVectorParameterValue(TEXT("Farbe"), Fh(G(F))); }
  }
  if (Neu && Nachmalen == 0) Nachmalen = 12; Kleid = J; if (Neu) UE_LOG(LogTemp, Display, TEXT("KP Trikots gemalt: %d in %.0f ms"), Neu, (FPlatformTime::Seconds() - T0) * 1000);
}
void AKpPlatz::Spielen(const TSharedPtr<FJsonObject>& J) {
  const TArray<TSharedPtr<FJsonValue>>*L = nullptr, *A = nullptr; if (!J.IsValid() || !J->TryGetArrayField(TEXT("b"), L) || L->Num() < 12) { if (Fertig) Fertig(); return; } Anziehen(J); int32 Ueber = 0; J->TryGetNumberField(TEXT("ueber"), Ueber); const bool bAn = Ueber >= 5 && S.IsValid() && AltN > 0; const double Vers = (Ueber - AltN) * .2; if (bAn) S->anhaengen(Vers); else S = MakeUnique<KP::Szene>(Lager, 22, 11, 0.); AltN = J->HasField(TEXT("strecke")) ? L->Num() : 0; std::vector<std::vector<KP::V2>> P(23); const double NaN = std::numeric_limits<double>::quiet_NaN();
  for (auto& V : *L) { auto& Z = V->AsArray(); auto N = [&Z, NaN](int32 i) { return Z[i]->IsNull() ? NaN : Z[i]->AsNumber(); }; S->ball.P.push_back({ N(1) - 52.5, N(0) - 34 }); S->hoehe.push_back(N(2)); S->besitzer((int)N(5)); P[22].push_back({ N(4) - 52.5, N(3) - 34 }); for (int32 k = 0; k < 22; k++) P[k].push_back({ N(7 + 2 * k) - 52.5, N(6 + 2 * k) - 34 }); }
  int32 Tor = -1, Sch = -1; J->TryGetNumberField(TEXT("tor"), Tor); J->TryGetNumberField(TEXT("sch"), Sch); int32 Ei = 0; J->TryGetNumberField(TEXT("eile"), Ei); const bool N_eile = Ei > 0; KP::Jubel Ju; const bool bTor = Tor > 5 && Sch >= 0 && !std::isnan(P[Sch][Tor].x) && L->Num() > Tor + 40; std::vector<std::pair<int, KP::Plan>> Ak;
  const auto R0 = P; if (bTor) { std::vector<std::vector<KP::V2>> Q(P.begin(), P.begin() + 22); Ju = KP::nachTor(Q, Tor, Sch, 22, 11, Lager.wege, 9., N_eile); for (int32 k = 0; k < 22; k++) P[k] = Q[k]; const auto bR = S->ball.P; const auto hR = S->hoehe; Ju.treffer = KP::netzBall(S->ball.P, S->hoehe, Tor, Ju.punkt); int32 Kick = 0; if (J->TryGetNumberField(TEXT("kick"), Kick) && Kick > Tor + 60) { std::vector<std::vector<KP::V2>> Ro(R0.begin(), R0.begin() + 22), Ne(P.begin(), P.begin() + 22); KP::zumAnstoss(Ne, Ro, S->ball.P, S->hoehe, bR, hR, Tor, Kick); for (int32 k = 0; k < 22; k++) P[k] = Ne[k]; } }
  for (int32 k = 0; k < 23; k++) { if (k < 22) KP::glatt(P[k]); S->weg[k].P = P[k]; }
  if (J->TryGetArrayField(TEXT("akt"), A)) for (auto& V : *A) { auto& Z = V->AsArray(); KP::Plan p; p.t = Z[0]->AsNumber(); if (bTor && p.t >= Tor * .2 + .3) continue; p.art = TCHAR_TO_UTF8(*Z[2]->AsString()); p.ri = Z[3]->AsNumber(); p.hatRi = true; if (p.art == "parade") p.w.push_back(p.ri); for (auto& W : Z[4]->AsArray()) p.w.push_back(W->AsNumber()); Ak.push_back({ (int)Z[1]->AsNumber(), p }); }
  if (bTor) { for (auto& X : Ju.akt) Ak.push_back(X); S->jubeln(Ju); } S->plaene(Ak); TorZeit = bTor ? Tor * .2 : -1; if (bTor) bGastTor = Sch >= 11; if (!bAn) Regie = KP::Regie(); else { Regie.tor = -1; Regie.sch = -1; } if (bTor) { Regie.tor = TorZeit; Regie.sch = Sch; } Ende = (L->Num() - (J->HasField(TEXT("strecke")) && !(J->HasField(TEXT("ende")) && J->GetNumberField(TEXT("ende")) > 0) ? 6.5 : 2)) * .2; if (bAn) { Zeit += Vers; bLaeuft = true; if (!bTor) FansStellen(-1); return; } Uhr = 0; for (int32 i = 0; i < 55; i++) { S->takt(1 / 30., Uhr); Uhr += 1 / 30.; } Zeit = Uhr; bLaeuft = true; AltBall = FVector::ZeroVector; FansStellen(-1);
}
void AKpPlatz::Haltung(int32 i) {
  const KP::Figur& F = S->F[i]; UPoseableMeshComponent* C = Leute[i]; C->SetVisibility(F.da); if (!F.da) return; const FFigurTyp& T = Typen[Wer[i]]; C->SetRelativeLocationAndRotation(Wo(F.ort.x, 0, F.ort.z), FRotator(0, -FMath::RadiansToDegrees(F.blick), 0));
  TArray<FVector, TInlineAllocator<80>> P; P.SetNumZeroed(Lager.B); const KP::V3 h = F.J[Lager.PEL]; P[Lager.PEL] = FVector(h.x, h.y * T.Huefte, h.z); auto Rot = [](const KP::Q4& q, const FVector& v) { const FVector u(q.x, q.y, q.z), t = 2 * FVector::CrossProduct(u, v); return v + q.w * t + FVector::CrossProduct(u, t); };
  for (int b : Lager.unter) { const int e = Lager.pa[b]; if (e >= 0) P[b] = P[e] + Rot(F.Q[e], T.Jp[b] - T.Jp[e]); }
  for (int32 b = 0; b < Lager.B; b++) { const int32 k = T.Knochen[b]; if (k == INDEX_NONE || !C->BoneSpaceTransforms.IsValidIndex(k)) continue; const int32 e = T.Netz->GetRefSkeleton().GetParentIndex(k); const FTransform Z(Dreh(F.Q[b]) * T.Ruhe[k].GetRotation(), Wo(P[b].X, P[b].Y - T.Tiefer, P[b].Z), T.Ruhe[k].GetScale3D()); C->BoneSpaceTransforms[k] = e < 0 ? Z : Z.GetRelativeTransform(T.Ruhe[e]); } C->MarkRefreshTransformDirty();
}
void AKpPlatz::Tick(float Dt) {
  Super::Tick(Dt); if (Nachmalen > 0 && Kleid.IsValid()) { --Nachmalen; if (Nachmalen == 8 || Nachmalen == 0) { const int32 N = Nachmalen; Nachmalen = -1; Traegt.Init(FString(), 23); const TArray<TSharedPtr<FJsonValue>>* Kl = nullptr; if (Kleid->TryGetArrayField(TEXT("kleid"), Kl)) Fahnen(*Kl); Anziehen(Kleid); Nachmalen = N; } }   // die Schrift liegt erst ein paar Bilder spaeter bereit: nochmal malen
  if (!bLaeuft || !S) return; const double D = FMath::Min(Dt, .1f) * Tempo; Zeit += D; const double T0 = FPlatformTime::Seconds(); S->takt(FMath::Max(D, 1e-4), Zeit); static double Sum = 0; static int32 Nz = 0; for (int32 i = 0; i < 23; i++) Haltung(i); Sum += FPlatformTime::Seconds() - T0; if (++Nz == 600) { UE_LOG(LogTemp, Display, TEXT("KP Bewegung: %.2f ms je Bild"), Sum / Nz * 1000); Nz = 0; Sum = 0; }
  const FVector B = Wo(S->ballOrt.x, .11 + S->ballHoehe, S->ballOrt.z); if (AltBall.IsZero()) AltBall = B; const FVector V = B - AltBall; AltBall = B; const double w = V.Size2D(); if (w > .01) { const FVector Achse(-V.Y, V.X, 0); Ball->AddWorldRotation(FQuat(Achse.GetSafeNormal(), w / 11.)); } Ball->SetWorldLocation(B);
  KP::V3 von, nach; double wi; Regie.takt(D, Zeit, S->ballOrt, S->F, von, nach, wi); const FVector Vo = Wo(von.x, von.y, von.z), Na = Wo(nach.x, nach.y, nach.z); Kamera->SetWorldLocationAndRotation(Vo, (Na - Vo).Rotation()); Kamera->SetFieldOfView(wi); if (TorZeit >= 0) FansStellen(Zeit - TorZeit); if (Hell) { const float Z = Regie.k == 1 ? 1.f : 0.f; HellW = Regie.k == 1 ? FMath::FInterpTo(HellW, Z, (float)D, 6.f) : 0.f; Hell->SetIntensity(SonneLux * .07f * HellW); }
  if (Treffer) { const KP::V3& P = S->jubel.punkt; const FVector X = Wo(P.x, P.y, P.z); UKismetMaterialLibrary::SetVectorParameterValue(this, Treffer, TEXT("Treffer"), FLinearColor(X.X, X.Y, X.Z, TorZeit >= 0 ? KP::beule(Zeit, S->jubel.treffer) : 0)); }
  if (Zeit >= Ende) { bLaeuft = false; if (Fertig) Fertig(); }
}
