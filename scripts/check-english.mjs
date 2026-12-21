// The repository is written in English. This refuses what is not.
//
// Usage: node scripts/check-english.mjs [--message <file>]
//   no argument      every tracked text file
//   --message <file> a commit message (the commit-msg hook passes it)
//
// A rule nobody checks is a rule that erodes one comment at a time. This looks at what the
// repository says to itself — code, comments, identifiers, docs, agent prompts, workflows,
// commit messages — and fails on a line that reads as another language.
//
// What is NOT the repository's own voice is left alone:
//   - the product's words: every path listed under `language.productPaths` in
//     workspace.config.json (dictionaries, mail templates, legal texts, seed data);
//   - a quotation: anything between backticks, «», “” or straight double quotes — quoting a
//     screen's label or something the owner said is fine when the sentence around it is English;
//   - a line that carries `english-ok` (say why on the same line).
//
// It is a heuristic and errs towards silence: it flags a line only on two independent signs
// (function words of another language), or on one sign plus a letter English does not use.
// It will miss a short phrase; it should never cry wolf on English.
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const config = JSON.parse(readFileSync(join(root, 'workspace.config.json'), 'utf8'));

// Function words that do not exist in English, per language. Deliberately excludes words
// that are also English or common in code (a, me, no, son, come, real, final, actual…).
const WORDS = {
  Spanish:
    'el la los las un una unos unas del al que qué para por con sin pero porque cuando donde como cómo más muy también este esta estos estas ese esa eso esto hay está están ser es son fue era tiene tienen hacer hace puede pueden debe deben todo todos toda todas nada algo cada entre sobre hasta desde según aquí ahora siempre nunca usuario usuarios archivo archivos función añadir crear borrar cambiar prueba pruebas página páginas'.split(
      ' '
    ),
  French:
    'le les des une du au aux que qui pour avec sans mais parce quand où comme plus très aussi cette ces est sont était être avoir fait peut doit tout tous toute rien chaque entre sur depuis ici toujours jamais utilisateur fichier fonction ajouter créer'.split(
      ' '
    ),
  German:
    'der die das den dem ein eine einer und oder aber nicht für mit ohne weil wenn wo wie mehr sehr auch diese dieser dieses ist sind war sein haben hat kann muss alle alles nichts jede zwischen über seit hier immer nie benutzer datei funktion hinzufügen'.split(
      ' '
    ),
  Portuguese:
    'os as um uma dos das ao que para por com sem mas porque quando onde como mais muito também este esta isso isto há está estão ser são foi tem fazer pode deve tudo todos nada cada entre sobre até desde aqui agora sempre nunca usuário arquivo função adicionar criar'.split(
      ' '
    ),
  Italian:
    'il lo gli le un una dei delle del al che per con senza ma perché quando dove come più molto anche questo questa questi è sono era essere avere ha fare può deve tutto tutti niente ogni tra su fino da qui ora sempre mai utente funzione aggiungere creare'.split(
      ' '
    )
};
// Words above that are also ordinary English or ordinary code, whatever the language list says.
const ALSO_ENGLISH = new Set(
  'a as al au da das de den der des die do dos du el es fa fin has hat he i in is la las le les lo los me no o on or os per por son su sur tem the to un was war come more real final actual sin all alle also mit was sind ist da tutti ha ma una uno due mai ora qui tra su più è'.split(
    ' '
  )
);
const FOREIGN_LETTER = /[áéíóúñüàèìòùâêîôûçãõäöß¿¡]/i;
const TEXT =
  /\.(m?[jt]sx?|cjs|json|ya?ml|md|mdx|css|scss|html|vue|svelte|astro|py|rb|go|rs|java|kt|kts|swift|dart|cs|php|sh|sql|toml|ini|txt)$|(^|\/)(Dockerfile|Makefile|pre-push|commit-msg)$/;
const ALWAYS_SKIP = [
  'pnpm-lock.yaml',
  'design/apple-web-design/', // a vendored skill, checked in its own repository
  '.specify/', // Spec Kit's own files
  '.claude/skills/speckit-',
  'scripts/check-english.mjs' // this file is the word lists
];

function quoteless(line) {
  return line
    .replace(/`[^`]*`/g, ' ')
    .replace(/«[^»]*»/g, ' ')
    .replace(/“[^”]*”/g, ' ')
    .replace(/"[^"]*"/g, ' ')
    .replace(/https?:\/\/\S+/g, ' ');
}

/** The language a line reads as, or null when it reads as English (or as nothing in particular). */
function reads(line) {
  if (line.includes('english-ok')) return null;

  const text = quoteless(line).toLowerCase();
  const words = text.split(/[^\p{L}]+/u).filter(Boolean);
  const accent = FOREIGN_LETTER.test(text);
  let best = null;

  for (const [language, list] of Object.entries(WORDS)) {
    const hits = new Set(words.filter(word => list.includes(word) && !ALSO_ENGLISH.has(word)));
    const score = hits.size + (accent && hits.size > 0 ? 1 : 0);

    if (score >= 2 && (!best || score > best.score)) best = { hits: [...hits], language, score };
  }

  return best;
}

const problems = [];
const messageAt = process.argv.indexOf('--message');

if (messageAt >= 0) {
  const file = process.argv[messageAt + 1];

  readFileSync(file, 'utf8')
    .split('\n')
    .filter(line => !line.startsWith('#'))
    .forEach((line, at) => {
      const found = reads(line);

      if (found)
        problems.push(`commit message, line ${at + 1} reads as ${found.language} (${found.hits.join(', ')}): ${line.trim().slice(0, 90)}`);
    });
} else {
  const product = (config.language?.productPaths ?? []).map(path => path.replace(/^\.\//, ''));
  const skip = path => [...ALWAYS_SKIP, ...product].some(prefix => path === prefix || path.startsWith(prefix));
  const files = execFileSync('git', ['ls-files', '-z'], { cwd: root, encoding: 'utf8' }).split('\0').filter(Boolean);

  for (const path of files) {
    if (!TEXT.test(path) || skip(path) || !existsSync(join(root, path))) continue;

    readFileSync(join(root, path), 'utf8')
      .split('\n')
      .forEach((line, at) => {
        if (line.length > 2000) return; // minified or generated

        const found = reads(line);

        if (found) problems.push(`${path}:${at + 1} reads as ${found.language} (${found.hits.join(', ')}): ${line.trim().slice(0, 90)}`);
      });
  }
}

if (problems.length > 0) {
  console.error(`[english] ${problems.length} line(s) are not in English:\n`);
  for (const problem of problems.slice(0, 60)) console.error(`  ${problem}`);
  if (problems.length > 60) console.error(`  … and ${problems.length - 60} more`);
  console.error(
    '\nThe repository is written in English (AGENTS.md § Language). Translate the line; quote product words in backticks;\n' +
      'list a path that holds what USERS read under language.productPaths in workspace.config.json; or, for a line that\n' +
      'must stay as it is, add `english-ok` with the reason.'
  );
  process.exit(1);
}

console.log(messageAt >= 0 ? '[english] the commit message is in English' : '[english] every tracked line reads as English');
