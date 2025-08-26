import { MaterialIcons } from '@expo/vector-icons';
import auth from '@react-native-firebase/auth';
import firestore from '@react-native-firebase/firestore';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
    Alert,
    Dimensions,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';

interface Item {
  id: string;
  name: string;
  description: string;
  tag: string;
  createdBy: { uid: string; email: string | null };
  createdAt?: any;
}

const { width } = Dimensions.get('window');
const CARD_WIDTH = (width - 60) / 2;

export default function Items() {
  const router = useRouter();

  const [itemName, setItemName] = useState('');
  const [itemDescription, setItemDescription] = useState('');
  const [itemTag, setItemTag] = useState('');
  const [message, setMessage] = useState('');
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [items, setItems] = useState<Item[]>([]);

  useEffect(() => {
    const unsubscribeAuth = auth().onAuthStateChanged(user => {
      if (user) {
        setUserEmail(user.email);
        const unsubscribeItems = firestore()
          .collection('items')
          .where('createdBy.uid', '==', user.uid)
          .orderBy('createdAt', 'desc')
          .onSnapshot(snapshot => {
            const userItems: Item[] = snapshot.docs.map(doc => ({
              id: doc.id,
              ...(doc.data() as Omit<Item, 'id'>),
            }));
            setItems(userItems);
          });

        return () => unsubscribeItems();
      } else {
        router.replace('/');
      }
    });

    return unsubscribeAuth;
  }, []);

  async function handleSubmit() {
    if (!itemName || !itemDescription || !itemTag) {
      setMessage('Please fill out all fields.');
      return;
    }

    const currentUser = auth().currentUser;

    try {
      await firestore().collection('items').add({
        name: itemName,
        description: itemDescription,
        tag: itemTag,
        createdBy: {
          uid: currentUser?.uid,
          email: currentUser?.email,
        },
        createdAt: firestore.FieldValue.serverTimestamp(),
      });

      setMessage(`Item "${itemName}" submitted successfully!`);
      setItemName('');
      setItemDescription('');
      setItemTag('');
    } catch (error: any) {
      setMessage(`Error: ${error.message}`);
    }
  }

  async function handleDelete(itemId: string) {
    Alert.alert('Delete Item', 'Are you sure you want to delete this item?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await firestore().collection('items').doc(itemId).delete();
          } catch (error: any) {
            setMessage(`Error: ${error.message}`);
          }
        },
      },
    ]);
  }

  const tagColors = (tag: string) => {
    const colors: { [key: string]: string } = {
      important: '#ff6fa3',
      optional: '#4fc1a6',
      new: '#ffd6e0',
      default: '#a0e7e5',
    };
    return colors[tag.toLowerCase()] || colors.default;
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Form Section */}
        <View style={styles.formCard}>
          <Text style={styles.title}>Add New Item</Text>
          <Text style={styles.subtitle}>Logged in as {userEmail}</Text>

          <TextInput
            style={styles.input}
            placeholder="Item Name"
            placeholderTextColor="#aaa"
            value={itemName}
            onChangeText={setItemName}
          />

          <TextInput
            style={[styles.input, { height: 80 }]}
            placeholder="Item Description"
            placeholderTextColor="#aaa"
            multiline
            value={itemDescription}
            onChangeText={setItemDescription}
          />

          <TextInput
            style={styles.input}
            placeholder="Item Tag"
            placeholderTextColor="#aaa"
            value={itemTag}
            onChangeText={setItemTag}
          />

          {message ? <Text style={styles.message}>{message}</Text> : null}

          <TouchableOpacity style={styles.button} onPress={handleSubmit}>
            <Text style={styles.buttonText}>Submit Item</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.button, styles.logoutButton]}
            onPress={() => auth().signOut().then(() => router.replace('/'))}
          >
            <Text style={[styles.buttonText, { color: '#ff6fa3' }]}>Logout</Text>
          </TouchableOpacity>
        </View>

        {/* Items Grid Section */}
        <Text style={styles.sectionTitle}>Your Items</Text>
        {items.length === 0 ? (
          <Text style={styles.noItems}>No items submitted yet.</Text>
        ) : (
          <View style={styles.gridContainer}>
            {items.map(item => (
              <View key={item.id} style={styles.itemCard}>
                <View style={styles.itemContent}>
                  <Text style={styles.itemName}>{item.name}</Text>
                  <Text style={styles.itemDescription}>{item.description}</Text>
                  <View
                    style={[
                      styles.tagBadge,
                      { backgroundColor: tagColors(item.tag) },
                    ]}
                  >
                    <Text style={styles.tagText}>{item.tag}</Text>
                  </View>
                </View>
                <TouchableOpacity
                  style={styles.deleteButton}
                  onPress={() => handleDelete(item.id)}
                >
                  <MaterialIcons name="delete" size={20} color="#fff" />
                </TouchableOpacity>
              </View>
            ))}
          </View>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#dffaf4' },
  scrollContent: { padding: 20, paddingBottom: 40 },

  formCard: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 20,
    marginBottom: 25,
    shadowColor: '#a0e7e5',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.2,
    shadowRadius: 5,
    elevation: 5,
  },

  title: {
    fontSize: 28,
    fontWeight: '700',
    color: '#ff6fa3',
    textAlign: 'center',
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 14,
    color: '#4fc1a6',
    textAlign: 'center',
    marginBottom: 20,
  },

  input: {
    borderWidth: 1,
    borderColor: '#c8f1e7',
    backgroundColor: '#e0f8f3',
    borderRadius: 15,
    padding: 12,
    marginBottom: 15,
    fontSize: 15,
    color: '#333',
  },

  message: {
    color: '#ff6fa3',
    textAlign: 'center',
    marginBottom: 12,
    fontWeight: '500',
  },

  button: {
    backgroundColor: '#4fc1a6',
    padding: 14,
    borderRadius: 15,
    marginBottom: 10,
    alignItems: 'center',
  },
  logoutButton: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#ff6fa3',
  },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: '600' },

  sectionTitle: {
    fontSize: 22,
    fontWeight: '600',
    marginBottom: 15,
    color: '#ff6fa3',
  },
  noItems: {
    textAlign: 'center',
    color: '#999',
    fontStyle: 'italic',
  },

  gridContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },

  itemCard: {
    width: CARD_WIDTH,
    backgroundColor: '#fff',
    padding: 15,
    borderRadius: 20,
    marginBottom: 15,
    shadowColor: '#a0e7e5',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 3,
  },
  itemContent: {},
  itemName: { fontSize: 16, fontWeight: '700', color: '#ff6fa3' },
  itemDescription: { fontSize: 13, color: '#555', marginTop: 4 },

  tagBadge: {
    marginTop: 8,
    borderRadius: 12,
    paddingVertical: 4,
    paddingHorizontal: 8,
    alignSelf: 'flex-start',
  },
  tagText: { color: '#fff', fontSize: 12, fontWeight: '600' },

  deleteButton: {
    position: 'absolute',
    top: 10,
    right: 10,
    backgroundColor: '#ff6fa3',
    padding: 5,
    borderRadius: 10,
  },
});
