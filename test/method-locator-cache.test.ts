import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { controllerSnapshot, locateClass, locateMethod, parentClassName } from '../src/core/method-locator';

const PhpParser: { prototype: { parseCode(source: string, filename: string): unknown } } = require('php-parser');

function countParses(run: () => void): number {
  const original = PhpParser.prototype.parseCode;
  let parses = 0;
  PhpParser.prototype.parseCode = function (source, filename) {
    parses += 1;
    return original.call(this, source, filename);
  };
  try {
    run();
  } finally {
    PhpParser.prototype.parseCode = original;
  }
  return parses;
}

describe('controller parse reuse', () => {
  it('parses a controller once for every symbol referenced by a route file', () => {
    const methods = Array.from({ length: 50 }, (_, index) => `action${index}x`);
    const source = `<?php class ManyController extends Base { ${methods.map((name) => `public function ${name}() {}`).join('\n')} }`;
    const parses = countParses(() => {
      controllerSnapshot(source);
      for (const method of methods) {
        assert.equal(locateMethod(source, method, 'ManyController'), source.indexOf(method));
        assert.equal(locateClass(source, 'ManyController'), source.indexOf('ManyController'));
        assert.equal(parentClassName(source, 'ManyController'), 'Base');
      }
    });
    assert.equal(parses, 1);
  });

  it('parses changed contents again and returns the new offsets', () => {
    const before = '<?php class EditedController { public function show() {} }';
    const after = '<?php class EditedController { public function index() {} public function show() {} }';
    const parses = countParses(() => {
      assert.equal(locateMethod(before, 'show', 'EditedController'), before.indexOf('show'));
      assert.equal(locateMethod(before, 'index', 'EditedController'), undefined);
      assert.equal(locateMethod(after, 'show', 'EditedController'), after.indexOf('show'));
      assert.equal(locateMethod(after, 'index', 'EditedController'), after.indexOf('index'));
    });
    assert.equal(parses, 2);
  });
});
