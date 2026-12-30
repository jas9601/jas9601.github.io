using UnrealBuildTool;
public class KPSpielTarget : TargetRules { public KPSpielTarget(TargetInfo Target) : base(Target) { Type = TargetType.Game; DefaultBuildSettings = BuildSettingsVersion.Latest; IncludeOrderVersion = EngineIncludeOrderVersion.Latest; ExtraModuleNames.Add("KPSpiel"); } }
