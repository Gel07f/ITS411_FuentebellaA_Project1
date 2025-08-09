import { Ionicons } from "@expo/vector-icons"; // Icon library
import { useEffect, useState } from "react";
import { FlatList, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";

export default function TodoScreen() {
  const [userInput, setUserInput] = useState("");
  const [todos, setTodos] = useState([]);

  const addTodo = () => {
    if (userInput.trim() !== "") {
      setTodos([...todos, userInput]);
      setUserInput("");
    }
  };

  const deleteTodo = (index) => {
    const updatedTodos = todos.filter((_, i) => i !== index);
    setTodos(updatedTodos);
  };

  useEffect(() => {}, [todos]);

  return (
    <View style={{ padding: 20 }}>
      {/* Title with icon */}
      <View style={styles.header}>
        <Ionicons name="checkmark-done-circle-outline" size={28} color="#2e8b57" />
        <Text style={styles.title}>Angel's Todo-list</Text>
      </View>

      {/* Input */}
      <TextInput
        value={userInput}
        onChangeText={setUserInput}
        placeholder="Enter a todo..."
        style={styles.input}
      />

      {/* Add Button */}
      <TouchableOpacity style={styles.addButton} onPress={addTodo}>
        <Text style={styles.addButtonText}>Add</Text>
      </TouchableOpacity>

      {/* Todo List */}
      <FlatList
        data={todos}
        keyExtractor={(_, index) => index.toString()}
        renderItem={({ item, index }) => (
          <View style={styles.todoItem}>
            <Text style={{ flex: 1 }}>{item}</Text>
            <TouchableOpacity style={styles.deleteButton} onPress={() => deleteTodo(index)}>
              <Text style={{ color: "white" }}>Delete</Text>
            </TouchableOpacity>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 15,
  },
  title: {
    fontSize: 22,
    fontWeight: "bold",
    marginLeft: 8,
    color: "#2e8b57",
  },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    padding: 8,
    borderRadius: 5,
    marginBottom: 10,
  },
  addButton: {
    backgroundColor: "mintcream", 
    padding: 10,
    borderRadius: 5,
    alignItems: "center",
    marginBottom: 15,
  },
  addButtonText: {
    color: "#2e8b57", // Darker green for text
    fontWeight: "bold",
  },
  todoItem: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#f8f8f8",
    padding: 10,
    marginBottom: 5,
    borderRadius: 5,
  },
  deleteButton: {
    backgroundColor: "red",
    padding: 8,
    borderRadius: 5,
  },
});
