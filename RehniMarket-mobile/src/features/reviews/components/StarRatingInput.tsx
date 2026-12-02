/** Selector de calificación de 1 a 5 estrellas con áreas táctiles amplias. */
import { Pressable, StyleSheet, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";

import { colors } from "@/theme";

interface Props {
  value: number;
  onChange: (value: number) => void;
  disabled?: boolean;
}

const STARS = [1, 2, 3, 4, 5];

export function StarRatingInput({ value, onChange, disabled = false }: Props) {
  return (
    <View style={styles.row} accessibilityRole="adjustable" accessibilityValue={{ min: 0, max: 5, now: value }}>
      {STARS.map((star) => (
        <Pressable
          key={star}
          onPress={() => onChange(star)}
          disabled={disabled}
          hitSlop={6}
          accessibilityLabel={`${star} ${star === 1 ? "estrella" : "estrellas"}`}
          style={styles.star}
        >
          <Ionicons
            name={star <= value ? "star" : "star-outline"}
            size={30}
            color={star <= value ? colors.warning : colors.textMuted}
          />
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    gap: 4,
  },
  star: {
    padding: 2,
  },
});
