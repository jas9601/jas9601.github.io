using UnrealBuildTool; using System.IO;
public class KPSpiel : ModuleRules { public KPSpiel(ReadOnlyTargetRules Target) : base(Target) {
  PCHUsage = PCHUsageMode.UseExplicitOrSharedPCHs; CppStandard = CppStandardVersion.Cpp20; bUseUnity = false; CppCompileWarningSettings.ShadowVariableWarningLevel = WarningLevel.Off; CppCompileWarningSettings.UndefinedIdentifierWarningLevel = WarningLevel.Off;
  PublicDependencyModuleNames.AddRange(new string[] { "Core", "CoreUObject", "Engine", "InputCore", "Slate", "SlateCore", "Json", "ApplicationCore", "RenderCore", "RHI", "AssetRegistry", "ImageCore" });
  string F = Path.GetFullPath(Path.Combine(ModuleDirectory, "..", "..", "Fremd")); PublicSystemIncludePaths.Add(F); PublicAdditionalLibraries.Add(Path.Combine(F, "quickjs.lib")); } }
