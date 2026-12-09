import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import ts from 'typescript';

function execute(file, context) {
  const source = readFileSync(new URL(`../src/${file}`, import.meta.url), 'utf8')
    .replaceAll('import.meta.env.VITE_VISITOR_COUNT_URL', 'globalThis.countUrl');
  const { outputText } = ts.transpileModule(source, {
    compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX },
  });
  const exports = {};
  runInNewContext(outputText, { exports, URL, URLSearchParams, ...context });
  return exports;
}

const defensiveRestore = readFileSync(new URL('../public/route-restore.js', import.meta.url), 'utf8');

test('real bootstrap mounts despite malformed links and denied history', () => {
  for (const search of ['?p=%', '?x=1&p=%', '?p=%E0%A4%A', '?p=rankings']) {
    for (const denied of [false, true]) {
      let mounted = false;
      let location = new URL(`https://site.invalid/${search}`);
      const window = {
        get location() { return location; },
        history: { replaceState(_state, _title, path) {
          if (denied) throw new Error('denied');
          location = new URL(path, location);
        } },
      };
      runInNewContext(defensiveRestore, { window });
      execute('main.tsx', {
        window,
        document: { getElementById: () => ({}) },
        require: (name) => name === 'react-dom/client'
          ? { default: { createRoot: () => ({ render() { mounted = true; } }) } }
          : name === 'react/jsx-runtime' ? { jsx: () => ({}) } : {},
      });
      assert.equal(mounted, true, `${search}, history denied=${denied}`);
    }
  }
});

test('real bootstrap restores legacy routes once and stays same-origin', () => {
  for (const [search, expected] of [
    ['?p=city%2Fth-bangkok%26lang%3Dth%23score', '/city/th-bangkok?lang=th#score'],
    ['?x=1&p=city%2Fth-bangkok%26lang%3Dth%23score', '/city/th-bangkok?lang=th#score'],
    ['?p=%2F%2Fevil.invalid', '/evil.invalid'],
    ['?p=city%2Fpercent%2520name', '/city/percent%20name'],
  ]) {
    let location = new URL(`https://site.invalid/${search}`);
    const window = {
      get location() { return location; },
      history: { replaceState(_state, _title, path) { location = new URL(path, location); } },
    };
    runInNewContext(defensiveRestore, { window });
    execute('main.tsx', {
      window, document: { getElementById: () => ({}) },
      require: (name) => name === 'react-dom/client'
        ? { default: { createRoot: () => ({ render() {} }) } }
        : name === 'react/jsx-runtime' ? { jsx: () => ({}) } : {},
    });
    assert.equal(location.origin, 'https://site.invalid');
    assert.equal(location.pathname + location.search + location.hash, expected);
  }
});
