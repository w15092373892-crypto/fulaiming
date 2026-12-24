import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.pathology.shua',
  appName: '病理刷刷乐',
  webDir: 'dist',
  server: {
    androidScheme: 'https',
  },
  android: {
    backgroundColor: '#FAF9F6',
  },
  ios: {
    backgroundColor: '#FAF9F6',
    contentInset: 'automatic',
  },
};

export default config;
