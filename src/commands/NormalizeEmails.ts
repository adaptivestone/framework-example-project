import AbstractCommand from '@adaptivestone/framework/modules/AbstractCommand.js';

/**
 * Lowercases every stored email, one person at a time. A long data job that
 * stops cleanly: after SIGTERM or SIGINT it finishes the current update and
 * returns `false`, so the exit code says the run is incomplete. Only emails
 * that still need the change match, so the next run continues from there.
 *
 * npm run cli normalizeemails
 */
class NormalizeEmails extends AbstractCommand {
  static get description() {
    return 'Lowercase the email of every person';
  }

  /** Time to finish the current update after SIGTERM or SIGINT. */
  static stopGracePeriodMs = 10_000;

  async run() {
    const Person = this.app.getModel('Person');
    let updated = 0;
    const people = Person.find({ email: /[A-Z]/ }, { email: 1 })
      .lean()
      .cursor();
    for await (const person of people) {
      if (this.signal.aborted) {
        this.logger?.warn(`Stopped after ${updated} emails; run it again`);
        await people.close();
        return false;
      }
      await Person.updateOne(
        { _id: person._id },
        { $set: { email: person.email?.toLowerCase() } },
      );
      updated += 1;
    }
    this.logger?.info(`Lowercased ${updated} emails`);
    return true;
  }
}

export default NormalizeEmails;
