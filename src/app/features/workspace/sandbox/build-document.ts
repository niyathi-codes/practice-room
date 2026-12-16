import { SourceFiles } from '@features/problems/models/problem';
import { harnessSource } from './harness';

// A closing script tag inside user code would end our <script> early
const safeScript = (code: string) => code.replace(/<\/script/gi, '<\\/script');

export function buildDocument(files: SourceFiles, channel: string, setup = ''): string {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Preview</title>
<style>body { font-family: system-ui, sans-serif; margin: 16px; }</style>
<style>${files.css}</style>
<script>${safeScript(harnessSource(channel))}</script>
<script>${safeScript(setup)}</script>
</head>
<body>
${files.html}
<script>${safeScript(files.js)}
//# sourceURL=solution.js</script>
</body>
</html>`;
}
