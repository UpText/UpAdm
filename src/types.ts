export type FieldView = "list" | "edit" | "create" | "show";

export interface FieldConfig {
  source: string;
  type:
    | "string"
    | "number"
    | "date"
    | "boolean"
    | "reference"
    | "custom"
    | "image";
  view: FieldView[];
  validators?: string[];
  reference?: string;
  label?: string;
  component?: string;
  props?: Record<string, any>;
  visibleIf?: { source: string; value: any };

}

export interface ResourceSchema {
  name: string;
  icon?: string;
  options?: Record<string, any>;
  recordRepresentation?: string;
  fields: FieldConfig[];
  layout?: "simple" | "tabs";
  ui?: {
    icon?: string;
    uiFields?: Record<string, any>[];
  };
}

export function addPropsFrom<T extends object>(
  cfg: FieldConfig,
  source: T,
  keys: (keyof T)[]
): FieldConfig {
  const picked = Object.fromEntries(keys.map(k => [k, (source as any)[k]]));
  return {
    ...cfg,
    props: { ...(cfg.props ?? {}), ...picked },
  };
}