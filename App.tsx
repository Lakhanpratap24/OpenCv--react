import React, {useState} from 'react';
import {
  SafeAreaView,
  Button,
  Image,
  StyleSheet,
  Text,
  NativeModules,
} from 'react-native';
import {launchImageLibrary} from 'react-native-image-picker';

const {OpenCVModule} = NativeModules;

export default function App() {
  const [original, setOriginal] = useState<string | null>(null);
  const [processed, setProcessed] = useState<string | null>(null);
  const [status, setStatus] = useState('Pick an image to start');

  const pickImage = async () => {
    setProcessed(null);
    setStatus('Opening gallery...');

    const result = await launchImageLibrary({mediaType: 'photo'});

    if (result.didCancel) {
      setStatus('Cancelled');
      return;
    }

    if (result.assets && result.assets[0].uri) {
      const uri = result.assets[0].uri;
      setOriginal(uri);
      setStatus('Converting to grayscale...');

      // Android needs actual file path, not content://
      const path = uri.replace('file://', '');

      OpenCVModule.convertToGray(path)
        .then((outPath: string) => {
          setProcessed('file://' + outPath);
          setStatus('Done ✅');
        })
        .catch((err: any) => {
          setStatus('Error: ' + err.message);
        });
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.text}>{status}</Text>
      <Button title="Pick Image" onPress={pickImage} />

      {original && (
        <>
          <Text style={styles.label}>Original:</Text>
          <Image source={{uri: original}} style={styles.image} />
        </>
      )}

      {processed && (
        <>
          <Text style={styles.label}>Grayscale:</Text>
          <Image source={{uri: processed}} style={styles.image} />
        </>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 10,
    backgroundColor: '#121212',
  },
  text: {
    color: 'white',
    marginBottom: 10,
  },
  label: {
    marginTop: 15,
    color: '#bbb',
  },
  image: {
    width: 250,
    height: 250,
    marginTop: 10,
    resizeMode: 'contain',
  },
});
