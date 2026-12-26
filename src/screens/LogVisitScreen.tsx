import React, {useEffect, useRef, useState} from 'react';
import {View, Text, TextInput, Pressable, ScrollView, StyleSheet, KeyboardAvoidingView, Platform, useWindowDimensions, Keyboard} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import type {ScrollViewInstance} from 'react-native';
import {NativeStackScreenProps} from '@react-navigation/native-stack';
import {RootStackParamList} from '../../App';
import {outcomes, VisitOutcome} from '../types/visit';
import {useVisitStore} from '../store/visitStore';

type Props = NativeStackScreenProps<RootStackParamList, 'LogVisit'>;
export function LogVisitScreen({navigation}: Props) {
  const {width} = useWindowDimensions();
  const horizontal = width < 360 ? 16 : width > 700 ? 32 : 22;
  const scrollRef = useRef<ScrollViewInstance>(null);
  const noteSectionY = useRef(0);
  const noteFocused = useRef(false);

  function revealNote() {
    requestAnimationFrame(() => scrollRef.current?.scrollTo({y: Math.max(0, noteSectionY.current - 12), animated: true}));
  }

  useEffect(() => {
    const keyboardShown = Keyboard.addListener('keyboardDidShow', () => {
      if (noteFocused.current) revealNote();
    });
    const keyboardHidden = Keyboard.addListener('keyboardDidHide', () => {noteFocused.current = false;});
    return () => {keyboardShown.remove(); keyboardHidden.remove();};
  }, []);
  const addVisit = useVisitStore(s => s.addVisit); const saving = useVisitStore(s => s.saving);
  const [shop, setShop] = useState(''); const [note, setNote] = useState(''); const [outcome, setOutcome] = useState<VisitOutcome>('Order placed'); const [error, setError] = useState('');
  async function submit() {
    const name = shop.trim(); if (!name) {setError('Enter a shop name to continue.'); return;}
    setError('');
    try {await addVisit({id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`, shopName: name, outcome, note: note.trim(), createdAt: new Date().toISOString(), syncStatus: 'pending', retryCount: 0}); navigation.goBack();}
    catch (e) {setError(e instanceof Error ? e.message : 'Could not save this visit.');}
  }
  return <SafeAreaView style={styles.page} edges={['top', 'bottom']}><KeyboardAvoidingView style={styles.keyboard} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}><ScrollView ref={scrollRef} keyboardShouldPersistTaps="handled" contentContainerStyle={[styles.content, {paddingHorizontal: horizontal}]}>
    <Pressable accessibilityRole="button" onPress={() => navigation.goBack()}><Text style={styles.back}>‹  Today’s visits</Text></Pressable>
    <Text style={styles.title}>Log a visit</Text><Text style={styles.subtitle}>Your visit is saved on this device first.</Text>
    <Text style={styles.label}>SHOP NAME</Text><TextInput accessibilityLabel="Shop name" value={shop} onChangeText={setShop} placeholder="e.g. Greenway Market" placeholderTextColor="#929bad" style={styles.input} returnKeyType="next" maxLength={100}/>
    <Text style={styles.label}>VISIT OUTCOME</Text><View style={styles.options}>{outcomes.map(item => <Pressable key={item} accessibilityRole="radio" accessibilityState={{selected: outcome === item}} onPress={() => setOutcome(item)} style={[styles.option, outcome === item && styles.selected]}><Text style={[styles.optionText, outcome === item && styles.selectedText]}>{item}</Text></Pressable>)}</View>
    <View onLayout={event => {noteSectionY.current = event.nativeEvent.layout.y;}}>
      <Text style={styles.label}>NOTE <Text style={styles.optional}>OPTIONAL</Text></Text>
      <TextInput accessibilityLabel="Visit note" value={note} onChangeText={setNote} onFocus={() => {noteFocused.current = true; revealNote();}} onBlur={() => {noteFocused.current = false;}} placeholder="Add a detail to remember…" placeholderTextColor="#929bad" style={[styles.input, styles.note]} multiline textAlignVertical="top" maxLength={500}/>
    </View>
    {!!error && <Text accessibilityRole="alert" style={styles.error}>{error}</Text>}
    <Pressable accessibilityRole="button" disabled={saving} onPress={() => {submit().catch(() => undefined);}} style={[styles.button, saving && styles.disabled]}><Text style={styles.buttonText}>{saving ? 'Saving on device…' : 'Save visit'}</Text></Pressable>
  </ScrollView></KeyboardAvoidingView></SafeAreaView>;
}
const styles = StyleSheet.create({page: {flex: 1, backgroundColor: '#f5f7fb'}, keyboard: {flex: 1}, content: {width: '100%', maxWidth: 680, alignSelf: 'center', paddingTop: 14, paddingBottom: 28}, back: {color: '#3157d5', fontWeight: '700', fontSize: 15, marginBottom: 20, minHeight: 28}, title: {fontSize: 27, fontWeight: '800', color: '#17233c'}, subtitle: {fontSize: 14, color: '#68758b', marginTop: 6, marginBottom: 20}, label: {fontSize: 11, color: '#64718a', letterSpacing: 1, fontWeight: '800', marginTop: 14, marginBottom: 9}, optional: {color: '#929bad', fontWeight: '600'}, input: {backgroundColor: '#fff', borderRadius: 12, paddingHorizontal: 14, paddingVertical: 13, color: '#17233c', borderColor: '#dfe5ef', borderWidth: 1, fontSize: 15, minHeight: 48}, options: {gap: 8}, option: {backgroundColor: '#fff', borderWidth: 1, borderColor: '#dfe5ef', borderRadius: 11, padding: 12, minHeight: 46, justifyContent: 'center'}, selected: {backgroundColor: '#eaf0ff', borderColor: '#3157d5'}, optionText: {color: '#43516a', fontWeight: '600'}, selectedText: {color: '#29469c'}, note: {height: 104}, button: {backgroundColor: '#3157d5', borderRadius: 14, padding: 16, minHeight: 52, alignItems: 'center', justifyContent: 'center', marginTop: 20}, disabled: {opacity: 0.6}, buttonText: {color: '#fff', fontSize: 16, fontWeight: '700'}, error: {color: '#b91c1c', marginTop: 10}});
