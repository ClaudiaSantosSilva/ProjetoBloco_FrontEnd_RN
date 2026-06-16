import { Pressable } from "react-native";

export default function Button({ ariaLabel, onPress, children, style }) {
  return (
    <Pressable accessibilityLabel={ariaLabel} onPress={onPress} style={style}>
      {children}
    </Pressable>
  );
}
