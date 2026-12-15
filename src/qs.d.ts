declare module "qs" {
  export interface ParseOptions {
    depth?: number
  }

  export function parse(value: string, options?: ParseOptions): Record<string, unknown>
  export function stringify(params: Record<string, unknown>): string
}
