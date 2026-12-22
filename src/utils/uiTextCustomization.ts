export type UiTextOverrides = Record<string, string>;

export const customizeUiText = (_key: string, fallback: string, _overrides: UiTextOverrides) => fallback;

export const useUiTextOverrides = (): UiTextOverrides => ({});
