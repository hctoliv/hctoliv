// Uso: docker compose exec inovelabor-api node src/cli.js COMANDO
// A senha é pedida no terminal (não fica no histórico).
const readline = require("node:readline");
const auth = require("./auth");
const [cmd, email, nome] = process.argv.slice(2);
const AJUDA = `Uso: node src/cli.js COMANDO
  usuario EMAIL "NOME"   cria o usuário ou troca a senha dele (e encerra os acessos abertos)
  usuarios               lista quem tem acesso
  remover EMAIL          tira o acesso
  sair EMAIL             encerra os acessos abertos em todos os aparelhos
  2fa-desligar EMAIL     desliga o código no celular (aparelho perdido)`;
const perguntar = p => new Promise(ok => {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  rl._writeToOutput = s => { if (s.includes(p)) rl.output.write(p); };
  rl.question(p, r => { rl.close(); console.log(); ok(r); });
});
(async () => {
  if (cmd === "usuarios") return auth.usuarios().forEach(u => console.log(`${u.email}  ${u.nome}  código no celular: ${u.doisFatores ? "ligado" : "desligado"}`));
  if (!email || !["usuario", "remover", "sair", "2fa-desligar"].includes(cmd) || (cmd === "usuario" && !nome)) { console.log(AJUDA); process.exitCode = 1; return; }
  if (cmd === "usuario") { await auth.criarUsuario(email, nome, await perguntar(`Senha (mín. ${auth.SENHA_MIN} caracteres): `)); return console.log("Usuário salvo:", email); }
  if (cmd === "remover") return console.log(auth.removerUsuario(email) ? "Acesso removido." : "Usuário não encontrado.");
  if (cmd === "sair") return console.log("Acessos encerrados:", auth.sairDeTodos(email));
  auth.desligar2(email); auth.sairDeTodos(email); console.log("Código no celular desligado e acessos encerrados.");
})().catch(e => { console.log(e.message); process.exitCode = 1; });
