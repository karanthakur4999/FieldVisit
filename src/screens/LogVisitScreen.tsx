import React, {useEffect, useRef, useState} from 'react';
import {
  ActivityIndicator,
  Animated,
  Easing,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  useWindowDimensions,
} from 'react-native';
import type {ScrollViewInstance} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {NativeStackScreenProps} from '@react-navigation/native-stack';
import {RootStackParamList} from '../../App';
import {outcomes, VisitOutcome} from '../types/visit';
import {useVisitStore} from '../store/visitStore';
import {colors, outcomeMeta, radius, shadow} from '../theme/tokens';
import {PressableScale} from '../components/PressableScale';

type Props = NativeStackScreenProps<RootStackParamList, 'LogVisit'>;

export function LogVisitScreen({navigation}: Props) {
  const insets = useSafeAreaInsets();
  const {width} = useWindowDimensions();
  const horizontal = width < 360 ? 16 : width > 700 ? 32 : 20;
  const scrollRef = useRef<ScrollViewInstance>(null);
  const noteSectionY = useRef(0);
  const noteFocused = useRef(false);
  const entrance = useRef(new Animated.Value(0)).current;

  function revealNote() {
    requestAnimationFrame(() =>
      scrollRef.current?.scrollTo({
        y: Math.max(0, noteSectionY.current - 12),
        animated: true,
      }),
    );
  }

  useEffect(() => {
    Animated.timing(entrance, {
      toValue: 1,
      duration: 280,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  }, [entrance]);

  useEffect(() => {
    const keyboardShown = Keyboard.addListener('keyboardDidShow', () => {
      if (noteFocused.current) {
        revealNote();
      }
    });
    const keyboardHidden = Keyboard.addListener('keyboardDidHide', () => {
      noteFocused.current = false;
    });
    return () => {
      keyboardShown.remove();
      keyboardHidden.remove();
    };
  }, []);

  const addVisit = useVisitStore(s => s.addVisit);
  const saving = useVisitStore(s => s.saving);

  const [shop, setShop] = useState('');
  const [note, setNote] = useState('');
  const [outcome, setOutcome] = useState<VisitOutcome>('Order placed');
  const [error, setError] = useState('');
  const [focusedField, setFocusedField] = useState<'shop' | 'note' | null>(
    null,
  );

  async function submit() {
    const name = shop.trim();
    if (!name) {
      setError('Enter a shop name to continue.');
      return;
    }
    setError('');
    try {
      await addVisit({
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        shopName: name,
        outcome,
        note: note.trim(),
        createdAt: new Date().toISOString(),
        syncStatus: 'pending',
        retryCount: 0,
      });
      navigation.goBack();
    } catch (e) {
      setError(
        e instanceof Error ? e.message : 'Could not save this visit.',
      );
    }
  }

  const showShopError = !!error && !shop.trim();

  return (
    <View style={styles.page}>
      <View
        style={[
          styles.header,
          {paddingTop: insets.top + 10, paddingHorizontal: horizontal},
        ]}>
        <View pointerEvents="none" style={styles.headerOrb} />
        <View style={styles.container}>
          <View style={styles.headerTopRow}>
            <PressableScale
              accessibilityRole="button"
              onPress={() => navigation.goBack()}
              scaleTo={0.95}
              style={styles.backPill}>
              <Text style={styles.backChevron}>‹</Text>
              <Text style={styles.backText}>Today’s visits</Text>
            </PressableScale>

            <View style={styles.offlineBadge}>
              <Text style={styles.offlineBadgeText}>DEVICE FIRST</Text>
            </View>
          </View>

          <Text style={styles.title}>Log a visit</Text>
          <Text style={styles.subtitle}>
            Your visit is saved on this device first.
          </Text>
        </View>
      </View>

      <KeyboardAvoidingView
        style={styles.keyboard}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <ScrollView
          ref={scrollRef}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[
            styles.content,
            {
              paddingHorizontal: horizontal,
              paddingBottom: Math.max(insets.bottom, 16) + 20,
            },
          ]}>
          <Animated.View
            style={[
              styles.container,
              {
                opacity: entrance,
                transform: [
                  {
                    translateY: entrance.interpolate({
                      inputRange: [0, 1],
                      outputRange: [12, 0],
                    }),
                  },
                ],
              },
            ]}>
            <View style={styles.card}>
              <View style={styles.labelRow}>
                <Text style={styles.label}>SHOP NAME</Text>
                <Text style={styles.counter}>{shop.length}/100</Text>
              </View>
              <View
                style={[
                  styles.inputShell,
                  focusedField === 'shop' && styles.inputShellFocused,
                  showShopError && styles.inputShellError,
                ]}>
                <TextInput
                  accessibilityLabel="Shop name"
                  value={shop}
                  onChangeText={value => {
                    setShop(value);
                    if (error && value.trim()) {
                      setError('');
                    }
                  }}
                  onFocus={() => setFocusedField('shop')}
                  onBlur={() => setFocusedField(null)}
                  placeholder="e.g. Greenway Market"
                  placeholderTextColor={colors.inkSubtle}
                  style={styles.input}
                  returnKeyType="next"
                  maxLength={100}
                />
                {shop.length > 0 && (
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Clear shop name"
                    hitSlop={8}
                    onPress={() => setShop('')}
                    style={styles.clearButton}>
                    <Text style={styles.clearText}>×</Text>
                  </Pressable>
                )}
              </View>
            </View>

            <View style={styles.card}>
              <Text style={styles.label}>VISIT OUTCOME</Text>
              <View style={styles.options}>
                {outcomes.map(item => {
                  const selected = outcome === item;
                  const meta = outcomeMeta[item];
                  return (
                    <PressableScale
                      key={item}
                      accessibilityRole="radio"
                      accessibilityState={{selected}}
                      onPress={() => setOutcome(item)}
                      scaleTo={0.98}
                      rippleColor="rgba(2, 92, 88, 0.08)"
                      style={[
                        styles.option,
                        selected && styles.optionSelected,
                      ]}>
                      <View
                        style={[
                          styles.optionIcon,
                          {
                            backgroundColor: selected ? colors.brand : meta.bg,
                            borderColor: selected ? colors.brand : meta.border,
                          },
                        ]}>
                        <Text
                          style={[
                            styles.optionGlyph,
                            {color: selected ? colors.mint : meta.color},
                          ]}>
                          {meta.glyph}
                        </Text>
                      </View>
                      <View style={styles.optionCopy}>
                        <Text
                          style={[
                            styles.optionText,
                            selected && styles.optionTextSelected,
                          ]}>
                          {item}
                        </Text>
                        <Text style={styles.optionHint}>{meta.hint}</Text>
                      </View>
                      <View
                        style={[
                          styles.radioOuter,
                          selected && styles.radioOuterSelected,
                        ]}>
                        {selected && <Text style={styles.radioCheck}>✓</Text>}
                      </View>
                    </PressableScale>
                  );
                })}
              </View>
            </View>

            <View
              style={styles.card}
              onLayout={event => {
                noteSectionY.current = event.nativeEvent.layout.y;
              }}>
              <View style={styles.labelRow}>
                <View style={styles.optionalRow}>
                  <Text style={styles.label}>NOTE</Text>
                  <View style={styles.optionalPill}>
                    <Text style={styles.optionalText}>OPTIONAL</Text>
                  </View>
                </View>
                <Text style={styles.counter}>{note.length}/500</Text>
              </View>
              <View
                style={[
                  styles.inputShell,
                  styles.noteShell,
                  focusedField === 'note' && styles.inputShellFocused,
                ]}>
                <TextInput
                  accessibilityLabel="Visit note"
                  value={note}
                  onChangeText={setNote}
                  onFocus={() => {
                    noteFocused.current = true;
                    setFocusedField('note');
                    revealNote();
                  }}
                  onBlur={() => {
                    noteFocused.current = false;
                    setFocusedField(null);
                  }}
                  placeholder="Add a detail to remember…"
                  placeholderTextColor={colors.inkSubtle}
                  style={[styles.input, styles.note]}
                  multiline
                  textAlignVertical="top"
                  maxLength={500}
                />
              </View>
            </View>

            {!!error && (
              <View accessibilityRole="alert" style={styles.errorBanner}>
                <Text style={styles.errorIcon}>!</Text>
                <Text style={styles.errorText}>{error}</Text>
              </View>
            )}

            <PressableScale
              accessibilityRole="button"
              disabled={saving}
              onPress={() => {
                submit().catch(() => undefined);
              }}
              scaleTo={0.975}
              rippleColor="rgba(166, 244, 207, 0.25)"
              containerStyle={[styles.ctaShadow, saving && styles.disabled]}
              style={styles.button}>
              {saving ? (
                <ActivityIndicator size="small" color={colors.mint} />
              ) : (
                <View style={styles.saveIconBadge}>
                  <Text style={styles.saveIconText}>✓</Text>
                </View>
              )}
              <Text style={styles.buttonText}>
                {saving ? 'Saving on device…' : 'Save visit'}
              </Text>
            </PressableScale>

            <Text style={styles.footnote}>
              Stored safely on this device and synced when online.
            </Text>
          </Animated.View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  page: {
    flex: 1,
    backgroundColor: colors.canvas,
  },
  container: {
    width: '100%',
    maxWidth: 680,
    alignSelf: 'center',
  },
  header: {
    backgroundColor: colors.brand,
    paddingBottom: 20,
    borderBottomLeftRadius: radius.xl,
    borderBottomRightRadius: radius.xl,
    overflow: 'hidden',
  },
  headerOrb: {
    position: 'absolute',
    width: 150,
    height: 150,
    borderRadius: 75,
    top: -60,
    right: -40,
    backgroundColor: 'rgba(166, 244, 207, 0.1)',
  },
  headerTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  backPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.14)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: radius.pill,
    paddingVertical: 6,
    paddingLeft: 10,
    paddingRight: 13,
    minHeight: 34,
  },
  backChevron: {
    color: colors.white,
    fontSize: 19,
    fontWeight: '600',
    lineHeight: 19,
    marginTop: -1,
  },
  backText: {
    color: colors.white,
    fontWeight: '700',
    fontSize: 13,
  },
  offlineBadge: {
    backgroundColor: colors.mintSoft,
    borderWidth: 1,
    borderColor: colors.mintBorder,
    borderRadius: radius.pill,
    paddingHorizontal: 9,
    paddingVertical: 4,
  },
  offlineBadgeText: {
    fontSize: 10,
    fontWeight: '800',
    color: colors.mint,
    letterSpacing: 0.7,
  },
  title: {
    fontSize: 26,
    fontWeight: '800',
    color: colors.white,
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 13,
    fontWeight: '500',
    color: colors.mint,
    marginTop: 4,
  },
  keyboard: {
    flex: 1,
  },
  content: {
    paddingTop: 16,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 16,
    marginBottom: 14,
    ...shadow.card,
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  optionalRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  label: {
    fontSize: 11,
    color: colors.inkSecondary,
    letterSpacing: 1,
    fontWeight: '800',
  },
  optionalPill: {
    backgroundColor: colors.surfaceInset,
    borderRadius: radius.xs,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  optionalText: {
    fontSize: 9,
    color: colors.inkMuted,
    fontWeight: '800',
    letterSpacing: 0.6,
  },
  counter: {
    fontSize: 11,
    fontWeight: '600',
    color: colors.inkSubtle,
    fontVariant: ['tabular-nums'],
  },
  inputShell: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.canvas,
    borderRadius: radius.md,
    borderWidth: 1.5,
    borderColor: colors.border,
    paddingHorizontal: 14,
    minHeight: 50,
  },
  inputShellFocused: {
    backgroundColor: colors.surface,
    borderColor: colors.brand,
  },
  inputShellError: {
    backgroundColor: colors.dangerSoft,
    borderColor: colors.danger,
  },
  noteShell: {
    alignItems: 'flex-start',
    paddingVertical: 10,
  },
  input: {
    flex: 1,
    color: colors.ink,
    fontSize: 15,
    fontWeight: '500',
    paddingVertical: 10,
  },
  note: {
    minHeight: 96,
    paddingVertical: 2,
    lineHeight: 21,
  },
  clearButton: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 8,
  },
  clearText: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.inkSecondary,
    lineHeight: 18,
  },
  options: {
    marginTop: 10,
    gap: 8,
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    backgroundColor: colors.canvas,
    borderWidth: 1.5,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: 12,
    paddingVertical: 11,
    minHeight: 56,
    overflow: 'hidden',
  },
  optionSelected: {
    backgroundColor: colors.brandSoft,
    borderColor: colors.brand,
  },
  optionIcon: {
    width: 34,
    height: 34,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  optionGlyph: {
    fontSize: 15,
    fontWeight: '800',
  },
  optionCopy: {
    flex: 1,
  },
  optionText: {
    fontSize: 14,
    color: colors.ink,
    fontWeight: '700',
  },
  optionTextSelected: {
    color: colors.brandDark,
  },
  optionHint: {
    fontSize: 12,
    color: colors.inkMuted,
    marginTop: 1,
  },
  radioOuter: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: colors.borderStrong,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioOuterSelected: {
    backgroundColor: colors.brand,
    borderColor: colors.brand,
  },
  radioCheck: {
    color: colors.white,
    fontSize: 12,
    fontWeight: '900',
    lineHeight: 14,
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.dangerSoft,
    borderWidth: 1,
    borderColor: colors.dangerBorder,
    borderRadius: radius.md,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 14,
    gap: 9,
  },
  errorIcon: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: colors.danger,
    color: colors.white,
    fontSize: 12,
    fontWeight: '800',
    textAlign: 'center',
    lineHeight: 20,
    overflow: 'hidden',
  },
  errorText: {
    flex: 1,
    color: colors.danger,
    fontSize: 13,
    fontWeight: '600',
  },
  ctaShadow: {
    borderRadius: radius.lg,
    backgroundColor: colors.brand,
    marginTop: 4,
    ...shadow.cta,
  },
  button: {
    flexDirection: 'row',
    backgroundColor: colors.brand,
    borderRadius: radius.lg,
    minHeight: 56,
    paddingHorizontal: 20,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    overflow: 'hidden',
  },
  disabled: {
    opacity: 0.72,
  },
  saveIconBadge: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: colors.mint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveIconText: {
    color: colors.brandDark,
    fontSize: 13,
    fontWeight: '900',
    lineHeight: 15,
  },
  buttonText: {
    color: colors.white,
    fontSize: 16,
    fontWeight: '700',
  },
  footnote: {
    fontSize: 12,
    color: colors.inkMuted,
    textAlign: 'center',
    marginTop: 12,
  },
});
