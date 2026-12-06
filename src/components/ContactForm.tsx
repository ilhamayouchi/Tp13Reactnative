import React, { useEffect, useState } from 'react';
import { View, TextInput, Button, Text, Keyboard, StyleSheet } from 'react-native';
import type { ContactInput } from '../database';

type Props = {
  initialData?: ContactInput;
  // Doit renvoyer true si l'enregistrement a réussi
  onSubmit: (data: ContactInput) => Promise<boolean>;
  onCancel?: () => void;
};

export const ContactForm: React.FC<Props> = ({ initialData, onSubmit, onCancel }) => {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  // Pré-remplit en mode édition, vide sinon
  useEffect(() => {
    setName(initialData?.name ?? '');
    setPhone(initialData?.phone ?? '');
    setEmail(initialData?.email ?? '');
    setErrorMessage('');
  }, [initialData]);

  const handlePress = async () => {
    if (!name.trim() || !phone.trim()) {
      setErrorMessage('Nom et téléphone obligatoires.');
      return;
    }
    setErrorMessage('');
    Keyboard.dismiss();
    const ok = await onSubmit({ name, phone, email });
    if (ok && !initialData) {
      setName('');
      setPhone('');
      setEmail('');
    }
  };

  return (
    <View style={styles.container}>
      <TextInput placeholder="Nom" value={name} onChangeText={setName} style={styles.input} />
      <TextInput
        placeholder="Téléphone"
        value={phone}
        onChangeText={setPhone}
        style={styles.input}
        keyboardType="phone-pad"
      />
      <TextInput
        placeholder="Email (optionnel)"
        value={email}
        onChangeText={setEmail}
        style={styles.input}
        keyboardType="email-address"
        autoCapitalize="none"
      />
      {errorMessage ? <Text style={styles.error}>{errorMessage}</Text> : null}
      <Button title={initialData ? 'Modifier' : 'Enregistrer'} onPress={handlePress} />
      {initialData && onCancel ? (
        <View style={styles.cancel}>
          <Button title="Annuler" color="#888" onPress={onCancel} />
        </View>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { marginBottom: 10 },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    padding: 8,
    marginBottom: 10,
    borderRadius: 5,
    backgroundColor: '#fff',
  },
  error: { color: '#d9534f', marginBottom: 10 },
  cancel: { marginTop: 8 },
});