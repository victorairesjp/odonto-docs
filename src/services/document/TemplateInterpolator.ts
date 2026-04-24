import type { TemplateVariable } from '@/types';

export type TemplateData = Record<string, unknown>;

export interface InterpolationResult {
  output: string;
  missingRequired: string[];
  unknownKeys: string[];
}

const PLACEHOLDER_REGEX = /\{\{\s*([A-Z0-9_.]+)\s*\}\}/g;

export class TemplateInterpolator {
  static interpolate(
    template: string,
    data: TemplateData,
    schema: TemplateVariable[] = [],
  ): InterpolationResult {
    const required = new Set(
      schema.filter((v) => v.required).map((v) => v.key),
    );
    const known = new Set(schema.map((v) => v.key));
    const seen = new Set<string>();
    const unknownKeys: string[] = [];

    const output = template.replace(PLACEHOLDER_REGEX, (_match, rawKey) => {
      const key = String(rawKey);
      seen.add(key);

      if (schema.length > 0 && !known.has(key)) {
        unknownKeys.push(key);
      }

      const value = TemplateInterpolator.resolvePath(data, key);
      if (value === undefined || value === null || value === '') {
        const fallback = schema.find((v) => v.key === key)?.defaultValue;
        return fallback !== undefined ? String(fallback) : '';
      }
      return String(value);
    });

    const missingRequired = [...required].filter((k) => {
      const v = TemplateInterpolator.resolvePath(data, k);
      return v === undefined || v === null || v === '';
    });

    return { output, missingRequired, unknownKeys };
  }

  static extractKeys(template: string): string[] {
    const matches = template.matchAll(PLACEHOLDER_REGEX);
    return [...new Set([...matches].map((m) => m[1]))];
  }

  private static resolvePath(data: TemplateData, path: string): unknown {
    return path
      .split('.')
      .reduce<unknown>(
        (acc, segment) =>
          acc && typeof acc === 'object'
            ? (acc as Record<string, unknown>)[segment]
            : undefined,
        data,
      );
  }
}
