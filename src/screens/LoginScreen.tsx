import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { login } from '../utilities/apiCall';
import { getToken, getUser } from '../utilities/generalUtility';
import { setAuthenticated, setError } from '../redux/slices/authSlice';
import { useNavigation } from '@react-navigation/native';
import Toast from 'react-native-toast-message';
import * as Yup from 'yup';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import { RootState } from '../redux/store';

const validationSchema = Yup.object().shape({
  email: Yup.string().email('Invalid email format').required('Email is required'),
  password: Yup.string().min(6, 'Password must be at least 6 characters').required('Password is required'),
});

const LoginScreen = () => {
  const dispatch = useDispatch();
  const navigation = useNavigation<any>();
  const [form, setForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  const isLoading = useSelector((state: RootState) => state.loading.status);

  useEffect(() => {
    const checkAuth = async () => {
      const token = await getToken();
      const user = await getUser();
      if (token && user) {
        dispatch(setAuthenticated({ isAuthenticated: true, user }));
        navigation.navigate('InventoryList');
      }
    };
    checkAuth();
  }, [dispatch, navigation]);

  const handleChange = useCallback((name: string, value: string) => {
    setForm((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: '' }));
  }, []);

  const handleSubmit = useCallback(async () => {
    try {
      await validationSchema.validate(form, { abortEarly: false });
      const response = await login(dispatch, form);
      if (response) {
        const user = await getUser();
        dispatch(setAuthenticated({ isAuthenticated: true, user }));
        navigation.navigate('InventoryList');
        Toast.show({
          type: 'success',
          text1: 'Login Success',
          text2: 'You have successfully logged in.',
        });
      } else {
        dispatch(setError('Invalid email or password'));
        Toast.show({
          type: 'error',
          text1: 'Login Failed',
          text2: 'Invalid email or password',
        });
      }
    } catch (validationErrors: any) {
      const newErrors: { email?: string; password?: string } = {};
      if (validationErrors.inner) {
        validationErrors.inner.forEach((error: any) => {
          newErrors[error.path] = error.message;
        });
      }
      setErrors(newErrors);
      Toast.show({
        type: 'error',
        text1: 'Validation Error',
        text2: 'Please check your input fields.',
      });
    }
  }, [dispatch, form, navigation]);

  return (
    <KeyboardAwareScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Login</Text>
      <TextInput
        style={styles.input}
        placeholder="Email"
        value={form.email}
        onChangeText={(value) => handleChange('email', value)}
        keyboardType="email-address"
        autoCapitalize="none"
        autoCorrect={false}
      />
      {errors.email && <Text style={styles.error}>{errors.email}</Text>}
      <TextInput
        style={styles.input}
        placeholder="Password"
        value={form.password}
        onChangeText={(value) => handleChange('password', value)}
        secureTextEntry
        autoCapitalize="none"
        autoCorrect={false}
      />
      {errors.password && <Text style={styles.error}>{errors.password}</Text>}
      <TouchableOpacity
        style={[styles.button, isLoading && styles.buttonDisabled]}
        onPress={handleSubmit}
        disabled={isLoading}
      >
        <Text style={styles.buttonText}>{isLoading ? 'Logging in...' : 'Login'}</Text>
      </TouchableOpacity>
    </KeyboardAwareScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', padding: 20, backgroundColor: '#fff' },
  title: { fontSize: 24, textAlign: 'center', marginBottom: 20 },
  input: { height: 40, borderColor: 'gray', borderWidth: 1, marginBottom: 10, padding: 10 },
  error: { color: 'red', marginBottom: 10 },
  button: { backgroundColor: '#ED602D', padding: 10, borderRadius: 5, alignItems: 'center' },
  buttonDisabled: { backgroundColor: '#cccccc' },
  buttonText: { color: '#fff', fontSize: 16 },
});

export default LoginScreen;