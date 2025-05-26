import { useState, useEffect } from 'react';

/**
 * Custom hook for persistent state management across sessions
 * 
 * @param {string} key - Storage key for the state
 * @param {any} initialValue - Initial value if no stored value exists
 * @param {Object} options - Additional options
 * @param {string} options.storageType - 'local' or 'session' storage
 * @param {boolean} options.serialize - Whether to serialize/deserialize the value
 * @param {Function} options.onLoad - Callback when state is loaded from storage
 * @param {Function} options.onSave - Callback when state is saved to storage
 * @returns {Array} [state, setState] - State value and setter function
 */
const usePersistentState = (
  key, 
  initialValue, 
  {
    storageType = 'local',
    serialize = true,
    onLoad = null,
    onSave = null
  } = {}
) => {
  // Get the appropriate storage object
  const storage = storageType === 'session' ? sessionStorage : localStorage;
  
  // Function to get the initial state
  const getInitialState = () => {
    try {
      // Get stored value
      const storedValue = storage.getItem(key);
      
      // If no stored value, return initial value
      if (storedValue === null) {
        return initialValue;
      }
      
      // Parse stored value if serialization is enabled
      const value = serialize ? JSON.parse(storedValue) : storedValue;
      
      // Call onLoad callback if provided
      if (onLoad) {
        onLoad(value);
      }
      
      return value;
    } catch (error) {
      console.error(`Error loading persistent state for key '${key}':`, error);
      return initialValue;
    }
  };
  
  // Initialize state with stored value or initial value
  const [state, setState] = useState(getInitialState);
  
  // Update storage when state changes
  useEffect(() => {
    try {
      // Serialize value if needed
      const valueToStore = serialize ? JSON.stringify(state) : state;
      
      // Store the value
      storage.setItem(key, valueToStore);
      
      // Call onSave callback if provided
      if (onSave) {
        onSave(state);
      }
    } catch (error) {
      console.error(`Error saving persistent state for key '${key}':`, error);
    }
  }, [key, state, serialize, storage, onSave]);
  
  return [state, setState];
};

export default usePersistentState;
