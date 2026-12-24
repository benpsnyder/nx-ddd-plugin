const { compile } = require('json-schema-to-typescript');
const { writeFileSync } = require('fs');
const { join } = require('path');

async function generateTypes() {
  const root = join(__dirname, '../packages/ddd/src/generators');
  for (const name of ['api', 'domain', 'feature', 'ui', 'util']) {
    const schema = require(join(root, name, 'schema.json'));
    const type = name[0].toUpperCase() + name.slice(1) + 'Options';
    const source = await compile(schema, type);
    writeFileSync(join(root, name, 'schema.ts'), source);
  }
}

generateTypes().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
