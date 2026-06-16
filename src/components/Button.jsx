import { Pressable, Text, Platform } from "react-native";

export default function Button({ ariaLabel, onPress, children, style }) {
  return (
    <Pressable
      accessibilityLabel={ariaLabel}
      onPress={onPress}
      style={[
        style,
        Platform.OS === "ios"
          ? { borderRadius: 14, backgroundColor: "#007AFF" }
          : { borderRadius: 6, backgroundColor: "#6200EE" },
      ]}
    >
      {typeof children === "string" ? (
        <Text
          style={[
            Platform.OS === "android" ? { textTransform: "uppercase" } : null,
          ]}
        >
          {children}
        </Text>
      ) : (
        children
      )}
    </Pressable>
  );
}
