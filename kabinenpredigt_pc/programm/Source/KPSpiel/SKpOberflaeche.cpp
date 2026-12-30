#include "SKpOberflaeche.h"
#include "Brushes/SlateRoundedBoxBrush.h"
#include "Brushes/SlateImageBrush.h"
#include "Fonts/CompositeFont.h"
#include "Styling/CoreStyle.h"
#include "Framework/Application/SlateApplication.h"
#include "Misc/Paths.h"
#include "HAL/FileManager.h"
#include "Serialization/JsonReader.h"
#include "Serialization/JsonSerializer.h"
#include "Widgets/SBoxPanel.h"
#include "Widgets/SOverlay.h"
#include "Widgets/Images/SImage.h"
#include "Widgets/Input/SButton.h"
#include "Widgets/Layout/SBorder.h"
#include "Widgets/Layout/SBox.h"
#include "Widgets/Layout/SScaleBox.h"
#include "Widgets/Layout/SScrollBox.h"
#include "Widgets/Layout/SWrapBox.h"
#include "Widgets/Text/STextBlock.h"
#include "UnrealClient.h"
#include "KpPlatz.h"
#include "Engine/World.h"
#include "Engine/GameViewportClient.h"
#include "GameFramework/PlayerController.h"
static FLinearColor Fb(const TCHAR* H) { return FLinearColor::FromSRGBColor(FColor::FromHex(H)); }
static const TCHAR *GELB = TEXT("F7C325"), *HELL = TEXT("F4F1E6"), *GRAU = TEXT("A9B5AE"), *NACHT = TEXT("0C1210"), *TAFEL = TEXT("111A17"), *KARTE = TEXT("1C2723"), *LINIE = TEXT("2A3732");
static FString Z(const TSharedPtr<FJsonValue>& V) { FString S; if (V.IsValid() && !V->IsNull()) { if (V->Type == EJson::Number) S = FString::SanitizeFloat(V->AsNumber(), 0); else V->TryGetString(S); } return S; }
static FString S_(const TSharedPtr<FJsonObject>& O, const TCHAR* K) { return O.IsValid() && O->HasField(K) ? Z(O->TryGetField(K)) : FString(); }
static double N_(const TSharedPtr<FJsonObject>& O, const TCHAR* K) { double N = 0; if (O.IsValid()) O->TryGetNumberField(K, N); return N; }
static const TArray<TSharedPtr<FJsonValue>>* L_(const TSharedPtr<FJsonObject>& O, const TCHAR* K) { const TArray<TSharedPtr<FJsonValue>>* L = nullptr; if (O.IsValid()) O->TryGetArrayField(K, L); return L; }
static TSharedPtr<FJsonObject> Obj(const FString& T) { TSharedPtr<FJsonObject> O; FJsonSerializer::Deserialize(TJsonReaderFactory<>::Create(T), O); return O; }
static TArray<TSharedPtr<FJsonValue>> Liste(const FString& T) { TArray<TSharedPtr<FJsonValue>> L; FJsonSerializer::Deserialize(TJsonReaderFactory<>::Create(T), L); return L; }

