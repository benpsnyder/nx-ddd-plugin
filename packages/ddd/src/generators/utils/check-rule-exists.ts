export function checkRuleExists(
  filePath: string,
  rule: string,
  rules: object,
  info: (message: string) => void
) {
  if (!rules?.['rules']) {
    info(`${filePath}: rules expected`);
    return false;
  }

  if (!rules['rules'][rule]) {
    info(`${filePath}: ${rule} expected`);
    return false;
  }

  if (rules['rules'][rule]['length'] < 2) {
    info(`${filePath}: ${rule}.1 unexpected`);
    return false;
  }

  if (!rules['rules'][rule][1]['depConstraints']) {
    info(`${filePath}: ${rule}.1.depConstraints expected.`);
    return false;
  }

  if (!Array.isArray(rules['rules'][rule][1]['depConstraints'])) {
    info(`${filePath}: ${rule}.1.depConstraints expected to be an array.`);
    return false;
  }

  return true;
}
