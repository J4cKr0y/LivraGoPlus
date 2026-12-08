const { withDangerousMod } = require("@expo/config-plugins");
const fs = require("fs");
const path = require("path");

const RULES = `
# WorkManager
-keep class androidx.work.** { *; }
-dontwarn androidx.work.**

# Room
-keep class androidx.room.** { *; }
-dontwarn androidx.room.**
`;

module.exports = function withWorkManagerProguard(config) {
  return withDangerousMod(config, [
    "android",
    async (config) => {
      const proguardPath = path.join(
        config.modRequest.platformProjectRoot,
        "app",
        "proguard-rules.pro"
      );

      let content = "";

      if (fs.existsSync(proguardPath)) {
        content = fs.readFileSync(proguardPath, "utf8");
      }

      if (!content.includes("-keep class androidx.work.**")) {
        content += `\n${RULES}\n`;
        fs.writeFileSync(proguardPath, content);
      }
console.log("Injecting WorkManager/Room ProGuard rules");

      return config;
    },
  ]);
};