FSlateFontInfo SKpOberflaeche::F(const TCHAR* Art, float Px) {
  TSharedPtr<const FCompositeFont>& C = Schriften.FindOrAdd(Art);
  if (!C.IsValid()) C = MakeShared<FStandaloneCompositeFont>(NAME_None, FKpKern::Ordner() / TEXT("schrift") / (FString(Art) + TEXT(".ttf")), EFontHinting::Default, EFontLoadingPolicy::LazyLoad);
  return FSlateFontInfo(C, Px * .75f);
}
const FSlateBrush* SKpOberflaeche::Flaeche(const TCHAR* H, float R) { TSharedPtr<FSlateBrush>& B = Pinsel.FindOrAdd(FString(H) + FString::SanitizeFloat(R)); if (!B.IsValid()) B = MakeShared<FSlateRoundedBoxBrush>(Fb(H), R); return B.Get(); }
const FSlateBrush* SKpOberflaeche::Bild(const FString& D_, FVector2D G) {
  TSharedPtr<FSlateBrush>& B = Pinsel.FindOrAdd(D_ + FString::SanitizeFloat(G.X)); const FString P = FKpKern::Ordner() / TEXT("bild") / D_;
  if (!B.IsValid()) { if (D_.EndsWith(TEXT(".svg"))) B = MakeShared<FSlateVectorImageBrush>(P, G); else B = MakeShared<FSlateImageBrush>(P, G); } return B.Get();
}
const FButtonStyle* SKpOberflaeche::Knopf(const TCHAR* A, const TCHAR* B, float R) {
  TSharedPtr<FButtonStyle>& K = Knoepfe.FindOrAdd(FString(A) + B + FString::SanitizeFloat(R));
  if (!K.IsValid()) { K = MakeShared<FButtonStyle>(); auto M = [R](const TCHAR* H) { return FSlateRoundedBoxBrush(FCString::Strlen(H) ? Fb(H) : FLinearColor::Transparent, R); }; K->SetNormal(M(A)).SetHovered(M(B)).SetPressed(M(B)).SetDisabled(M(A)).SetNormalPadding(FMargin(0)).SetPressedPadding(FMargin(0, 1, 0, 0)); } return K.Get();
}
TSharedRef<SWidget> SKpOberflaeche::T(const FString& S, const TCHAR* Art, float Px, const TCHAR* H, bool U) { return SNew(STextBlock).Text(FText::FromString(S)).Font(F(Art, Px)).ColorAndOpacity(Fb(H)).AutoWrapText(U).OverflowPolicy(ETextOverflowPolicy::Ellipsis); }
TSharedRef<SWidget> SKpOberflaeche::Form(const TArray<TSharedPtr<FJsonValue>>* L) {
  TSharedRef<SHorizontalBox> R = SNew(SHorizontalBox); if (!L || !L->Num()) { R->AddSlot().AutoWidth()[T(TEXT("noch kein Spiel"), TEXT("barlow-500"), 19, GRAU)]; return R; }
  for (auto& V : *L) { const FString X = Z(V); const bool S = X == TEXT("S"); R->AddSlot().AutoWidth().Padding(0, 0, 6, 0)[SNew(SBox).WidthOverride(34).HeightOverride(34)[SNew(SBorder).BorderImage(Flaeche(S ? GELB : X == TEXT("U") ? TEXT("56635C") : TEXT("7A2F2A"), 5)).HAlign(HAlign_Center).VAlign(VAlign_Center).Padding(0)[T(X, TEXT("barlow-700"), 18, S ? NACHT : HELL)]]]; } return R;
}
TSharedRef<SWidget> SKpOberflaeche::Sterne(double N) {   // fuenf Balken statt Sternchen aus einer fremden Schrift: halb gefuellt geht damit auch
  TSharedRef<SHorizontalBox> R = SNew(SHorizontalBox); for (int32 i = 0; i < 5; i++) { const double A = FMath::Clamp(N - i, 0., 1.); R->AddSlot().AutoWidth().Padding(0, 0, 4, 0)[SNew(SBox).WidthOverride(22).HeightOverride(10)[SNew(SOverlay) + SOverlay::Slot()[SNew(SImage).Image(Flaeche(LINIE, 3))] + SOverlay::Slot().HAlign(HAlign_Left)[SNew(SBox).WidthOverride(float(22 * A))[SNew(SImage).Image(Flaeche(GELB, 3))]]]]; } return R;
}
void SKpOberflaeche::Construct(const FArguments& Ar) {
  Welt = Ar._Welt; Kern = MakeUnique<FKpKern>(); ChildSlot[SAssignNew(Schirm, SBorder).BorderImage(Flaeche(NACHT, 0)).Padding(0)[SNew(SScaleBox).Stretch(EStretch::ScaleToFit)[SAssignNew(Platz, SBox).WidthOverride(1920).HeightOverride(1080)]]];
  T0 = FPlatformTime::Seconds(); bRechnet = true; Meldung = TEXT("Der Platzwart schließt auf ..."); Zeichnen();
  const bool bTest = FParse::Param(FCommandLine::Get(), TEXT("KPTest"));
  auto Waehlen = [this]() { Kern->Ruf("neu", { FString::Printf(TEXT("{\"seed\":%d}"), (int32)(FDateTime::Now().ToUnixTimestamp() % 1000000)) }, [this](bool, const FString&) { Kern->Ruf("vereine", {}, [this](bool, const FString& J) { Ligen = Liste(J); bRechnet = false; Meldung.Empty(); Zeichnen(); }); }); };
  if (!bTest && IFileManager::Get().FileExists(*FKpKern::Stand())) Kern->Ruf("STAND_LADEN", {}, [this, Waehlen](bool G, const FString& V) { if (G && !V.IsEmpty()) { bVerein = true; Holen(); } else Waehlen(); }); else Waehlen();
}
void SKpOberflaeche::Neu(const FString& V) { bRechnet = true; Meldung = TEXT("Die Spielwelt entsteht ..."); Zeichnen(); Kern->Ruf("neu", { FString::Printf(TEXT("{\"verein\":\"%s\",\"seed\":%d}"), *V.ReplaceCharWithEscapedChar(), (int32)(FDateTime::Now().ToUnixTimestamp() % 1000000)) }, [this](bool, const FString& N) { bVerein = !N.IsEmpty(); Kern->Ruf("STAND_SICHERN", {}, nullptr); Holen(); }); }
void SKpOberflaeche::Holen() {
  Kern->Ruf("start", {}, [this](bool G, const FString& J) { if (G) D = Obj(J); }); Kern->Ruf("tabelle", {}, [this](bool G, const FString& J) { if (G) Tab = Obj(J); });
  Kern->Ruf("kader", {}, [this](bool G, const FString& J) { if (G) Spieler = Liste(J); bRechnet = false; Zeichnen(); });
}
void SKpOberflaeche::Weiter() {
  if (bRechnet || !bVerein) return; const TSharedPtr<FJsonObject>* N = nullptr; const bool Spiel = D.IsValid() && D->TryGetObjectField(TEXT("naechstes"), N) && N_(*N, TEXT("tage")) == 0;
  if (Spiel) { Anpfiff(); return; } bRechnet = true; Meldung = TEXT("Der nächste Tag ..."); Zeichnen();
  Kern->Ruf("tag", {}, [this](bool, const FString& J) {
    Meldung.Empty(); const TSharedPtr<FJsonObject> O = Obj(J); const TSharedPtr<FJsonObject>* S = nullptr;
    if (O.IsValid() && O->TryGetObjectField(TEXT("spiel"), S)) Meldung = FString::Printf(TEXT("Abpfiff: %s %s:%s %s"), *S_(*S, TEXT("h")), *S_(*S, TEXT("hg")), *S_(*S, TEXT("ag")), *S_(*S, TEXT("a")));
    Kern->Ruf("STAND_SICHERN", {}, nullptr); Holen(); });
}
FReply SKpOberflaeche::OnKeyDown(const FGeometry&, const FKeyEvent& E) { if (bSpiel && E.GetKey() == EKeys::SpaceBar) { ZeigeSzene(); return FReply::Handled(); } if (E.GetKey() == EKeys::SpaceBar) { Weiter(); return FReply::Handled(); } return FReply::Unhandled(); }
void SKpOberflaeche::Seite(const FString& N) { Akt = N; Zeichnen(); }

