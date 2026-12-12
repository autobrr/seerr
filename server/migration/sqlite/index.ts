import { InitialMigration1603944374840 } from './1603944374840-InitialMigration';
import { SeasonStatus1605085519544 } from './1605085519544-SeasonStatus';
import { CascadeMigration1606730060700 } from './1606730060700-CascadeMigration';
import { DropImdbIdConstraint1607928251245 } from './1607928251245-DropImdbIdConstraint';
import { AddUserRequestDeleteCascades1608219049304 } from './1608217312474-AddUserRequestDeleteCascades';
import { AddLastSeasonChangeMedia1608477467935 } from './1608477467935-AddLastSeasonChangeMedia';
import { ForceDropImdbUniqueConstraint1608477467935 } from './1608477467936-ForceDropImdbUniqueConstraint';
import { RemoveTmdbIdUniqueConstraint1609236552057 } from './1609236552057-RemoveTmdbIdUniqueConstraint';
import { LocalUsers1610070934506 } from './1610070934506-LocalUsers';
import { Add4kStatusFields1610370640747 } from './1610370640747-Add4kStatusFields';
import { AddMediaAddedFieldToMedia1610522845513 } from './1610522845513-AddMediaAddedFieldToMedia';
import { AddDisplayNameToUser1611508672722 } from './1611508672722-AddDisplayNameToUser';
import { SonarrRadarrSyncServiceFields1611757511674 } from './1611757511674-SonarrRadarrSyncServiceFields';
import { AddRatingKeysToMedia1611801511397 } from './1611801511397-AddRatingKeysToMedia';
import { AddResetPasswordGuidAndExpiryDate1612482778137 } from './1612482778137-AddResetPasswordGuidAndExpiryDate';
import { AddLanguageProfileId1612571545781 } from './1612571545781-AddLanguageProfileId';
import { AddJellyfinUserParams1613379909641 } from './1613379909641-AddJellyfinUserParams';
import { ServerTypeEnum1613412948344 } from './1613412948344-ServerTypeEnum';
import { CreateUserSettings1613615266968 } from './1613615266968-CreateUserSettings';
import { AddJellyfinDeviceId1613670041760 } from './1613670041760-AddJellyfinDeviceId';
import { UpdateUserSettingsRegions1613955393450 } from './1613955393450-UpdateUserSettingsRegions';
import { AddTelegramSettingsToUserSettings1614334195680 } from './1614334195680-AddTelegramSettingsToUserSettings';
import { AddPGPToUserSettings1615333940450 } from './1615333940450-AddPGPToUserSettings';
import { AddUserQuotaFields1616576677254 } from './1616576677254-AddUserQuotaFields';
import { CreateTagsFieldonMediaRequest1617624225464 } from './1617624225464-CreateTagsFieldonMediaRequest';
import { AddUserSettingsNotificationAgentsField1617730837489 } from './1617730837489-AddUserSettingsNotificationAgentsField';
import { CreateUserPushSubscriptions1618912653565 } from './1618912653565-CreateUserPushSubscriptions';
import { AddUserSettingsLocale1619239659754 } from './1619239659754-AddUserSettingsLocale';
import { AddUserSettingsNotificationTypes1619339817343 } from './1619339817343-AddUserSettingsNotificationTypes';
import { AddIssues1634904083966 } from './1634904083966-AddIssues';
import { AddPushbulletPushoverUserSettings1635079863457 } from './1635079863457-AddPushbulletPushoverUserSettings';
import { AddWatchlistSyncUserSetting1660632269368 } from './1660632269368-AddWatchlistSyncUserSetting';
import { AddMediaRequestIsAutoRequestedField1660714479373 } from './1660714479373-AddMediaRequestIsAutoRequestedField';
import { AddDiscoverSlider1672041273674 } from './1672041273674-AddDiscoverSlider';
import { AddWatchlists1682608634546 } from './1682608634546-AddWatchlists';
import { AddUserPushoverSound1697393491630 } from './1697393491630-AddUserPushoverSound';
import { AddBlacklist1699901142442 } from './1699901142442-AddBlacklist';
import { AddUserSettingsStreamingRegion1727907530757 } from './1727907530757-AddUserSettingsStreamingRegion';
import { AddTelegramMessageThreadId1734287582736 } from './1734287582736-AddTelegramMessageThreadId';
import { AddOverrideRules1734805733535 } from './1734805733535-AddOverrideRules';
import { AddBlacklistTagsColumn1737320080282 } from './1737320080282-AddBlacklistTagsColumn';
import { UpdateWebPush1743023610704 } from './1743023610704-UpdateWebPush';
import { AddUserAvatarCacheFields1743107645301 } from './1743107645301-AddUserAvatarCacheFields';
import { UpdateWebPush1745492372230 } from './1745492372230-UpdateWebPush';
import { AddUniqueConstraintToPushSubscription1765233385034 } from './1765233385034-AddUniqueConstraintToPushSubscription';
import { AddPerformanceIndexes1770627968781 } from './1770627968781-AddPerformanceIndexes';
import { RenameBlacklistToBlocklist1771080196816 } from './1771080196816-RenameBlacklistToBlocklist';
import { AddForeignKeyIndexes1771259394105 } from './1771259394105-AddForeignKeyIndexes';
import { RecoveryLinkExpirationDateTime1771337037917 } from './1771337037917-RecoveryLinkExpirationDateTime';
import { AddMediaTypeToUniqueConstraints1772047972752 } from './1772047972752-AddMediaTypeToUniqueConstraints';
import { UpgradeConnectTypeORM1777045861167 } from './1777045861167-UpgradeConnectTypeORM';
import { AddDiscordIdsColumn1779783365432 } from './1779783365432-AddDiscordIdsColumn';
import { AddIgnoreQuotaToMediaRequest1781732036510 } from './1781732036510-AddIgnoreQuotaToMediaRequest';
import { DropPushSubscriptionAuthUnique1786619443939 } from './1786619443939-DropPushSubscriptionAuthUnique';
import { RemapOverseerrDeletedStatus1789257612345 } from './1789254652493-RemapOverseerrDeletedStatus';
import { AddMediaPlexRatingKeys1794666022028 } from './1794666022028-AddMediaPlexRatingKeys';

