import { checkRuleExists } from './check-rule-exists';

export interface LintTree {
  exists(path: string): boolean;
  read(path: string): Buffer | null;
  write(path: string, content: string): void;
}

export function updateDepConst(
  host: LintTree,
  update: (depConst: Array<object>) => void,
  info: (message: string) => void = console.info
) {
  let filePath = 'tslint.json';
  let rule = 'nx-enforce-module-boundaries';

  if (!host.exists('tslint.json')) {
    if (host.exists('.eslintrc.json')) {
      filePath = '.eslintrc.json';
      rule = '@nrwl/nx/enforce-module-boundaries';
      info('Found .eslintrc.json');
    } else if (host.exists('.eslintrc')) {
      filePath = '.eslintrc';
      rule = '@nrwl/nx/enforce-module-boundaries';
      info('Did not find .eslintrc.json but found .eslintrc');
    } else {
      info('Cannot add linting rules: linting config file does not exist');
      return;
    }
  }

  const text = host.read(filePath).toString();
  const json = JSON.parse(text);
  let rules = json;
  if (rules['overrides']) {
    const overrides = rules['overrides'];
    rules = overrides.find(
      (e) => e.rules && e.rules['@nrwl/nx/enforce-module-boundaries']
    );
  }

  if (!checkRuleExists(filePath, rule, rules, info)) return;

  const depConst = rules['rules'][rule][1]['depConstraints'] as Array<object>;
  update(depConst);

  const newText = JSON.stringify(json, undefined, 2);
  host.write(filePath, newText);
}
