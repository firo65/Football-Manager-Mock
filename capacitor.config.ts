import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.seancehaver.girlscantplay',
  appName: "Girls Can't Play!",
  webDir: 'dist',
  android: {
    backgroundColor: '#14110f',
    allowMixedContent: false,
  },
};

export default config;