TSharedRef<SWidget> SKpOberflaeche::Menue() {
  TSharedRef<SVerticalBox> V = SNew(SVerticalBox); FString Farbe = GELB; if (auto* L = L_(D, TEXT("farben"))) if (L->Num()) { Farbe = Z((*L)[0]); Farbe.RemoveFromStart(TEXT("#")); }
  V->AddSlot().AutoHeight().Padding(12, 0, 0, 26)[SNew(SHorizontalBox) + SHorizontalBox::Slot().AutoWidth().VAlign(VAlign_Center)[SNew(SBox).WidthOverride(46).HeightOverride(54)[SNew(SBorder).BorderImage(Flaeche(*Farbe, 12)).HAlign(HAlign_Center).VAlign(VAlign_Center).Padding(0)[T(S_(D, TEXT("kurz")), TEXT("barlow-condensed-700"), 20)]]] + SHorizontalBox::Slot().FillWidth(1).Padding(14, 0, 0, 0).VAlign(VAlign_Center)[T(S_(D, TEXT("verein")), TEXT("barlow-condensed-700"), 26, HELL, true)]];
  for (const TCHAR* N : { TEXT("Zentrale"), TEXT("Kader"), TEXT("Kaderplaner"), TEXT("Taktik"), TEXT("Training"), TEXT("Transfers"), TEXT("Liga"), TEXT("Verein"), TEXT("Medien") }) {
    const bool An = Akt == N; const FString Nm(N);
    V->AddSlot().AutoHeight().Padding(0, 0, 0, 6)[SNew(SBox).HeightOverride(58)[SNew(SButton).ButtonStyle(Knopf(An ? HELL : TEXT(""), An ? HELL : KARTE, 8)).ContentPadding(FMargin(16, 0)).IsFocusable(false).VAlign(VAlign_Center).OnClicked_Lambda([this, Nm]() { Seite(Nm); return FReply::Handled(); })
      [SNew(SHorizontalBox) + SHorizontalBox::Slot().AutoWidth().VAlign(VAlign_Center)[SNew(SImage).Image(Bild(Nm + TEXT(".svg"), FVector2D(26, 26))).ColorAndOpacity(Fb(An ? NACHT : HELL))] + SHorizontalBox::Slot().FillWidth(1).Padding(14, 0, 0, 0).VAlign(VAlign_Center)[T(Nm, TEXT("barlow-600"), 21, An ? NACHT : HELL)]]]]; }
  V->AddSlot().FillHeight(1)[SNullWidget::NullWidget]; V->AddSlot().AutoHeight().Padding(16, 14)[T(TEXT("Automatisch gespeichert"), TEXT("barlow-500"), 18, GRAU, true)];
  return SNew(SBorder).BorderImage(Flaeche(TAFEL, 0)).Padding(FMargin(16, 28))[V];
}
TSharedRef<SWidget> SKpOberflaeche::Zentrale() {
  const TSharedPtr<FJsonObject>* NP = nullptr; TSharedPtr<FJsonObject> N; if (D.IsValid() && D->TryGetObjectField(TEXT("naechstes"), NP)) N = *NP;
  auto Pille = [this](const FString& S) { return SNew(SBorder).BorderImage(Flaeche(TAFEL, 6)).Padding(FMargin(18, 8))[T(S, TEXT("barlow-600"), 20)]; }; const double Vo = N_(D, TEXT("vorstand"));
  FString Wann = TEXT("Kein Spiel angesetzt"), Wer = S_(D, TEXT("verein")), Geg; if (N.IsValid()) { const int32 Tg = (int32)N_(N, TEXT("tage")); Wann = (Tg == 0 ? FString(TEXT("Heute")) : Tg == 1 ? FString(TEXT("Morgen")) : FString::Printf(TEXT("In %d Tagen"), Tg)) + TEXT(", ") + S_(N, TEXT("zeit")) + TEXT(" Uhr, ") + (N->GetBoolField(TEXT("heim")) ? TEXT("Heimspiel") : TEXT("Auswärtsspiel")) + TEXT(", ") + S_(N, TEXT("liga")); Geg = TEXT("gegen ") + S_(N, TEXT("gegner")); }
  const float Gr = FMath::Max(Wer.Len(), Geg.Len()) > 24 ? 76 : FMath::Max(Wer.Len(), Geg.Len()) > 17 ? 94 : 116;
  TSharedRef<SVerticalBox> Kopf = SNew(SVerticalBox)
    + SVerticalBox::Slot().AutoHeight()[SNew(SHorizontalBox) + SHorizontalBox::Slot().FillWidth(1).VAlign(VAlign_Center)[T(S_(D, TEXT("datum")), TEXT("barlow-500"), 22)] + SHorizontalBox::Slot().AutoWidth().Padding(0, 0, 12, 0)[Pille(TEXT("Budget ") + S_(D, TEXT("budget")))] + SHorizontalBox::Slot().AutoWidth()[Pille(Vo >= 60 ? TEXT("Vorstand zufrieden") : Vo >= 35 ? TEXT("Vorstand abwartend") : TEXT("Vorstand unzufrieden"))]]
    + SVerticalBox::Slot().FillHeight(1)[SNullWidget::NullWidget] + SVerticalBox::Slot().AutoHeight()[T(Meldung.IsEmpty() ? Wann : Meldung, TEXT("barlow-600"), 24, GELB)] + SVerticalBox::Slot().AutoHeight().Padding(0, 4, 0, 0)[T(Wer, TEXT("barlow-condensed-700"), Gr)] + SVerticalBox::Slot().AutoHeight().Padding(0, -Gr * .16f, 0, 24)[T(Geg, TEXT("barlow-condensed-700"), Gr)]
    + SVerticalBox::Slot().AutoHeight()[SNew(SHorizontalBox) + SHorizontalBox::Slot().AutoWidth().Padding(0, 0, 40, 0)[SNew(SVerticalBox) + SVerticalBox::Slot().AutoHeight().Padding(0, 0, 0, 8)[T(TEXT("Unsere Form"), TEXT("barlow-400"), 19, TEXT("C6CFC9"))] + SVerticalBox::Slot().AutoHeight()[Form(L_(D, TEXT("form")))]] + SHorizontalBox::Slot().AutoWidth()[SNew(SVerticalBox) + SVerticalBox::Slot().AutoHeight().Padding(0, 0, 0, 8)[T(TEXT("Ihre Form"), TEXT("barlow-400"), 19, TEXT("C6CFC9"))] + SVerticalBox::Slot().AutoHeight()[Form(L_(N, TEXT("form")))]]];
  TSharedRef<SVerticalBox> Auf = SNew(SVerticalBox) + SVerticalBox::Slot().AutoHeight().Padding(0, 0, 0, 14)[T(TEXT("Heute zu tun"), TEXT("barlow-condensed-700"), 32)]; int32 i = 0; auto* AL = L_(D, TEXT("aufgaben")); const int32 Off = AL ? AL->Num() : 0;
  if (AL) for (auto& V : *AL) { if (i++ >= 4) break; auto& A = V->AsArray(); Auf->AddSlot().AutoHeight().Padding(0, 0, 0, 8)[SNew(SBorder).BorderImage(Flaeche(KARTE, 8)).Padding(FMargin(16, 7))[SNew(SVerticalBox) + SVerticalBox::Slot().AutoHeight()[T(Z(A[0]), TEXT("barlow-600"), 20)] + SVerticalBox::Slot().AutoHeight()[T(Z(A[1]), TEXT("barlow-400"), 17, GRAU)]]]; }
  if (!Off) Auf->AddSlot().AutoHeight()[T(TEXT("Alles erledigt. Zeit für einen Kaffee."), TEXT("barlow-500"), 20, GRAU)];
  TSharedRef<SVerticalBox> Ta = SNew(SVerticalBox) + SVerticalBox::Slot().AutoHeight().Padding(0, 0, 0, 14)[T(S_(D, TEXT("liga")) + (N_(D, TEXT("platz")) > 0 ? FString::Printf(TEXT(", Platz %d"), (int32)N_(D, TEXT("platz"))) : FString()), TEXT("barlow-condensed-700"), 32)];
  if (auto* TL = L_(D, TEXT("tabelle"))) for (auto& V : *TL) { auto& A = V->AsArray(); const bool Ich = A[4]->AsNumber() > 0; const TCHAR* C = Ich ? NACHT : HELL;
    Ta->AddSlot().AutoHeight()[SNew(SBorder).BorderImage(Flaeche(Ich ? GELB : NACHT, Ich ? 5 : 0)).Padding(FMargin(12, 8))[SNew(SHorizontalBox) + SHorizontalBox::Slot().AutoWidth()[SNew(SBox).WidthOverride(38)[T(Z(A[0]), TEXT("barlow-500"), 20, C)]] + SHorizontalBox::Slot().FillWidth(1)[T(Z(A[1]), Ich ? TEXT("barlow-700") : TEXT("barlow-500"), 20, C)] + SHorizontalBox::Slot().AutoWidth()[SNew(SBox).WidthOverride(64).HAlign(HAlign_Right)[T(Z(A[2]), TEXT("barlow-500"), 20, C)]] + SHorizontalBox::Slot().AutoWidth()[SNew(SBox).WidthOverride(48).HAlign(HAlign_Right)[T(Z(A[3]), TEXT("barlow-700"), 20, C)]]]]; }
  TSharedRef<SVerticalBox> Ze = SNew(SVerticalBox) + SVerticalBox::Slot().AutoHeight().Padding(0, 0, 0, 14)[T(TEXT("Aus der Zeitung"), TEXT("barlow-condensed-700"), 32)]; i = 0;
  if (auto* NL = L_(D, TEXT("nachrichten"))) for (auto& V : *NL) { if (i >= 3) break; auto& A = V->AsArray(); Ze->AddSlot().AutoHeight().Padding(0, 0, 0, 12).MaxHeight(i ? 58 : 92)[SNew(STextBlock).Text(FText::FromString(Z(A[0]))).Font(F(i ? TEXT("barlow-500") : TEXT("barlow-700"), i ? 20 : 24)).ColorAndOpacity(Fb(HELL)).AutoWrapText(true)]; i++; }
  TSharedRef<SHorizontalBox> Wo = SNew(SHorizontalBox); i = 0;
  if (auto* WL = L_(D, TEXT("woche"))) for (auto& V : *WL) { auto& A = V->AsArray(); const bool Sp = A[2]->AsNumber() > 0, He = i++ == 0; const TCHAR* C = Sp || He ? NACHT : HELL; Wo->AddSlot().FillWidth(1).Padding(0, 0, 8, 0)[SNew(SBorder).BorderImage(Flaeche(Sp ? GELB : He ? HELL : KARTE, 6)).Padding(FMargin(14, 10))[SNew(SVerticalBox) + SVerticalBox::Slot().AutoHeight()[T(Z(A[0]), TEXT("barlow-700"), 18, C)] + SVerticalBox::Slot().AutoHeight()[T(Z(A[1]), TEXT("barlow-500"), 18, C)]]]; }
  const FString Rest = bRechnet ? TEXT("Einen Moment ...") : Off == 0 ? TEXT("Alles erledigt") : Off == 1 ? TEXT("Noch 1 Aufgabe offen") : FString::Printf(TEXT("Noch %d Aufgaben offen"), Off);
  TSharedRef<SWidget> Los = SNew(SBox).WidthOverride(372).HeightOverride(80)[SNew(SButton).ButtonStyle(Knopf(bRechnet ? TEXT("8A7420") : GELB, bRechnet ? TEXT("8A7420") : TEXT("FFD75A"), 10)).ContentPadding(FMargin(26, 0)).IsFocusable(false).VAlign(VAlign_Center).OnClicked_Lambda([this]() { Weiter(); return FReply::Handled(); })
    [SNew(SHorizontalBox) + SHorizontalBox::Slot().FillWidth(1).VAlign(VAlign_Center)[SNew(SVerticalBox) + SVerticalBox::Slot().AutoHeight()[T(N.IsValid() && N_(N, TEXT("tage")) == 0 ? TEXT("Anpfiff") : TEXT("Weiter"), TEXT("barlow-condensed-700"), 34, NACHT)] + SVerticalBox::Slot().AutoHeight()[T(Rest, TEXT("barlow-500"), 18, NACHT)]] + SHorizontalBox::Slot().AutoWidth().VAlign(VAlign_Center)[SNew(SBorder).BorderImage(Flaeche(NACHT, 6)).Padding(FMargin(12, 5))[T(TEXT("Leertaste"), TEXT("barlow-700"), 17, GELB)]]]];
  return SNew(SVerticalBox)
    + SVerticalBox::Slot().AutoHeight()[SNew(SBox).HeightOverride(616)[SNew(SOverlay) + SOverlay::Slot()[SNew(SImage).Image(Bild(TEXT("stadion.png"), FVector2D(1672, 616)))] + SOverlay::Slot().Padding(44, 30, 44, 34)[Kopf]]]
    + SVerticalBox::Slot().AutoHeight()[SNew(SBox).HeightOverride(340)[SNew(SHorizontalBox) + SHorizontalBox::Slot().FillWidth(1).Padding(44, 26, 24, 0)[Auf] + SHorizontalBox::Slot().FillWidth(1).Padding(16, 26, 24, 0)[Ta] + SHorizontalBox::Slot().FillWidth(1).Padding(16, 26, 44, 0)[Ze]]]
    + SVerticalBox::Slot().FillHeight(1)[SNew(SBorder).BorderImage(Flaeche(TAFEL, 0)).VAlign(VAlign_Center).Padding(FMargin(44, 0))[SNew(SHorizontalBox) + SHorizontalBox::Slot().FillWidth(1).VAlign(VAlign_Center).Padding(0, 0, 20, 0)[Wo] + SHorizontalBox::Slot().AutoWidth().VAlign(VAlign_Center)[Los]]];
}
TSharedRef<SWidget> SKpOberflaeche::KaderSeite() {
  auto Zelle = [this](const FString& S, float B, const TCHAR* H, const TCHAR* Art = TEXT("barlow-500")) { return SNew(SBox).WidthOverride(B)[T(S, Art, 20, H)]; }; TSharedRef<SScrollBox> R = SNew(SScrollBox); int32 i = 0;
  auto Reihe = [&](TArray<TSharedRef<SWidget>> W, const TCHAR* H) { TSharedRef<SHorizontalBox> B = SNew(SHorizontalBox); for (auto& X : W) B->AddSlot().AutoWidth().VAlign(VAlign_Center)[X]; return SNew(SBorder).BorderImage(Flaeche(H, 6)).Padding(FMargin(16, 8))[B]; };
  for (auto& V : Spieler) { auto O = V->AsObject(); const FString A = S_(O, TEXT("aus")); const double Fi = N_(O, TEXT("fit"));
    R->AddSlot().Padding(0, 0, 12, 4)[Reihe({ Zelle(S_(O, TEXT("nr")), 56, GRAU), Zelle(S_(O, TEXT("pos")), 74, GELB, TEXT("barlow-700")), Zelle(S_(O, TEXT("name")), 330, HELL, TEXT("barlow-600")), Zelle(S_(O, TEXT("alter")), 80, HELL), SNew(SBox).WidthOverride(180)[Sterne(N_(O, TEXT("koennen")))], SNew(SBox).WidthOverride(180)[Sterne(N_(O, TEXT("pot")))], Zelle(FString::Printf(TEXT("%d %%"), (int32)Fi), 110, Fi < 70 ? TEXT("E4857C") : HELL), Zelle(S_(O, TEXT("mw")), 180, HELL), Zelle(S_(O, TEXT("bis")), 100, HELL), Zelle(A, 220, TEXT("E4857C")) }, i++ % 2 ? NACHT : TAFEL)]; }
  return SNew(SVerticalBox) + SVerticalBox::Slot().AutoHeight().Padding(44, 34, 44, 18)[T(FString::Printf(TEXT("Kader, %d Spieler"), Spieler.Num()), TEXT("barlow-condensed-700"), 56)]
    + SVerticalBox::Slot().AutoHeight().Padding(44, 0)[Reihe({ Zelle(TEXT("Nr."), 56, GRAU), Zelle(TEXT("Pos."), 74, GRAU), Zelle(TEXT("Name"), 330, GRAU), Zelle(TEXT("Alter"), 80, GRAU), Zelle(TEXT("Können"), 180, GRAU), Zelle(TEXT("Potenzial"), 180, GRAU), Zelle(TEXT("Fitness"), 110, GRAU), Zelle(TEXT("Marktwert"), 180, GRAU), Zelle(TEXT("Vertrag"), 100, GRAU) }, NACHT)]
    + SVerticalBox::Slot().FillHeight(1).Padding(44, 0, 32, 28)[R];
}
TSharedRef<SWidget> SKpOberflaeche::LigaSeite() {
  auto Zelle = [this](const FString& S, float B, const TCHAR* H, const TCHAR* Art = TEXT("barlow-500")) { return SNew(SBox).WidthOverride(B)[T(S, Art, 21, H)]; }; TSharedRef<SScrollBox> R = SNew(SScrollBox);
  if (auto* L = L_(Tab, TEXT("z"))) for (auto& V : *L) { auto& A = V->AsArray(); const bool Ich = A[8]->AsNumber() > 0; const TCHAR* C = Ich ? NACHT : HELL; TSharedRef<SHorizontalBox> B = SNew(SHorizontalBox); const float Br[] = { 70, 480, 90, 90, 90, 90, 130, 90 };
    for (int32 k = 0; k < 8; k++) B->AddSlot().AutoWidth()[Zelle(Z(A[k]), Br[k], C, k == 7 || k == 1 && Ich ? TEXT("barlow-700") : TEXT("barlow-500"))]; R->AddSlot().Padding(0, 0, 12, 3)[SNew(SBorder).BorderImage(Flaeche(Ich ? GELB : (int32)A[0]->AsNumber() % 2 ? TAFEL : NACHT, 6)).Padding(FMargin(16, 8))[B]]; }
  TSharedRef<SHorizontalBox> K = SNew(SHorizontalBox); const TCHAR* Ko[] = { TEXT("Platz"), TEXT("Verein"), TEXT("Spiele"), TEXT("S"), TEXT("U"), TEXT("N"), TEXT("Tore"), TEXT("Punkte") }; const float Br[] = { 70, 480, 90, 90, 90, 90, 130, 90 }; for (int32 k = 0; k < 8; k++) K->AddSlot().AutoWidth()[Zelle(Ko[k], Br[k], GRAU)];
  return SNew(SVerticalBox) + SVerticalBox::Slot().AutoHeight().Padding(44, 34, 44, 18)[T(S_(Tab, TEXT("liga")), TEXT("barlow-condensed-700"), 56)] + SVerticalBox::Slot().AutoHeight().Padding(60, 0, 44, 8)[K] + SVerticalBox::Slot().FillHeight(1).Padding(44, 0, 32, 28)[R];
}
TSharedRef<SWidget> SKpOberflaeche::Auswahl() {
  TSharedRef<SVerticalBox> V = SNew(SVerticalBox) + SVerticalBox::Slot().AutoHeight().Padding(0, 0, 0, 6)[T(TEXT("Kabinenpredigt"), TEXT("barlow-condensed-700"), 92)] + SVerticalBox::Slot().AutoHeight().Padding(0, 0, 0, 26)[T(Meldung.IsEmpty() ? TEXT("Welchen Verein übernimmst du?") : Meldung, TEXT("barlow-600"), 26, GELB)];
  if (!bRechnet) for (auto& L : Ligen) { auto& A = L->AsArray(); TSharedRef<SWrapBox> W = SNew(SWrapBox).PreferredSize(1780).InnerSlotPadding(FVector2D(8, 8)); for (auto& X : A[1]->AsArray()) { const FString N = Z(X); W->AddSlot()[SNew(SButton).ButtonStyle(Knopf(KARTE, TEXT("3A4A43"), 8)).ContentPadding(FMargin(18, 9)).IsFocusable(false).OnClicked_Lambda([this, N]() { Neu(N); return FReply::Handled(); })[T(N, TEXT("barlow-600"), 20)]]; }
    V->AddSlot().AutoHeight().Padding(0, 0, 0, 10)[T(Z(A[0]), TEXT("barlow-condensed-700"), 32)]; V->AddSlot().AutoHeight().Padding(0, 0, 0, 24)[W]; }
  return SNew(SBorder).BorderImage(Flaeche(NACHT, 0)).Padding(FMargin(70, 56))[V];
}
TSharedRef<SWidget> SKpOberflaeche::Leer() { return SNew(SVerticalBox) + SVerticalBox::Slot().AutoHeight().Padding(44, 34, 44, 18)[T(Akt, TEXT("barlow-condensed-700"), 56)] + SVerticalBox::Slot().AutoHeight().Padding(44, 0)[T(TEXT("Diese Seite kommt als Nächstes. Auf dem Handy gibt es sie schon."), TEXT("barlow-500"), 22, GRAU)]; }
void SKpOberflaeche::Zeichnen() {
  if (bSpiel) { Platz->SetContent(SpielAnsicht()); return; }
  if (!bVerein) { Platz->SetContent(Auswahl()); return; }
  TSharedRef<SWidget> I = Akt == TEXT("Zentrale") ? Zentrale() : Akt == TEXT("Kader") ? KaderSeite() : Akt == TEXT("Liga") ? LigaSeite() : Leer();
  Platz->SetContent(SNew(SBorder).BorderImage(Flaeche(NACHT, 0)).Padding(0)[SNew(SHorizontalBox) + SHorizontalBox::Slot().AutoWidth()[SNew(SBox).WidthOverride(248)[Menue()]] + SHorizontalBox::Slot().FillWidth(1)[I]]);
}
// ---------- Spiel ----------
void SKpOberflaeche::Bild3D(bool An) { if (Welt.IsValid()) if (UGameViewportClient* V = Welt->GetGameViewport()) V->bDisableWorldRendering = !An; Schirm->SetBorderImage(An ? FCoreStyle::Get().GetBrush("NoBrush") : Flaeche(NACHT, 0)); }
void SKpOberflaeche::Anpfiff() {
  bRechnet = true; Meldung = TEXT("Die Mannschaften laufen ein ..."); Zeichnen();
  if (!Platz3D.IsValid() && Welt.IsValid()) { AKpPlatz* P = Welt->SpawnActor<AKpPlatz>(); FString F; if (P->Aufbauen(F)) Platz3D = P; else { UE_LOG(LogTemp, Error, TEXT("KP Platz: %s"), *F); P->Destroy(); } }
  if (!Platz3D.IsValid()) { Meldung.Empty(); Kern->Ruf("tag", {}, [this](bool, const FString&) { Kern->Ruf("STAND_SICHERN", {}, nullptr); Holen(); }); return; }
  Platz3D->Fertig = [this]() { if (bSpiel) ZeigeSzene(); }; Stand[0] = Stand[1] = StandNeu[0] = StandNeu[1] = 0; Zeile.Empty(); Naechste.Reset(); Jetzt.Reset(); bHolt = false; bWarteAufSzene = true;
  Kern->Ruf("spielStart", {}, [this](bool G, const FString& J) { Paar = Obj(J); bRechnet = false; if (!G || !Paar.IsValid()) { Meldung.Empty(); Zeichnen(); return; } bSpiel = true; if (Welt.IsValid()) if (APlayerController* C = Welt->GetFirstPlayerController()) C->SetViewTarget(Platz3D.Get()); Zeichnen(); HoleSzene(); });
}
void SKpOberflaeche::HoleSzene() { if (bHolt || Naechste.IsValid()) return; bHolt = true; Kern->Ruf("szene", {}, [this](bool G, const FString& J) { bHolt = false; Naechste = G ? Obj(J) : nullptr; if (!Naechste.IsValid()) { Abpfiff(); return; } if (bWarteAufSzene) ZeigeSzene(); }); }
void SKpOberflaeche::ZeigeSzene() {
  if (!bSpiel) return; Stand[0] = StandNeu[0]; Stand[1] = StandNeu[1]; if (!Naechste.IsValid()) { bWarteAufSzene = true; Zeile = TEXT("Das Spiel läuft weiter ..."); Zeichnen(); HoleSzene(); return; }
  Jetzt = Naechste; Naechste.Reset(); bWarteAufSzene = false; if (auto* L = L_(Jetzt, TEXT("stand"))) for (int32 i = 0; i < 2; i++) StandNeu[i] = (int32)(*L)[i]->AsNumber(); Zeile.Empty();
  if (auto* L = L_(Jetzt, TEXT("ereignisse"))) for (auto& V : *L) { auto& A = V->AsArray(); const FString Ar = Z(A[1]); const TCHAR* W = Ar == TEXT("red") ? TEXT("Rot für ") : Ar == TEXT("yellow") ? TEXT("Gelb für ") : nullptr; if (W && !Z(A[3]).IsEmpty()) Zeile += FString::Printf(TEXT("%s%s. %s%s"), Zeile.IsEmpty() ? TEXT("") : TEXT("   "), *Z(A[0]), W, *Z(A[3])); if (Ar == TEXT("ht")) Zeile += TEXT("   Halbzeit"); }
  const bool Bilder = L_(Jetzt, TEXT("b")) != nullptr, Schluss = N_(Jetzt, TEXT("ende")) > 0; if (bNurTore && Bilder && N_(Jetzt, TEXT("tor")) < 0 && !Schluss) { bWarteAufSzene = true; HoleSzene(); return; } if (!Bilder) { if (Schluss) Abpfiff(); else { bWarteAufSzene = true; HoleSzene(); } return; } Bild3D(true); Platz3D->Spielen(Jetzt); Zeichnen(); if (!Schluss) HoleSzene();
}
void SKpOberflaeche::Abpfiff() { bSpiel = false; bRechnet = true; Meldung = TEXT("Abpfiff! Die anderen Plätze melden sich ..."); Bild3D(false); Akt = TEXT("Zentrale"); Zeichnen(); Kern->Ruf("spielEnde", {}, [this](bool, const FString& J) { const TArray<TSharedPtr<FJsonValue>> A = Liste(J); const FString Er = A.Num() > 3 ? FString::Printf(TEXT("Abpfiff: %s %s:%s %s"), *Z(A[0]), *Z(A[1]), *Z(A[2]), *Z(A[3])) : FString(); Kern->Ruf("tag", {}, [this, Er](bool, const FString&) { Meldung = Er; Kern->Ruf("STAND_SICHERN", {}, nullptr); Holen(); }); }); }
TSharedRef<SWidget> SKpOberflaeche::SpielAnsicht() {
  auto Farbe = [this](const TCHAR* K) { FString F = TEXT("56635C"); if (auto* L = L_(Paar, K)) if (L->Num()) { F = Z((*L)[0]); F.RemoveFromStart(TEXT("#")); } return F; }; const FString H = Farbe(TEXT("hf")), G = Farbe(TEXT("gf"));
  auto Taste = [this](const TCHAR* S, TFunction<void()> W) { return SNew(SButton).ButtonStyle(Knopf(TAFEL, KARTE, 8)).ContentPadding(FMargin(20, 12)).IsFocusable(false).OnClicked_Lambda([W]() { W(); return FReply::Handled(); })[T(S, TEXT("barlow-600"), 20)]; };
  auto StandText = [this]() { const bool N = Platz3D.IsValid() && Platz3D->TorGefallen(); return FText::FromString(FString::Printf(TEXT("%d : %d"), N ? StandNeu[0] : Stand[0], N ? StandNeu[1] : Stand[1])); };
  auto TorText = [this]() { FString S; if (Platz3D.IsValid() && Platz3D->TorGefallen() && Jetzt.IsValid()) { const int32 i = (int32)N_(Jetzt, TEXT("sch")); if (auto* L = L_(Jetzt, TEXT("nr"))) if (L->IsValidIndex(i)) S = TEXT("TOR!  ") + Z((*L)[i]->AsArray()[1]); } return FText::FromString(S); };
  TSharedRef<SWidget> Tafel = SNew(SBorder).BorderImage(Flaeche(TAFEL, 8)).Padding(FMargin(14, 8))[SNew(SHorizontalBox)
    + SHorizontalBox::Slot().AutoWidth().VAlign(VAlign_Center).Padding(0, 0, 14, 0)[T(FString::Printf(TEXT("%d'"), (int32)FMath::Max(1., N_(Jetzt, TEXT("von")))), TEXT("barlow-600"), 24, GELB)] + SHorizontalBox::Slot().AutoWidth().VAlign(VAlign_Center)[SNew(SBox).WidthOverride(8).HeightOverride(34)[SNew(SImage).Image(Flaeche(*H, 2))]] + SHorizontalBox::Slot().AutoWidth().VAlign(VAlign_Center).Padding(10, 0, 16, 0)[T(S_(Paar, TEXT("hk")), TEXT("barlow-condensed-700"), 32)]
    + SHorizontalBox::Slot().AutoWidth().VAlign(VAlign_Center)[SNew(STextBlock).Font(F(TEXT("barlow-condensed-700"), 34)).ColorAndOpacity(Fb(GELB)).Text_Lambda(StandText)] + SHorizontalBox::Slot().AutoWidth().VAlign(VAlign_Center).Padding(16, 0, 10, 0)[T(S_(Paar, TEXT("gk")), TEXT("barlow-condensed-700"), 32)] + SHorizontalBox::Slot().AutoWidth().VAlign(VAlign_Center)[SNew(SBox).WidthOverride(8).HeightOverride(34)[SNew(SImage).Image(Flaeche(*G, 2))]]];
  return SNew(SOverlay) + SOverlay::Slot().HAlign(HAlign_Left).VAlign(VAlign_Top).Padding(48, 40)[SNew(SVerticalBox) + SVerticalBox::Slot().AutoHeight().HAlign(HAlign_Left)[Tafel] + SVerticalBox::Slot().AutoHeight().Padding(4, 10)[T(Zeile, TEXT("barlow-600"), 20)]]
    + SOverlay::Slot().HAlign(HAlign_Center).VAlign(VAlign_Bottom).Padding(0, 0, 0, 150)[SNew(STextBlock).Font(F(TEXT("barlow-condensed-700"), 92)).ColorAndOpacity(Fb(GELB)).ShadowOffset(FVector2D(0, 3)).ShadowColorAndOpacity(FLinearColor(0, 0, 0, .6)).Text_Lambda(TorText)]
    + SOverlay::Slot().HAlign(HAlign_Right).VAlign(VAlign_Bottom).Padding(48, 40)[SNew(SHorizontalBox) + SHorizontalBox::Slot().AutoWidth().Padding(0, 0, 10, 0)[Taste(TEXT("Nächste Szene (Leertaste)"), [this]() { ZeigeSzene(); })] + SHorizontalBox::Slot().AutoWidth().Padding(0, 0, 10, 0)[Taste(bNurTore ? TEXT("Alle Szenen zeigen") : TEXT("Nur Tore zeigen"), [this]() { bNurTore = !bNurTore; Zeichnen(); })] + SHorizontalBox::Slot().AutoWidth()[Taste(TEXT("Zum Abpfiff"), [this]() { Abpfiff(); })]];
}
void SKpOberflaeche::Pruefen(float) {   // Selbsttest: -KPTest klickt sich einmal durch und legt Bilder ab
  const double t = FPlatformTime::Seconds() - T0; auto Foto = [this](const FString& N) { FScreenshotRequest::RequestScreenshot(FPaths::ProjectSavedDir() / TEXT("Test") / N + TEXT(".png"), true, false); T0 = FPlatformTime::Seconds(); Schritt++; }; auto Tu = [this]() { T0 = FPlatformTime::Seconds(); Schritt++; };
  if (t > 200) { UE_LOG(LogTemp, Error, TEXT("KP Test haengt bei %d"), Schritt); FPlatformMisc::RequestExit(false); T0 = 1e18; return; }
  if (Schritt < 100) {
    if (bRechnet || t < 1.2) return;
    switch (Schritt) {
      case 0: Foto(TEXT("1_Auswahl")); break; case 1: Neu(TEXT("VfL Bochum")); Tu(); break; case 2: Foto(TEXT("2_Zentrale")); break; case 3: Seite(TEXT("Kader")); Tu(); break; case 4: Foto(TEXT("3_Kader")); break; case 5: Seite(TEXT("Liga")); Tu(); break; case 6: Foto(TEXT("4_Liga")); break; case 7: Seite(TEXT("Zentrale")); Tu(); break;
      default: { const TSharedPtr<FJsonObject>* N = nullptr; const bool Heute = D.IsValid() && D->TryGetObjectField(TEXT("naechstes"), N) && N_(*N, TEXT("tage")) == 0; if (Heute) { if (Schritt < 90) { Schritt = 90; T0 = FPlatformTime::Seconds(); Foto(TEXT("5_Spieltag")); } else { bNurTore = false; Weiter(); Schritt = 100; T0 = FPlatformTime::Seconds(); } } else { Weiter(); T0 = FPlatformTime::Seconds() - 1.; } } }
    return;
  }
  if (!Platz3D.IsValid()) { UE_LOG(LogTemp, Error, TEXT("KP Test: kein Platz")); FPlatformMisc::RequestExit(false); T0 = 1e18; return; } static double S0 = 0; static int32 Bn = 0; static double Bt = 0; if (Platz3D->Laeuft()) { Bn++; if (!Bt) Bt = FPlatformTime::Seconds(); }
  if (Schritt == 100) { if (Platz3D->Laeuft()) { Schritt = 101; T0 = FPlatformTime::Seconds(); } return; }
  if (Schritt <= 104) { if (t > 3.2) Foto(FString::Printf(TEXT("6_Szene_%d"), Schritt - 100)); return; }
  if (Schritt == 105) { UE_LOG(LogTemp, Display, TEXT("KP Bilder je Sekunde im Spiel: %.1f"), Bn / FMath::Max(.1, FPlatformTime::Seconds() - Bt)); bNurTore = true; ZeigeSzene(); Tu(); return; }
  if (Schritt == 106) { if (Platz3D->Laeuft() && N_(Jetzt, TEXT("tor")) >= 0) { S0 = N_(Jetzt, TEXT("tor")) * .2; Tu(); } return; }
  static const double W[] = { -3., -1.2, -.4, .1, .5, 1.2, 2.4, 3.4, 4.6, 5.8, 7., 8.5, 10., 12. }; const int32 k = Schritt - 107; if (k < 14) { if (Platz3D->Zeit > S0 + W[k]) Foto(FString::Printf(TEXT("7_Tor_%02d"), k)); else if (!Platz3D->Laeuft()) Tu(); return; }
  if (k == 14) { Abpfiff(); Tu(); return; } if (bRechnet || t < 1.5) return; if (k == 15) { Foto(TEXT("8_Nach_dem_Spiel")); return; } UE_LOG(LogTemp, Display, TEXT("KP Test fertig")); FPlatformMisc::RequestExit(false); T0 = 1e18;
}
