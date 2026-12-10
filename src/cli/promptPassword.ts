import { createInterface } from "node:readline";
import { Writable } from "node:stream";

// Passes text on to the screen, except while `isMuted` is true.
function createMutableOutput() {
  const state = { isMuted: false };
  const output = new Writable({
    write(chunk: Buffer, _encoding, done) {
      if (!state.isMuted) process.stdout.write(chunk);
      done();
    },
  });
  return { output, state };
}

/**
 * Asks for a new password twice and returns it. In a terminal the typed
 * characters are not shown. Lines are read through the reader's iterator,
 * which queues them: piped input (printf "…\n…\n" | npm run …) arrives in one
 * piece, and the second line must still be there for the second question.
 */
export async function promptNewPassword(): Promise<string> {
  const { output, state } = createMutableOutput();
  const reader = createInterface({ input: process.stdin, output, terminal: process.stdin.isTTY });
  const lines = reader[Symbol.asyncIterator]();

  async function ask(question: string): Promise<string> {
    process.stdout.write(question);
    state.isMuted = true;
    const line = await lines.next();
    state.isMuted = false;
    process.stdout.write("\n");
    if (line.done) throw new Error("No password was given");
    return line.value;
  }

  try {
    const password = await ask("Password: ");
    const repeated = await ask("Password again: ");
    if (password !== repeated) throw new Error("The passwords do not match");
    return password;
  } finally {
    reader.close();
  }
}
