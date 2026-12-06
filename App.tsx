import React, { useEffect, useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import {
  View,
  Text,
  Button,
  ActivityIndicator,
  Alert,
  StyleSheet,
} from 'react-native';
import {
  createTables,
  createIndexes,
  insertContact,
  updateContact,
  getContactById,
  getAllContacts,
  insertMultipleContacts,
  Contact,
  ContactInput,
} from './src/database';
import { ContactProvider, useContact } from './src/context/ContactContext';
import { ContactForm } from './src/components/ContactForm';
import { ContactList } from './src/components/ContactList';

function Home() {
  const { refresh } = useContact();
  const [editing, setEditing] = useState<Contact | null>(null);

  const handleSubmit = async (data: ContactInput): Promise<boolean> => {
    try {
      if (editing) {
        await updateContact(editing.id, data.name, data.phone, data.email);
        setEditing(null);
        Alert.alert('Succès', 'Contact modifié');
      } else {
        await insertContact(data.name, data.phone, data.email);
        Alert.alert('Succès', 'Contact ajouté');
      }
      refresh();
      return true;
    } catch (e) {
      Alert.alert('Erreur', "Impossible d'enregistrer le contact");
      return false;
    }
  };

  const handleSelect = async (id: number) => {
    const contact = await getContactById(id);
    if (contact) setEditing(contact);
  };

  // --- Outils de test (étapes transaction et performances) ---
  const seed500 = async () => {
    const batch: ContactInput[] = Array.from({ length: 500 }, (_, i) => ({
      name: `Contact ${String(i + 1).padStart(3, '0')}`,
      phone: `06${String(10000000 + i)}`,
      email: `contact${i + 1}@exemple.com`,
    }));
    try {
      await insertMultipleContacts(batch);
      console.time('getAllContacts');
      await getAllContacts();
      console.timeEnd('getAllContacts');
      refresh();
      Alert.alert('Succès', '500 contacts ajoutés (la liste affiche les 100 premiers)');
    } catch (e) {
      Alert.alert('Erreur', "Impossible d'ajouter les contacts de test");
    }
  };

  const testRollback = async () => {
    try {
      await insertMultipleContacts([
        { name: 'Valide', phone: '0600000000' },
        { name: '', phone: '0611111111' }, // invalide -> annule tout
      ]);
      Alert.alert('Inattendu', 'La transaction aurait dû échouer');
    } catch (e) {
      refresh();
      Alert.alert('Rollback OK', "Transaction annulée : « Valide » n'a pas été ajouté.");
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Contacts SQLite</Text>

      <ContactForm
        initialData={editing ?? undefined}
        onSubmit={handleSubmit}
        onCancel={() => setEditing(null)}
      />

      <View style={styles.tools}>
        <Button title="+500 (test)" onPress={seed500} />
        <Button title="Test rollback" onPress={testRollback} />
      </View>

      <ContactList
        onSelect={handleSelect}
        onDeleted={(id) => {
          if (editing?.id === id) setEditing(null);
        }}
      />
    </View>
  );
}

export default function App() {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        await createTables();
        await createIndexes();
      } catch (e) {
        Alert.alert('Erreur', "Impossible d'initialiser la base de données");
      } finally {
        setReady(true);
      }
    })();
  }, []);

  if (!ready) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <ContactProvider>
      <Home />
      <StatusBar style="auto" />
    </ContactProvider>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, paddingTop: 50, backgroundColor: '#f5f5f5' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  title: { fontSize: 22, fontWeight: 'bold', textAlign: 'center', marginBottom: 15 },
  tools: { flexDirection: 'row', justifyContent: 'space-around', marginBottom: 10 },
});