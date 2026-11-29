import defaults from '@adaptivestone/framework/config/mongo.js';

// This file replaces the framework's `config/mongo`, so keep its keys
// (`connectionString` from `MONGO_DSN`).
export default {
  ...defaults,
  /**
   * Used over `options` when the process runs a CLI command. A command runs
   * one job, so a small pool is enough, and a migration that saves many
   * documents in parallel cannot take the driver's default 100 connections.
   */
  cliOptions: { maxPoolSize: 10 } satisfies (typeof defaults)['cliOptions'],
};
