import { readJson, readProjectConfiguration } from '@nrwl/devkit';
import { createTreeWithEmptyWorkspace } from '@nrwl/devkit/testing';
import ui from './ui';
import util from './util';

describe.each([
  { kind: 'ui', generate: ui },
  { kind: 'util', generate: util },
])('$kind generator', ({ kind, generate }) => {
  let tree: ReturnType<typeof createTreeWithEmptyWorkspace>;
  beforeEach(() => {
    tree = createTreeWithEmptyWorkspace(2);
    tree.write('.gitignore', 'node_modules');
  });

  const name = 'form-components';
  const library = `${kind}-${name}`;

  it.each([
    { domain: 'customer', shared: false },
    { domain: 'shared', shared: true },
  ])('tags libraries in $domain', async ({ domain, shared }) => {
    await generate(tree, shared ? { name, shared } : { name, domain });
    expect(readProjectConfiguration(tree, `${domain}-${library}`).tags).toEqual(
      [`domain:${domain}`, `type:${kind}`]
    );
  });

  it('keeps domain tags in a custom directory', async () => {
    await generate(tree, { name, domain: 'customer', directory: 'forms' });
    expect(
      readProjectConfiguration(tree, `customer-forms-${library}`)
    ).toMatchObject({
      root: `libs/customer/forms/${library}`,
      tags: ['domain:customer', `type:${kind}`],
    });
  });

  it('requires exactly one of domain and shared', async () => {
    await expect(generate(tree, { name })).rejects.toThrow(/domain/);
    await expect(
      generate(tree, { name, domain: 'customer', shared: true })
    ).rejects.toThrow(/shared/);
  });

  it.each(['', 'forms'])(
    'uses the requested package name under shared/%s',
    async (directory) => {
      const importPath = `@proj/shared-${
        directory ? directory + '-' : ''
      }${library}`;
      await generate(tree, {
        name,
        shared: true,
        type: 'publishable',
        directory,
        importPath,
      });
      const root = ['libs/shared', directory, library]
        .filter(Boolean)
        .join('/');
      expect(tree.exists(`${root}/ng-package.json`)).toBe(true);
      expect(readJson(tree, `${root}/package.json`).name).toBe(importPath);
    }
  );
});
