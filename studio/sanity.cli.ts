import {defineCliConfig} from 'sanity/cli'
import {env} from './env'

export default defineCliConfig({
  api: {
    projectId: env.projectId,
    dataset: env.dataset,
  },
  deployment: {
    /**
     * Enable auto-updates for studios.
     * Learn more at https://www.sanity.io/docs/studio/latest-version-of-sanity#k47faf43faf56
     */
    autoUpdates: true,
  },
})
