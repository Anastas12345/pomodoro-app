import React, { useEffect, useState } from 'react';
import {
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  Vibration,
  View,
} from 'react-native';

export default function App() {
  const [workMinutes, setWorkMinutes] = useState<string>('25');
  const [breakMinutes, setBreakMinutes] = useState<string>('5');
  const [durations, setDurations] = useState<{ work: number; break: number }>({
    work: 25,
    break: 5,
  });

  const [totalSeconds, setTotalSeconds] = useState<number>(25 * 60);
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [isWork, setIsWork] = useState<boolean>(true);
  const [workError, setWorkError] = useState<string>('');
  const [breakError, setBreakError] = useState<string>('');

  // 🔹 Перевірка правильності введення хвилин
  function parseMinutes(val: string): number | null {
    const onlyDigits = (val ?? '').replace(/\D/g, '');
    if (onlyDigits === '') return null;
    const n = parseInt(onlyDigits, 10);
    if (Number.isNaN(n) || n < 1 || n > 180) return null;
    return n;
  }

  // 🔹 Основна логіка таймера
  useEffect(() => {
    let timerId: ReturnType<typeof setInterval> | undefined;

    if (isRunning) {
      timerId = setInterval(() => {
        setTotalSeconds((prev) => {
          if (prev > 0) return prev - 1;

          // Перемикаємо між Work / Break
          Vibration.vibrate();
          const nextIsWork = !isWork;
          setIsWork(nextIsWork);
          const nextMinutes = nextIsWork ? durations.work : durations.break;
          return nextMinutes * 60;
        });
      }, 1000);
    }

    return () => {
      if (timerId) clearInterval(timerId);
    };
  }, [isRunning, isWork, durations]);

  // 🔹 Кнопки управління
  const toggleStartPause = () => {
    Keyboard.dismiss();
    setIsRunning((prev) => !prev);
  };

  const resetTimer = () => {
    Keyboard.dismiss();
    setIsRunning(false);
    setIsWork(true);
    setTotalSeconds(durations.work * 60);
    setWorkError('');
    setBreakError('');
  };

  const applySettings = () => {
    const w = parseMinutes(workMinutes);
    const b = parseMinutes(breakMinutes);
    setWorkError(w === null ? 'Введіть число 1–180' : '');
    setBreakError(b === null ? 'Введіть число 1–180' : '');

    if (w === null || b === null) return;

    setDurations({ work: w, break: b });
    Keyboard.dismiss();
    setIsRunning(false);
    setIsWork(true);
    setTotalSeconds(w * 60);
    setWorkMinutes(String(w));
    setBreakMinutes(String(b));
  };

  // 🔹 Форматування часу
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  const formattedTime = `${minutes.toString().padStart(2, '0')}:${seconds
    .toString()
    .padStart(2, '0')}`;

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContainer}
        keyboardShouldPersistTaps="handled"
      >
        <View
          style={[
            styles.container,
            { backgroundColor: isWork ? '#ff4c4c' : '#4CAF50' },
          ]}
        >
          <Text style={styles.title}>{isWork ? 'Work Time' : 'Break Time'}</Text>

          <Text style={styles.timer}>{formattedTime}</Text>

          <View style={styles.buttonRow}>
            <TouchableOpacity style={styles.button} onPress={toggleStartPause}>
              <Text style={styles.buttonText}>{isRunning ? 'Pause' : 'Start'}</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.button} onPress={resetTimer}>
              <Text style={styles.buttonText}>Reset</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.inputs}>
            <View style={styles.inputRow}>
              <Text style={styles.label}>Work (min):</Text>
              <TextInput
                style={[styles.input, workError ? styles.inputError : null]}
                keyboardType="numeric"
                value={workMinutes}
                onChangeText={setWorkMinutes}
                placeholder="25"
                returnKeyType="done"
                onSubmitEditing={applySettings}
              />
            </View>
            {workError ? <Text style={styles.errorText}>{workError}</Text> : null}

            <View style={styles.inputRow}>
              <Text style={styles.label}>Break (min):</Text>
              <TextInput
                style={[styles.input, breakError ? styles.inputError : null]}
                keyboardType="numeric"
                value={breakMinutes}
                onChangeText={setBreakMinutes}
                placeholder="5"
                returnKeyType="done"
                onSubmitEditing={applySettings}
              />
            </View>
            {breakError ? <Text style={styles.errorText}>{breakError}</Text> : null}

            <TouchableOpacity
              style={[styles.button, { marginTop: 10 }]}
              onPress={applySettings}
            >
              <Text style={styles.buttonText}>Set Time</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

// 🔹 Стилі
const styles = StyleSheet.create({
  scrollContainer: {
    flexGrow: 1,
    justifyContent: 'center',
  },
  container: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  title: { fontSize: 28, color: '#fff', marginBottom: 20, fontWeight: 'bold' },
  timer: { fontSize: 80, color: '#fff', fontWeight: 'bold', marginBottom: 40 },
  buttonRow: { flexDirection: 'row', gap: 16 },
  button: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 10,
    marginHorizontal: 6,
    alignItems: 'center',
  },
  buttonText: { color: '#fff', fontSize: 18, fontWeight: '600' },
  inputs: { marginTop: 28, alignItems: 'center', marginBottom: 30 },
  inputRow: { flexDirection: 'row', alignItems: 'center', marginVertical: 6 },
  label: { color: '#fff', fontSize: 18, marginRight: 8 },
  input: {
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 10,
    width: 110,
    textAlign: 'center',
    fontSize: 18,
  },
  inputError: {
    borderWidth: 2,
    borderColor: '#ffdddd',
  },
  errorText: {
    color: '#ffe0e0',
    marginTop: 2,
    marginBottom: 6,
  },
});
