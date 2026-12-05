import { en } from "./en";
import { pt } from "./pt";
import type { Lang } from "./locale";

export const messages = { pt, en };
export const copy = (lang: Lang = "pt") => messages[lang];
