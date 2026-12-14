// Uso: docker compose exec inovelabor-api node src/cli.js usuario EMAIL "NOME"
// A senha é pedida no terminal (não fica no histórico).
const readline = require("node:readline");
const auth = require("./auth");
const [cmd, email, nome] = process.argv.slice(2);
if (cmd !== "usuario" || !email || !nome) { console.log('Uso: node src/cli.js usuario EMAIL "NOME"'); process.exit(1); }
const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
rl.stdoutMuted = true;
rl._writeToOutput = s => { if (!rl.stdoutMuted || /Senha/.test(s)) rl.output.write(s); };
rl.question("Senha (mín. 10 caracteres): ", senha => {
  rl.close(); console.log();
  if (String(senha).length < 10) { console.log("Senha curta demais."); process.exit(1); }
  auth.criarUsuario(email, nome, senha); console.log("Usuário salvo:", email);
});
