import { Tree } from '@angular-devkit/schematics';
import { SchematicTestRunner } from '@angular-devkit/schematics/testing';
import { readJson, readProjectConfiguration } from '@nrwl/devkit';
import { createTreeWithEmptyWorkspace } from '@nrwl/devkit/testing';
import { join } from 'path';

const root = join(__dirname, '../../../dist/packages/ddd');
const manifest = require(join(root, 'package.json'));
const { generators } = require(join(root, manifest.generators));

function loadGenerator(name: string) {
  return require(join(root, generators[name].factory)).default;
}

describe('built DDD plugin', () => {
  it.each(['init', 'domain', 'feature', 'api', 'ui', 'util'])(
    'ships the %s generator and its schema',
    (name) => {
      expect(loadGenerator(name)).toEqual(expect.any(Function));
      expect(require(join(root, generators[name].schema)).$id).toBe(name);
    }
  );

  it('installs the same layer rules through ng-add and init', async () => {
    const runner = new SchematicTestRunner(
      manifest.name,
      join(root, manifest.schematics)
    );
    const file = '.eslintrc.json';
    const rule = '@nrwl/nx/enforce-module-boundaries';
    const config = JSON.stringify({
      overrides: [
        {
          rules: {
            [rule]: [
              'error',
              {
                depConstraints: [
                  { sourceTag: '*', onlyDependOnLibsWithTags: ['*'] },
                ],
              },
            ],
          },
        },
      ],
    });
    const angular = Tree.empty();
    angular.create(file, config);
    const result = await runner
      .runSchematicAsync('ng-add', {}, angular)
      .toPromise();
    const nx = createTreeWithEmptyWorkspace(2);
    nx.write(file, config);
    await loadGenerator('init')(nx, {});
    const lint = readJson(nx, file);
    expect(JSON.parse(result.readContent(file))).toEqual(lint);
    expect(
      lint.overrides[0].rules[rule][1].depConstraints.map(
        ({ sourceTag }) => sourceTag
      )
    ).toEqual([
      'type:app',
      'type:api',
      'type:feature',
      'type:ui',
      'type:domain-logic',
      'domain:shared',
    ]);
  });

  it('generates a domain and a feature using the packaged templates', async () => {
    const tree = createTreeWithEmptyWorkspace(2);
    tree.write('.gitignore', 'node_modules');
    await loadGenerator('domain')(tree, { name: 'orders' });
    await loadGenerator('feature')(tree, {
      domain: 'orders',
      name: 'search',
      prefix: true,
      noApp: true,
      entity: 'order',
    });
    expect(
      readProjectConfiguration(tree, 'orders-feature-search').tags
    ).toEqual(['domain:orders', 'type:feature']);
    expect(tree.exists('libs/orders/domain/src/lib/entities/order.ts')).toBe(
      true
    );
    expect(
      tree.read(
        'libs/orders/feature-search/src/lib/search.component.ts',
        'utf8'
      )
    ).toContain('SearchComponent');
  });
});
