#pragma once
#include "CoreMinimal.h"
#include "Widgets/SCompoundWidget.h"
#include "Styling/SlateBrush.h"
#include "Styling/SlateTypes.h"
#include "Fonts/SlateFontInfo.h"
#include "Dom/JsonObject.h"
#include "KpKern.h"
class SBox; class SScrollBox; class SVerticalBox; class STextBlock; class SBorder; class AKpPlatz;
class SKpOberflaeche : public SCompoundWidget {
public:
  SLATE_BEGIN_ARGS(SKpOberflaeche) {} SLATE_ARGUMENT(TWeakObjectPtr<UWorld>, Welt) SLATE_END_ARGS()
  void Construct(const FArguments& A);
  virtual bool SupportsKeyboardFocus() const override { return true; }
  virtual FReply OnKeyDown(const FGeometry& G, const FKeyEvent& E) override;
  void Seite(const FString& Name); void Weiter(); void Neu(const FString& Verein); bool Rechnet() const { return bRechnet; } bool HatVerein() const { return bVerein; }
  void Pruefen(float Zeit); void Filmen();
  virtual FReply OnMouseButtonDown(const FGeometry& G, const FPointerEvent& E) override; virtual FReply OnMouseButtonUp(const FGeometry& G, const FPointerEvent& E) override; virtual FReply OnMouseMove(const FGeometry& G, const FPointerEvent& E) override; virtual FReply OnMouseWheel(const FGeometry& G, const FPointerEvent& E) override;
private:
  TUniquePtr<FKpKern> Kern; TSharedPtr<FJsonObject> D; TArray<TSharedPtr<FJsonValue>> Spieler; TSharedPtr<FJsonObject> Tab; FString Akt = TEXT("Zentrale"), Meldung; bool bRechnet = false, bVerein = false; TSharedPtr<SBox> Platz;
  TMap<FString, TSharedPtr<FSlateBrush>> Pinsel; TMap<FString, TSharedPtr<const FCompositeFont>> Schriften; TMap<FString, TSharedPtr<FButtonStyle>> Knoepfe; int32 Schritt = 0; double T0 = 0;
  FSlateFontInfo F(const TCHAR* Art, float Px); const FSlateBrush* Flaeche(const TCHAR* Hex, float Rund); const FSlateBrush* Bild(const FString& Datei, FVector2D G); const FSlateBrush* Stadion(const FString& Farbe, FVector2D G); FString FarbeWir() const; const FButtonStyle* Knopf(const TCHAR* Ruhe, const TCHAR* Drauf, float Rund);
  TSharedRef<SWidget> T(const FString& S, const TCHAR* Art, float Px, const TCHAR* Hex = TEXT("F4F1E6"), bool bUmbruch = false);
  TSharedRef<SWidget> Form(const TArray<TSharedPtr<FJsonValue>>* L); TSharedRef<SWidget> Sterne(double N);
  void Holen(); void Zeichnen(); TSharedRef<SWidget> Menue(); TSharedRef<SWidget> Zentrale(); TSharedRef<SWidget> KaderSeite(); TSharedRef<SWidget> LigaSeite(); TSharedRef<SWidget> Auswahl(); TSharedRef<SWidget> Leer(); TSharedRef<SWidget> PlanSeite(); void PlanTu(const FString& Art, const FString& K, const FString& V); TSharedPtr<FJsonObject> Plan;
  TSharedRef<SWidget> TaktikSeite(); TSharedRef<SWidget> TrainingSeite(); TSharedRef<SWidget> MedienSeite(); TSharedRef<SWidget> StandSeite(); void StandHolen(); TArray<TSharedPtr<FJsonValue>> Kps; FString StandText; bool bKpGesucht = false; TSharedRef<SWidget> SpielerSeite(); TSharedRef<SWidget> ChatSeite(); void Profil(const FString& Id); void Reden(const FString& Was); void ChatTu(const FString& Text); void ChatHolen(const FString& Kanal); TSharedPtr<FJsonObject> Prof, Chat; TArray<TSharedPtr<FJsonValue>> Rede; FString Woher = TEXT("Kader"), Hinweis; TSharedPtr<class SEditableTextBox> Feld; TSharedPtr<struct FEditableTextBoxStyle> FeldArt; TSharedRef<SWidget> TransferSeite(); void TransferTu(const FString& Art, const FString& Id); FString TFilter() const; TSharedPtr<FJsonObject> Tra; FString TPos, TSort = TEXT("ovr"); int32 TAlter = 40, TFrage = 0; double TWert = 0; bool TWill = true, TFrei = false; TSharedRef<SWidget> VereinSeite(); TSharedPtr<FJsonObject> Med, Ver; int32 Artikel = 0; TSharedPtr<FJsonObject> Trai; TSharedRef<SWidget> Kn(const FString& S, float B, bool An, TFunction<void()> W, float H = 42); void TaktikTu(const FString& Art, const FString& V); TSharedPtr<FJsonObject> Takt; int32 TSlot = -1; FString TSeite = TEXT("g"), TReiter = TEXT("ball");
  void AllgHolen(const FString& N); void AllgTu(const FString& Tu, const FString& Text); TSharedRef<SWidget> AllgSeite(); TSharedPtr<FJsonObject> Allg; FString AllgN, AllgM, Ton, Entwurf; void FeldStil();
  void HZeigen(const FString& J); void HHolen(const char* Was, TArray<FString> A); TSharedRef<SWidget> HandySeite(); TSharedPtr<FJsonObject> Handy, HandyAlt; int32 HNr = 0;
  TSharedRef<SScrollBox> Rolle(const FString& Name); TSharedPtr<SScrollBox> Rollen[2]; FString RolleN[2]; // merkt sich beim Neuzeichnen, wie weit gescrollt war
  TArray<TSharedPtr<FJsonValue>> Ligen;
  // Stadion-Baukasten
  void StadAuf(); void StadHolen(bool bNeu); void StadZu(); void StadSchau(); TSharedRef<SWidget> StadionSeite(); TSharedPtr<FJsonObject> Stad; TArray<int32> SP; int32 SWahl = -1; bool bStad = false, bZieht = false; double SW = -62, SH = 30, SD = 210, SWeg = 0; FString SText;
  // laufendes Spiel
  TSharedRef<SWidget> BankSeite(); void BankTu(const FString& Art, const FString& A, const FString& B); TSharedPtr<FJsonObject> Bank; bool bBank = false; FString BRaus; bool bPause = false; double MausT = -99; FVector2D MausP = FVector2D::ZeroVector; bool LeisteDa();
  void Anpfiff(); void HoleSzene(); void ZeigeSzene(); void Abpfiff(); TSharedRef<SWidget> SpielAnsicht(); void Bild3D(bool An);
  TWeakObjectPtr<UWorld> Welt; TWeakObjectPtr<AKpPlatz> Platz3D; void Mangel(); double MangelBis = -1; bool bSpiel = false, bHolt = false, bWarteAufSzene = false, bNurTore = false, bGanz = false; float TempoW = 1; TSharedPtr<FJsonObject> Paar, Naechste, Jetzt; int32 Stand[2] = { 0, 0 }, StandNeu[2] = { 0, 0 }; FString Zeile; TSharedPtr<SBorder> Schirm; int32 Fotos = 0;
};