export const sqliteMigrations = [
  InitialMigration1603944374840,
  SeasonStatus1605085519544,
  CascadeMigration1606730060700,
  DropImdbIdConstraint1607928251245,
  AddUserRequestDeleteCascades1608219049304,
  AddLastSeasonChangeMedia1608477467935,
  ForceDropImdbUniqueConstraint1608477467935,
  RemoveTmdbIdUniqueConstraint1609236552057,
  LocalUsers1610070934506,
  Add4kStatusFields1610370640747,
  AddMediaAddedFieldToMedia1610522845513,
  AddDisplayNameToUser1611508672722,
  SonarrRadarrSyncServiceFields1611757511674,
  AddRatingKeysToMedia1611801511397,
  AddResetPasswordGuidAndExpiryDate1612482778137,
  AddLanguageProfileId1612571545781,
  AddJellyfinUserParams1613379909641,
  ServerTypeEnum1613412948344,
  CreateUserSettings1613615266968,
  AddJellyfinDeviceId1613670041760,
  UpdateUserSettingsRegions1613955393450,
  AddTelegramSettingsToUserSettings1614334195680,
  AddPGPToUserSettings1615333940450,
  AddUserQuotaFields1616576677254,
  CreateTagsFieldonMediaRequest1617624225464,
  AddUserSettingsNotificationAgentsField1617730837489,
  CreateUserPushSubscriptions1618912653565,
  AddUserSettingsLocale1619239659754,
  AddUserSettingsNotificationTypes1619339817343,
  AddIssues1634904083966,
  AddPushbulletPushoverUserSettings1635079863457,
  AddWatchlistSyncUserSetting1660632269368,
  AddMediaRequestIsAutoRequestedField1660714479373,
  AddDiscoverSlider1672041273674,
  AddWatchlists1682608634546,
  AddUserPushoverSound1697393491630,
  AddBlacklist1699901142442,
  AddUserSettingsStreamingRegion1727907530757,
  AddTelegramMessageThreadId1734287582736,
  AddOverrideRules1734805733535,
  AddBlacklistTagsColumn1737320080282,
  UpdateWebPush1743023610704,
  AddUserAvatarCacheFields1743107645301,
  UpdateWebPush1745492372230,
  AddUniqueConstraintToPushSubscription1765233385034,
  AddPerformanceIndexes1770627968781,
  RenameBlacklistToBlocklist1771080196816,
  AddForeignKeyIndexes1771259394105,
  RecoveryLinkExpirationDateTime1771337037917,
  AddMediaTypeToUniqueConstraints1772047972752,
  UpgradeConnectTypeORM1777045861167,
  AddDiscordIdsColumn1779783365432,
  AddIgnoreQuotaToMediaRequest1781732036510,
  DropPushSubscriptionAuthUnique1786619443939,
  RemapOverseerrDeletedStatus1789257612345,
  AddMediaPlexRatingKeys1794666022028,
];
