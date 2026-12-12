import type { i18n as I18n } from 'i18next';

type DmChannel = {
	type?: string | null;
	users?: { id: string; archived_at?: number | null }[] | null;
};

const getOtherDmUsers = (
	channel: DmChannel | null | undefined,
	userId: string | null | undefined
) => (channel?.users ?? []).filter((member) => member.id !== userId);

export const isArchivedDm = (
	channel: DmChannel | null | undefined,
	userId: string | null | undefined
): boolean => {
	if (channel?.type !== 'dm') return false;
	const otherUsers = getOtherDmUsers(channel, userId);
	return otherUsers.length > 0 && otherUsers.every((member) => Boolean(member.archived_at));
};

export const getArchivedDmPlaceholder = (
	channel: DmChannel | null | undefined,
	userId: string | null | undefined,
	i18n: I18n
): string =>
	getOtherDmUsers(channel, userId).length > 1
		? i18n.t('All other users are archived.')
		: i18n.t('This user is archived.');
