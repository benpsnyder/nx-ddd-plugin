import { Rule } from '@angular-devkit/schematics';
import { initLintingRules } from '../../generators/init';

// Keep a native schematic for Angular CLI on Nx 13.4.1.
export default function (): Rule {
  return (host, context) => {
    initLintingRules(
      {
        exists: (path) => host.exists(path),
        read: (path) => host.read(path),
        write: (path, content) => host.overwrite(path, content),
      },
      (message) => context.logger.info(message)
    );
  };
}
