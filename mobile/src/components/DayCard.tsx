import { Pressable, StyleSheet, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { chevronForwardName, isRTL } from "@/i18n/direction";
import { colors, radius, spacing } from "@/theme/tokens";
import { AppText } from "./AppText";

type Props = {
  /** Small label above the number, like "DAY". */
  dayLabel: string;
  dayNumber: string;
  /** Line under the title, like "Monday · 10 min · Counting". */
  meta: string;
  title: string;
  done?: boolean;
  /** Read aloud for a finished day: the check mark alone says nothing to a screen reader. */
  doneLabel?: string;
  showChevron?: boolean;
  onPress: () => void;
  accessibilityLabel?: string;
};

export function DayCard({ dayLabel, dayNumber, meta, title, done, doneLabel, showChevron = true, onPress, accessibilityLabel }: Props) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? [`${dayLabel} ${dayNumber}`, title, meta, done ? doneLabel : undefined].filter(Boolean).join(", ")}
      onPress={onPress}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
    >
      <View style={[styles.badge, done && styles.badgeDone]}>
        <AppText variant="label" color={colors.onPrimary} style={styles.badgeLabel}>
          {dayLabel}
        </AppText>
        <AppText variant="heading" color={colors.onPrimary}>
          {dayNumber}
        </AppText>
      </View>
      <View style={styles.body}>
        <AppText variant="small" weight="medium" color={colors.muted}>
          {meta}
        </AppText>
        <AppText variant="bodyLarge" weight="bold">
          {title}
        </AppText>
      </View>
      {done ? <Ionicons name="checkmark-circle" size={24} color={colors.primary} /> : null}
      {showChevron ? <Ionicons testID="day-card-chevron" name={chevronForwardName(isRTL())} size={22} color={colors.muted} /> : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    minHeight: 72,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.lg,
    padding: spacing.lg,
    borderRadius: radius.cardLarge,
    borderWidth: 1,
    borderColor: colors.borderSoft,
    backgroundColor: colors.card,
  },
  badge: {
    minWidth: 56,
    minHeight: 56,
    paddingHorizontal: spacing.xs,
    borderRadius: radius.button,
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  badgeDone: { backgroundColor: colors.muted },
  badgeLabel: { fontSize: 11, lineHeight: 14, letterSpacing: 0.6 },
  body: { flex: 1, gap: 2 },
  pressed: { opacity: 0.9 },
});
