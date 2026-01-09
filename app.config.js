export default {
  expo: {
    name: "Wordsmith's Workshop",
    slug: "word-connect-levels",
    version: "1.0.0",
    orientation: "portrait",
    icon: "./assets/images/icon.png",
    userInterfaceStyle: "light",
    newArchEnabled: true,
    splash: {
      image: "./assets/images/splash-icon.png",
      resizeMode: "contain",
      backgroundColor: "#1a1a2e"
    },
    assetBundlePatterns: ["**/*"],
    ios: {
      supportsTablet: false,
      bundleIdentifier: "com.wordsmith.workshop",
      config: {
        usesNonExemptEncryption: false
      }
    },
    android: {
      adaptiveIcon: {
        foregroundImage: "./assets/images/adaptive-icon.png",
        backgroundColor: "#1a1a2e"
      },
      package: "com.wordsmith.workshop"
    },
    plugins: [
      "expo-av",
      [
        "react-native-reanimated/plugin",
        {
          disableInlineStylesWarning: true
        }
      ]
    ],
    extra: {
      supabaseUrl: process.env.EXPO_PUBLIC_SUPABASE_URL,
      supabaseAnonKey: process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY,
      admobAndroidAppId: process.env.EXPO_PUBLIC_ADMOB_ANDROID_APP_ID,
      admobIosAppId: process.env.EXPO_PUBLIC_ADMOB_IOS_APP_ID,
      admobRewardedAdId: process.env.EXPO_PUBLIC_ADMOB_REWARDED_AD_ID,
      admobInterstitialAdId: process.env.EXPO_PUBLIC_ADMOB_INTERSTITIAL_AD_ID,
      admobBannerAdId: process.env.EXPO_PUBLIC_ADMOB_BANNER_AD_ID
    }
  }
};
