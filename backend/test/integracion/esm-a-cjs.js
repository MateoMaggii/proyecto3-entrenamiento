// Convierte los paquetes ESM de @nestjs a CommonJS para que Jest los pueda cargar
const ts = require('typescript');

module.exports = {
  process(codigo) {
    const sinRequirePropio = codigo.replace(
      /^const require = createRequire\(import\.meta\.url\);$/m,
      '',
    );
    const { outputText } = ts.transpileModule(sinRequirePropio, {
      compilerOptions: {
        module: ts.ModuleKind.CommonJS,
        target: ts.ScriptTarget.ES2022,
      },
    });
    return { code: outputText };
  },
};