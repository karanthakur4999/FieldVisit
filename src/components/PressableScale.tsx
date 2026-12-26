import React, {useRef} from 'react';
import {
  Animated,
  Pressable,
  type PressableProps,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

interface PressableScaleProps extends Omit<PressableProps, 'style'> {
  children: React.ReactNode;
  containerStyle?: StyleProp<ViewStyle>;
  style?: StyleProp<ViewStyle>;
  scaleTo?: number;
  rippleColor?: string;
}

export function PressableScale({
  children,
  containerStyle,
  style,
  scaleTo = 0.97,
  rippleColor,
  disabled,
  onPressIn,
  onPressOut,
  ...rest
}: PressableScaleProps) {
  const scale = useRef(new Animated.Value(1)).current;

  function animateTo(toValue: number, tension = 260, friction = 18) {
    Animated.spring(scale, {
      toValue,
      tension,
      friction,
      useNativeDriver: true,
    }).start();
  }

  return (
    <Animated.View style={[containerStyle, {transform: [{scale}]}]}>
      <Pressable
        {...rest}
        disabled={disabled}
        android_ripple={
          rippleColor && !disabled
            ? {color: rippleColor, borderless: false}
            : undefined
        }
        onPressIn={event => {
          if (!disabled) {
            animateTo(scaleTo, 300, 20);
          }
          onPressIn?.(event);
        }}
        onPressOut={event => {
          animateTo(1, 220, 15);
          onPressOut?.(event);
        }}
        style={style}>
        {children}
      </Pressable>
    </Animated.View>
  );
}
