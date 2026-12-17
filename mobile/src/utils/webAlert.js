import { Alert, Platform } from 'react-native';

// react-native-web ships Alert.alert as an empty function, so on the website
// every message and confirmation would silently do nothing.
if (Platform.OS === 'web') {
  Alert.alert = (title, message, buttons) => {
    const text = [title, message].filter(Boolean).join('\n\n');
    const cancel = buttons?.find((b) => b.style === 'cancel');
    const action = buttons?.find((b) => b.style !== 'cancel');

    if (cancel && action) {
      const chosen = window.confirm(text) ? action : cancel;
      chosen.onPress?.();
      return;
    }
    window.alert(text);
    action?.onPress?.();
  };
}
