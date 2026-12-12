import type { AllSettings } from '@server/lib/settings';
import logger from '@server/logger';
import fs from 'fs/promises';

type MigrationFn = (
  settings: AllSettings
) => AllSettings | Promise<AllSettings>;

const settingsMigrations: {
  name: string;
  load: () => Promise<{ default: MigrationFn }>;
}[] = [
  {
    name: '0001_migrate_hostname',
    load: () => import('@server/lib/settings/migrations/0001_migrate_hostname'),
  },
  {
    name: '0002_migrate_apitokens',
    load: () =>
      import('@server/lib/settings/migrations/0002_migrate_apitokens'),
  },
  {
    name: '0003_emby_media_server_type',
    load: () =>
      import('@server/lib/settings/migrations/0003_emby_media_server_type'),
  },
  {
    name: '0004_migrate_region_setting',
    load: () =>
      import('@server/lib/settings/migrations/0004_migrate_region_setting'),
  },
  {
    name: '0005_migrate_network_settings',
    load: () =>
      import('@server/lib/settings/migrations/0005_migrate_network_settings'),
  },
  {
    name: '0006_remove_lunasea',
    load: () => import('@server/lib/settings/migrations/0006_remove_lunasea'),
  },
  {
    name: '0007_migrate_arr_tags',
    load: () => import('@server/lib/settings/migrations/0007_migrate_arr_tags'),
  },
  {
    name: '0008_migrate_blacklist_to_blocklist',
    load: () =>
      import('@server/lib/settings/migrations/0008_migrate_blacklist_to_blocklist'),
  },
];

export const runMigrations = async (
  settings: AllSettings,
  SETTINGS_PATH: string
): Promise<AllSettings> => {
  let migrated = settings;

  try {
    const BACKUP_PATH = SETTINGS_PATH.replace('.json', '.old.json');
    let oldBackup: string | null = null;
    try {
      oldBackup = await fs.readFile(BACKUP_PATH, 'utf-8');
    } catch {
      /* empty */
    }
    await fs.writeFile(BACKUP_PATH, JSON.stringify(settings, undefined, ' '));

    const settingsBefore = JSON.stringify(migrated);

    for (const migration of settingsMigrations) {
      try {
        logger.debug(`Checking migration '${migration.name}'...`, {
          label: 'Settings Migrator',
        });
        const { default: migrationFn } = await migration.load();
        const newSettings = await migrationFn(structuredClone(migrated));
        if (JSON.stringify(migrated) !== JSON.stringify(newSettings)) {
          logger.debug(`Migration '${migration.name}' has been applied.`, {
            label: 'Settings Migrator',
          });
        }
        migrated = newSettings;
      } catch (e) {
        logger.error(
          `Error while running migration '${migration.name}': ${e.message}\n${e.stack}`,
          {
            label: 'Settings Migrator',
          }
        );
        logger.error(
          'A common cause for this error is a permission issue with your configuration folder, a network issue or a corrupted database.',
          {
            label: 'Settings Migrator',
          }
        );
        process.exit();
      }
    }

    const settingsAfter = JSON.stringify(migrated);

    if (settingsBefore !== settingsAfter) {
      await fs.writeFile(
        SETTINGS_PATH,
        JSON.stringify(migrated, undefined, ' ')
      );
      const fileSaved = JSON.parse(await fs.readFile(SETTINGS_PATH, 'utf-8'));
      if (JSON.stringify(fileSaved) !== settingsAfter) {
        throw new Error('Unable to save settings after migration.');
      }
    } else if (oldBackup) {
      await fs.writeFile(BACKUP_PATH, oldBackup.toString());
    }
  } catch (e) {
    logger.error(
      `Something went wrong while running settings migrations: ${e.message}`,
      {
        label: 'Settings Migrator',
      }
    );
    logger.error(
      'A common cause for this issue is a permission error of your configuration folder.',
      {
        label: 'Settings Migrator',
      }
    );
    process.exit();
  }

  return migrated;
};
