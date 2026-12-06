import { File } from 'expo-file-system';
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import { Platform } from 'react-native';

import { LANGUAGE_NAMES, type Lang } from './i18n';
import { computeFlag, markerKey } from './markers';
import { CATEGORIES, type Category, type Flag, type Marker } from './types';

const API_URL = (process.env.EXPO_PUBLIC_API_URL ?? '').replace(/\/$/, '');
const APP_TOKEN = process.env.EXPO_PUBLIC_APP_TOKEN ?? '';

export type Upload = { mediaType: 'image/jpeg' | 'application/pdf'; data: string };

export type AnalyzeResult = {
  isLabReport: boolean;
  labName: string;
  date: string;
  summary: string;
  questions: string[];
  seeDoctorSoon: boolean;
  markers: Marker[];
};

export class AnalyzeError extends Error {
  constructor(public code: 'not_configured' | 'not_recognized' | 'too_large' | 'busy' | 'failed') {
    super(code);
  }
}

/** Shrinks a photo so a page of small print stays readable but the upload stays small. */
export async function photoToUpload(uri: string): Promise<Upload> {
  const ctx = ImageManipulator.manipulate(uri).resize({ width: 1600 });
  const img = await ctx.renderAsync();
  const saved = await img.saveAsync({ base64: true, compress: 0.75, format: SaveFormat.JPEG });
  if (!saved.base64) throw new AnalyzeError('failed');
  return { mediaType: 'image/jpeg', data: saved.base64 };
}

export async function pdfToUpload(uri: string, webBase64?: string): Promise<Upload> {
  if (Platform.OS === 'web') {
    const data = (webBase64 ?? uri).replace(/^data:.*?;base64,/, '');
    return { mediaType: 'application/pdf', data };
  }
  return { mediaType: 'application/pdf', data: await new File(uri).base64() };
}

type ApiMarker = {
  name: string;
  standard_name: string;
  value_text: string;
  value: number | null;
  unit: string;
  ref_low: number | null;
  ref_high: number | null;
  ref_text: string;
  flag: Flag;
  category: string;
  explanation: string;
};

type ApiResult = {
  is_lab_report: boolean;
  lab_name: string;
  collected_date: string;
  summary: string;
  questions_for_doctor: string[];
  see_doctor_soon: boolean;
  markers: ApiMarker[];
};

/** Sends report pages to our Worker, which reads them with Claude and explains them in the user's language. */
export async function analyzeReport(files: Upload[], lang: Lang): Promise<AnalyzeResult> {
  if (!API_URL) throw new AnalyzeError('not_configured');
  const body = JSON.stringify({
    language: LANGUAGE_NAMES[lang],
    files: files.map((f) => ({ media_type: f.mediaType, data: f.data })),
  });
  let res: Response;
  try {
    res = await fetch(`${API_URL}/analyze`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-app-token': APP_TOKEN },
      body,
    });
  } catch {
    throw new AnalyzeError('failed');
  }
  if (res.status === 413) throw new AnalyzeError('too_large');
  if (res.status === 422) throw new AnalyzeError('not_recognized');
  if (res.status === 429 || res.status === 503) throw new AnalyzeError('busy');
  if (!res.ok) throw new AnalyzeError('failed');

  const d = (await res.json()) as ApiResult;
  if (!d.is_lab_report || d.markers.length === 0) throw new AnalyzeError('not_recognized');
  return {
    isLabReport: d.is_lab_report,
    labName: d.lab_name,
    date: /^\d{4}-\d{2}-\d{2}$/.test(d.collected_date) ? d.collected_date : '',
    summary: d.summary,
    questions: d.questions_for_doctor,
    seeDoctorSoon: d.see_doctor_soon,
    markers: d.markers.map((m) => {
      const category = (CATEGORIES as readonly string[]).includes(m.category) ? (m.category as Category) : 'other';
      const flag = m.flag === 'unknown' ? computeFlag(m.value, m.ref_low, m.ref_high) : m.flag;
      return {
        key: markerKey(m.standard_name || m.name),
        name: m.name,
        value: m.value,
        valueText: m.value_text,
        unit: m.unit,
        refLow: m.ref_low,
        refHigh: m.ref_high,
        refText: m.ref_text,
        flag,
        category,
        explanation: m.explanation,
      };
    }),
  };
}
