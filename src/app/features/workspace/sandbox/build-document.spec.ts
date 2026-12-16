import { buildDocument } from './build-document';

describe('buildDocument', () => {
  const files = { html: '<p id="hi">Hi</p>', css: 'p { color: red; }', js: 'console.log(1);' };

  it('puts the user code in the page', () => {
    const doc = buildDocument(files, 'channel-1');
    expect(doc).toContain('<p id="hi">Hi</p>');
    expect(doc).toContain('p { color: red; }');
    expect(doc).toContain('console.log(1);');
    expect(doc).toContain('"channel-1"');
  });

  it("doesn't let a closing script tag in user code break out", () => {
    const doc = buildDocument({ ...files, js: 'const s = "</script><b>oops</b>";' }, 'c');
    expect(doc).not.toContain('"</script><b>');
    expect(doc).toContain('<\\/script>');
  });

  it('runs the setup script before the user code', () => {
    const doc = buildDocument(files, 'c', 'window.setupRan = true;');
    expect(doc.indexOf('window.setupRan')).toBeLessThan(doc.indexOf('console.log(1)'));
  });
});

describe('harness', () => {
  it('is plain JavaScript that parses on its own, with no build helpers', () => {
    const doc = buildDocument({ html: '', css: '', js: '' }, 'c');
    const harness = doc.match(/<script>([\s\S]*?)<\/script>/)?.[1] ?? '';
    expect(harness).not.toMatch(/__\w+\(/);
    expect(() => new Function(harness)).not.toThrow();
  });
});
