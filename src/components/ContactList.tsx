import React, { useCallback, useEffect, useState } from 'react';
import {
  FlatList,
  Text,
  View,
  TouchableOpacity,
  Button,
  Alert,
  StyleSheet,
} from 'react-native';
import { getAllContacts, deleteContact, Contact } from '../database';
import { useContact } from '../context/ContactContext';

type Props = {
  onSelect: (id: number) => void;
  onDeleted?: (id: number) => void;
};

export const ContactList: React.FC<Props> = ({ onSelect, onDeleted }) => {
  const [contacts, setContacts] = useState<Contact[]>([]);
  const { refreshKey, refresh } = useContact();

  const load = useCallback(async () => {
    try {
      setContacts(await getAllContacts());
    } catch (e) {
      Alert.alert('Erreur', 'Impossible de charger les contacts.');
    }
  }, []);

  // Rechargé au montage et après chaque modification (refreshKey)
  useEffect(() => {
    load();
  }, [load, refreshKey]);

  const confirmDelete = (item: Contact) => {
    Alert.alert('Confirmation', `Supprimer ${item.name} ?`, [
      { text: 'Annuler', style: 'cancel' },
      {
        text: 'Supprimer',
        style: 'destructive',
        onPress: async () => {
          try {
            await deleteContact(item.id);
            onDeleted?.(item.id);
            refresh();
          } catch (e) {
            Alert.alert('Erreur', 'Impossible de supprimer le contact.');
          }
        },
      },
    ]);
  };

  const renderItem = ({ item }: { item: Contact }) => (
    <View style={styles.row}>
      <TouchableOpacity style={styles.item} onPress={() => onSelect(item.id)}>
        <Text style={styles.name}>{item.name}</Text>
        <Text>{item.phone}</Text>
        {item.email ? <Text style={styles.email}>{item.email}</Text> : null}
      </TouchableOpacity>
      <Button title="X" color="red" onPress={() => confirmDelete(item)} />
    </View>
  );

  return (
    <FlatList
      data={contacts}
      keyExtractor={(item) => item.id.toString()}
      renderItem={renderItem}
      ListEmptyComponent={<Text style={styles.empty}>Aucun contact</Text>}
    />
  );
};

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderColor: '#eee',
    backgroundColor: '#fff',
  },
  item: { flex: 1, padding: 10 },
  name: { fontWeight: 'bold' },
  email: { color: '#666' },
  empty: { textAlign: 'center', marginTop: 20, color: '#888' },
});