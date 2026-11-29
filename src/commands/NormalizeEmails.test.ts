import { describe, it, type TestContext } from 'node:test';
import { appInstance } from '@adaptivestone/framework/helpers/appInstance.js';
import NormalizeEmails from './NormalizeEmails.ts';

describe('normalizeEmails command', () => {
  it('lowercases every email', async (t: TestContext) => {
    const Person = appInstance.getModel('Person');
    const person = await Person.create({
      firstName: 'Ada',
      email: 'Ada@Example.COM',
    });

    const command = new NormalizeEmails(appInstance, {}, {});

    t.assert.strictEqual(await command.run(), true);
    const saved = await Person.findById(person._id).lean();
    t.assert.strictEqual(saved?.email, 'ada@example.com');
  });

  it('stops before the next update once the CLI asks it to', async (t: TestContext) => {
    const Person = appInstance.getModel('Person');
    const person = await Person.create({
      firstName: 'Grace',
      email: 'Grace@Example.COM',
    });

    const command = new NormalizeEmails(appInstance, {}, {});
    // The CLI aborts this signal on SIGTERM or SIGINT.
    command.signal = AbortSignal.abort();

    t.assert.strictEqual(await command.run(), false);
    const saved = await Person.findById(person._id).lean();
    t.assert.strictEqual(saved?.email, 'Grace@Example.COM');
  });
});
