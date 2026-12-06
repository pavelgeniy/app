import { Redirect } from 'expo-router';

/** Placeholder: the "+" tab opens the /add sheet instead of this screen. */
export default function AddTab() {
  return <Redirect href="/add" />;
}
