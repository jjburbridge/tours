import {defineConfig} from 'sanity'
import {structureTool} from 'sanity/structure'
import {visionTool} from '@sanity/vision'
import {documentInternationalization} from '@sanity/document-internationalization'
import {internationalizedArray} from 'sanity-plugin-internationalized-array'
import {env} from './env'
import {schemaTypes} from './schemaTypes'

const languages = [
  {id: 'en', title: 'English'},
  {id: 'es', title: 'Spanish'},
  {id: 'fr', title: 'French'},
]

export default defineConfig({
  name: 'doc',
  title: 'doc',

  projectId: env.projectId,
  dataset: env.dataset,

  plugins: [
    structureTool(),
    visionTool(),
    documentInternationalization({
      supportedLanguages: languages,
      schemaTypes: ['animationDoc', 'procedureDoc', 'roomDoc', 'storyDoc', 'tourDoc'],
    }),
    internationalizedArray({
      languages,
      fieldTypes: ['string'],
    }),
  ],

  schema: {
    types: schemaTypes,
  },
})
