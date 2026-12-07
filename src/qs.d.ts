declare module "qs" {
  export function parse(value: string): Record<string, unknown>
  export function stringify(params: Record<string, unknown>): string
}
