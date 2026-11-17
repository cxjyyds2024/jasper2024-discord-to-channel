module.exports = function setupDebugCommands(ctx, config, deps) {
	const {
		logger,
		findLatestRow,
		findRowByVersion,
		buildContent,
		sendToGroups,
		buildAnnouncementImage,
		getAnnouncementApi,
		ANNOUNCEMENT_RESULT
	} = deps

	async function handleTestPush(version, session) {
		const annConfig = config.announcementCheck
		const sendConfig = annConfig?.sendTo
		if (!sendConfig?.enabled) return '测试推送失败：请先启用 QQ 群发送功能'

		const groupOpenid = session?.guildId?.trim()
		if (!groupOpenid) return '测试推送失败：请在 QQ 群内执行此命令'

		const targetVersion = version?.trim()
		const row = targetVersion ? await findRowByVersion(targetVersion) : await findLatestRow()
		if (!row) return targetVersion ? `未找到版本 ${targetVersion} 的记录` : '暂无版本记录'

		const content = buildContent(row, sendConfig.includeOriginal)
		logger.info(`开始测试推送：版本 ${row.version}，目标群 ${groupOpenid}，发送格式 ${sendConfig.format}`)

		const results = await sendToGroups(annConfig, [groupOpenid], content, () => buildAnnouncementImage(row, sendConfig.includeOriginal))
		if (!results.some(item => item.ok)) return '测试推送失败，请查看日志'
		logger.info(`测试推送完成：版本 ${row.version}`)
	}

	async function handleForceFetch(version, session) {
		const targetVersion = version?.trim()
		const row = targetVersion ? await findRowByVersion(targetVersion) : await findLatestRow()
		const announcementApi = getAnnouncementApi()

		if (!row) {
			return targetVersion ? `未找到版本 ${targetVersion} 的记录` : '暂无任何版本记录'
		}

		if (!announcementApi) {
			return '公告检测模块未启用，请检查配置。'
		}

		if (row.announcementId) {
			return `版本 ${row.version} 已有公告，无需强制拉取。`
		}

		logger.info(`收到手动强制拉取请求：版本 ${row.version}`)

		try {
			const result = await announcementApi.fetchAnnouncements(row.version)

			if (result === ANNOUNCEMENT_RESULT.FOUND) {
				return `✅ 版本 ${row.version} 强制拉取成功，公告已保存并推送！`
			} else if (result === ANNOUNCEMENT_RESULT.NOT_FOUND) {
				return `📭 版本 ${row.version} 拉取完成，但未找到对应公告。`
			} else if (result === ANNOUNCEMENT_RESULT.FAILED) {
				return `⚠️ 版本 ${row.version} 拉取失败，请检查网络或代理配置。`
			} else {
				return `⏳ 版本 ${row.version} 当前已有拉取任务在执行中，请稍后查看状态。`
			}
		} catch (error) {
			logger.error(`手动强制拉取版本 ${row.version} 异常：%o`, error)
			return `⚠️ 拉取过程异常，请查看控制台日志。`
		}
	}

	const d2c = ctx.command('d2c')

	if (config.enableTestPush) {
		d2c.subcommand('.测试推送 [version:string]', '测试推送', { hidden: true })
			.action(async ({ session }, version) => {
				return handleTestPush(version, session)
			})
	}

	if (config.enableForceFetch) {
		d2c.subcommand('.强制拉取 [version:string]', '手动强制拉取指定版本的公告', { hidden: true })
			.action(async ({ session }, version) => {
				return handleForceFetch(version, session)
			})
	}
}