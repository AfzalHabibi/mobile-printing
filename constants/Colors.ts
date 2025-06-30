/**
 * Below are the colors that are used in the app. The colors are defined in the light and dark mode.
 * There are many other ways to style your app. For example, [Nativewind](https://www.nativewind.dev/), [Tamagui](https://tamagui.dev/), [unistyles](https://reactnativeunistyles.vercel.app), etc.
 */

const tintColorLight = "#0a7ea4";
const tintColorDark = "#fff";
const blueBackgroundColor = "#272727"; // #272727
const bluePrimaryColor = "#2670D5";
const orangeColor = "#ED602D";
const blackColor = "#000000";
const grayColor = "#979797";
const whiteColor = "#FFFFFF";
const blueIconColor = "#1B51B3";

const layoutBgColor = "#272727";
const sliderBgColor = "#272727";
// const layoutBgColor = "#0F0F16";

export const Colors = {
  light: {
    text: "#11181C",
    background: "#fff",
    tint: tintColorLight,
    icon: "#687076",
    fontIcon: "#1B51B3",
    tabIconDefault: "#687076",
    tabIconSelected: "#ED602D",
    transparent: "trabsparent",
    // layoutBgColor: "#F8F9FD",
  },
  dark: {
    text: whiteColor,
    background: blueBackgroundColor,
    tint: orangeColor,
    icon: grayColor,
    fontIcon: blueIconColor,
    tabIconDefault: grayColor,
    tabIconSelected: orangeColor,
    transparent: "transparent",
    layoutBgColor: layoutBgColor,
    sliderBgColor: sliderBgColor,
  },
};
