// Lets TypeScript import .txt word lists as text (Vite and Vitest load them with tools/textFilesPlugin.ts).
declare module "*.txt" {
  const text: string;
  export default text;
}
