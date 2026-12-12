import { InitialMigration1734786061496 } from './1734786061496-InitialMigration';
import { AddTelegramMessageThreadId1734786596045 } from './1734786596045-AddTelegramMessageThreadId';
import { AddOverrideRules1734805738349 } from './1734805738349-AddOverrideRules';
import { FixNullFields1734809898562 } from './1734809898562-FixNullFields';
import { AddBlacklistTagsColumn1737320080282 } from './1737320080282-AddBlacklistTagsColumn';
import { UpdateWebPush1743023615532 } from './1743023615532-UpdateWebPush';
import { AddUserAvatarCacheFields1743107707465 } from './1743107707465-AddUserAvatarCacheFields';
import { UpdateWebPush1745492376568 } from './1745492376568-UpdateWebPush';
import { FixIssueTimestamps1746811308203 } from './1746811308203-FixIssueTimestamps';
import { AddUniqueConstraintToPushSubscription1765233385034 } from './1765233385034-AddUniqueConstraintToPushSubscription';
import { AddPerformanceIndexes1770627987304 } from './1770627987304-AddPerformanceIndexes';
import { RenameBlacklistToBlocklist1771080196816 } from './1771080196816-RenameBlacklistToBlocklist';
import { AddForeignKeyIndexes1771259406751 } from './1771259406751-AddForeignKeyIndexes';
import { RecoveryLinkExpirationDateTime1771337333450 } from './1771337333450-RecoveryLinkExpirationDateTime';
import { FixBlocklistIdDefault1772000000000 } from './1772000000000-FixBlocklistIdDefault';
import { AddMediaTypeToUniqueConstraints1772048000333 } from './1772048000333-AddMediaTypeToUniqueConstraints';
import { UpgradeConnectTypeORM1777045867383 } from './1777045867383-UpgradeConnectTypeORM';
import { AddDiscordIdsColumn1779783365432 } from './1779783365432-AddDiscordIdsColumn';
import { AddIgnoreQuotaToMediaRequest1781732098511 } from './1781732098511-AddIgnoreQuotaToMediaRequest';
import { RemapOverseerrDeletedStatus1789257612345 } from './1789254652580-RemapOverseerrDeletedStatus';
import { AddMediaPlexRatingKeys1794666034616 } from './1794666034616-AddMediaPlexRatingKeys';

export const postgresMigrations = [
  InitialMigration1734786061496,
  AddTelegramMessageThreadId1734786596045,
  AddOverrideRules1734805738349,
  FixNullFields1734809898562,
  AddBlacklistTagsColumn1737320080282,
  UpdateWebPush1743023615532,
  AddUserAvatarCacheFields1743107707465,
  UpdateWebPush1745492376568,
  FixIssueTimestamps1746811308203,
  AddUniqueConstraintToPushSubscription1765233385034,
  AddPerformanceIndexes1770627987304,
  RenameBlacklistToBlocklist1771080196816,
  AddForeignKeyIndexes1771259406751,
  RecoveryLinkExpirationDateTime1771337333450,
  FixBlocklistIdDefault1772000000000,
  AddMediaTypeToUniqueConstraints1772048000333,
  UpgradeConnectTypeORM1777045867383,
  AddDiscordIdsColumn1779783365432,
  AddIgnoreQuotaToMediaRequest1781732098511,
  RemapOverseerrDeletedStatus1789257612345,
  AddMediaPlexRatingKeys1794666034616,
];
