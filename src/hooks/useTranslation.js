import { useSettings } from "../context/SettingsContext";
import { translate } from "../utils/i18n";

/** t("key") returns the string for the active language, English by default. */
export function useTranslation() {
  const { settings } = useSettings();
  return (key) => translate(settings.language, key);
}
