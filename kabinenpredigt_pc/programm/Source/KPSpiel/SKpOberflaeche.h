#pragma once
#include "CoreMinimal.h"
#include "Widgets/SCompoundWidget.h"
#include "Styling/SlateBrush.h"
#include "Styling/SlateTypes.h"
#include "Fonts/SlateFontInfo.h"
#include "Dom/JsonObject.h"
#include "KpKern.h"
class SBox; class SVerticalBox; class STextBlock; class SBorder; class AKpPlatz;
class SKpOberflaeche : public SCompoundWidget {
public:
  SLATE_BEGIN_ARGS(SKpOberflaeche) {} SLATE_ARGUMENT(TWeakObjectPtr<UWorld>, Welt) SLATE_END_ARGS()
  void Construct(const FArguments& A);
  virtual bool SupportsKeyboardFocus() const override { return true; }
  virtual FReply OnKeyDown(const FGeometry& G, const FKeyEvent& E) override;
  void Seite(const FString& Name); void Weiter(); void Neu(const FString& Verein); bool Rechnet() const { return bRechnet; } bool HatVerein() const { return bVerein; }
  void Pruefen(float Zeit);
private:
  TUniquePtr<FKpKern> Kern; TSharedPtr<FJsonObject> D; TArray<TSharedPtr<FJsonValue>> Spieler; TSharedPtr<FJsonObject> Tab; FString Akt = TEXT("Zentrale"), Meldung; bool bRechnet = false, bVerein = false; TSharedPtr<SBox> Platz;
  TMap<FString, TSharedPtr<FSlateBrush>> Pinsel; TMap<FString, TSharedPtr<const FCompositeFont>> Schriften; TMap<FString, TSharedPtr<FButtonStyle>> Knoepfe; int32 Schritt = 0; double T0 = 0;
  FSlateFontInfo F(const TCHAR* Art, float Px); const FSlateBrush* Flaeche(const TCHAR* Hex, float Rund); const FSlateBrush* Bild(const FString& Datei, FVector2D G); const FButtonStyle* Knopf(const TCHAR* Ruhe, const TCHAR* Drauf, float Rund);
  TSharedRef<SWidget> T(const FString& S, const TCHAR* Art, float Px, const TCHAR* Hex = TEXT("F4F1E6"), bool bUmbruch = false);
  TSharedRef<SWidget> Form(const TArray<TSharedPtr<FJsonValue>>* L); TSharedRef<SWidget> Sterne(double N);
  void Holen(); void Zeichnen(); TSharedRef<SWidget> Menue(); TSharedRef<SWidget> Zentrale(); TSharedRef<SWidget> KaderSeite(); TSharedRef<SWidget> LigaSeite(); TSharedRef<SWidget> Auswahl(); TSharedRef<SWidget> Leer();
  TArray<TSharedPtr<FJsonValue>> Ligen;
  // laufendes Spiel
  void Anpfiff(); void HoleSzene(); void ZeigeSzene(); void Abpfiff(); TSharedRef<SWidget> SpielAnsicht(); void Bild3D(bool An);
  TWeakObjectPtr<UWorld> Welt; TWeakObjectPtr<AKpPlatz> Platz3D; bool bSpiel = false, bHolt = false, bWarteAufSzene = false, bNurTore = false; TSharedPtr<FJsonObject> Paar, Naechste, Jetzt; int32 Stand[2] = { 0, 0 }, StandNeu[2] = { 0, 0 }; FString Zeile; TSharedPtr<SBorder> Schirm; int32 Fotos = 0;
};
