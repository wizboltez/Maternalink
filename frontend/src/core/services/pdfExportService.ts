import { Alert } from 'react-native';
import * as FileSystem from 'expo-file-system/legacy';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import contractionApi from '../../features/contraction-monitoring/api/contractionApi';
import { API_BASE_URL } from '../config/api';

export async function printSessionPdf(sessionId: string): Promise<void> {
  try {
    const token = contractionApi.getAuthToken();
    if (!token) {
      Alert.alert('Export Failed', 'You must be signed in to export a report.');
      return;
    }

    const fileName = `maternalink_session_${sessionId}.pdf`;
    const localUri = `${FileSystem.cacheDirectory}${fileName}`;

    const downloadRes = await FileSystem.downloadAsync(
      `${API_BASE_URL}/monitoring/export/pdf/${sessionId}`,
      localUri,
      {
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: 'application/pdf',
        },
      }
    );

    if (downloadRes.status !== 200) {
      throw new Error(`Server returned status ${downloadRes.status}`);
    }

    try {
      await Print.printAsync({ uri: downloadRes.uri });
    } catch (printErr) {
      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(downloadRes.uri, {
          mimeType: 'application/pdf',
          dialogTitle: 'Maternalink Session Report',
          UTI: 'com.adobe.pdf',
        });
      } else {
        throw printErr;
      }
    }
  } catch (err: any) {
    Alert.alert(
      'PDF Export Failed',
      err?.message || 'Unable to generate or print the session report.'
    );
  }
}

export async function printAllSessionsPdf(): Promise<void> {
  try {
    const token = contractionApi.getAuthToken();
    if (!token) {
      Alert.alert('Export Failed', 'You must be signed in to export a report.');
      return;
    }

    const fileName = 'maternalink_full_history.pdf';
    const localUri = `${FileSystem.cacheDirectory}${fileName}`;

    const downloadRes = await FileSystem.downloadAsync(
      `${API_BASE_URL}/monitoring/export/pdf-all`,
      localUri,
      {
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: 'application/pdf',
        },
      }
    );

    if (downloadRes.status !== 200) {
      throw new Error(`Server returned status ${downloadRes.status}`);
    }

    try {
      await Print.printAsync({ uri: downloadRes.uri });
    } catch (printErr) {
      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(downloadRes.uri, {
          mimeType: 'application/pdf',
          dialogTitle: 'Maternalink Full Session History',
          UTI: 'com.adobe.pdf',
        });
      } else {
        throw printErr;
      }
    }
  } catch (err: any) {
    Alert.alert(
      'PDF Export Failed',
      err?.message || 'Unable to generate or print the combined session report.'
    );
  }
}

