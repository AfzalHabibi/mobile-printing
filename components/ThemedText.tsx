import { Text, type TextProps, StyleSheet } from 'react-native';
import { useThemeColor } from '@/hooks/useThemeColor';

export type ThemedTextProps = TextProps & {
  lightColor?: string;
  darkColor?: string;
  type?: 'default' | 'title' | 'defaultSemiBold' | 'subtitle' | 'link' | 'label';
};

export function ThemedText({
  style,
  lightColor,
  darkColor,
  type = 'default',  // Default value is already set to 'default'
  ...rest
}: ThemedTextProps) {
  const color = useThemeColor({ light: lightColor, dark: darkColor }, 'text');

  return (
    <Text
      style={[
        { color },
        type === 'default' && styles.default,
        type === 'title' && styles.title,
        type === 'defaultSemiBold' && styles.defaultSemiBold,
        type === 'subtitle' && styles.subtitle,
        type === 'link' && styles.link,
        type === 'label' && styles.label,
        style,
      ]}
      {...rest}
    />
  );
}

const styles = StyleSheet.create({
  default: {
    fontSize: 16,
    lineHeight: 24,
    fontFamily: "InterRegular", // Ensure the font is correctly loaded
  },
  defaultSemiBold: {
    fontSize: 20,
    lineHeight: 24,
    fontFamily: "KabytaBold",
  },
  title: {
    fontSize: 24,
    color: "#fff",
    lineHeight: 32,
    // marginBottom: 16,
    fontFamily: "KabytaBold",
  },
  label: {
    fontSize: 14,
    lineHeight: 24,
    marginBottom: 4,
    color: "#929DAB",
    fontFamily: "KabytaRegular",
  },
  subtitle: {
    fontSize: 20,
    color: "#fff",
    fontFamily: "KabytaBold",
  },
  link: {
    fontSize: 14,
    color: '#1B51B3',
    fontFamily: "KabytaRegular",  // Consider using a regular weight font here
  },
});
