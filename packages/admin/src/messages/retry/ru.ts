import type { Messages } from "../../i18n/core";
import type * as en from "./en";

export const retry: Messages<typeof en.retry> = {
  requested: (product, seconds) => `${product}: нужно подождать ${seconds} с — страница обновится сама.`,
  again: (seconds) => `Попробуем ещё раз через ${seconds} с — страница обновится сама.`,
  repeat: (seconds) => `Повторим через ${seconds} с — страница обновится сама.`,
  refreshing: "Обновляем…",
  busy: (product, attempted) => `${product}: ${attempted ? "всё ещё" : "сейчас"} слишком много запросов. Попробуйте ещё раз чуть позже.`,
  manual: "Попробуйте ещё раз.",
};

export const unavailable: Messages<typeof en.unavailable> = {
  limited: (product) => `${product}: сейчас слишком много запросов.`,
  unreachable: (product) => `${product}: нет ответа.`,
  setup: (product) => `${product}: сейчас запросы не принимаются — администратору нужно закончить настройку.`,
  other: (product) => `${product}: ответ не получен.`,
};
