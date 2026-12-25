import { StyleSheet, View } from "react-native";
import { useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import { AppText } from "@/components/AppText";
import { BackButton } from "@/components/BackButton";
import { ScreenContainer } from "@/components/ScreenContainer";
import { PrimaryButton } from "@/components/buttons";
import { colors, spacing } from "@/theme/tokens";

type Section = { heading: string; body?: string; items?: readonly string[] };

const SECTIONS: readonly Section[] = [
  { heading: "about.whatIsHeading", body: "about.whatIsBody" },
  { heading: "about.whatNotHeading", body: "about.whatNotBody" },
  { heading: "about.keepHeading", items: ["about.keep1", "about.keep2", "about.keep3", "about.keep4", "about.keep5"] },
  { heading: "about.noteHeading", body: "about.noteBody" },
  { heading: "about.aiHeading", body: "about.aiBody" },
  { heading: "about.partnerHeading", body: "about.partnerBody" },
  { heading: "about.helpersHeading", body: "about.helpersBody" },
  { heading: "about.neverHeading", items: ["about.never1", "about.never2", "about.never3"] },
  { heading: "about.deleteHeading", body: "about.deleteBody" },
];

export function PrivacyScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  return (
    <ScreenContainer
      header={<BackButton onPress={() => router.back()} />}
      footer={<PrimaryButton label={t("about.done")} onPress={() => router.back()} />}
    >
      <AppText variant="title" accessibilityRole="header">
        {t("about.title")}
      </AppText>

      {SECTIONS.map((section) => (
        <View key={section.heading} style={styles.section}>
          <AppText variant="heading" accessibilityRole="header">
            {t(section.heading)}
          </AppText>
          {section.body ? (
            <AppText variant="bodyLarge" color={colors.muted}>
              {t(section.body)}
            </AppText>
          ) : null}
          {section.items?.map((item) => (
            <View key={item} style={styles.bullet}>
              <AppText variant="bodyLarge" color={colors.muted} accessibilityElementsHidden importantForAccessibility="no">
                •
              </AppText>
              <AppText variant="bodyLarge" color={colors.muted} style={styles.bulletText}>
                {t(item)}
              </AppText>
            </View>
          ))}
        </View>
      ))}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  section: { gap: spacing.sm },
  bullet: { flexDirection: "row", gap: spacing.sm },
  bulletText: { flex: 1 },
});
