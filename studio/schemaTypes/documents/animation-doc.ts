import {defineField, defineType} from 'sanity'
import {PlayIcon} from '@sanity/icons/Play'
import {contentField} from '../shared/content-field'
import {descriptionField} from '../shared/description-field'
import {languageField} from '../shared/language-field'

export const animationDoc = defineType({
  name: 'animationDoc',
  title: 'Animation Document',
  type: 'document',
  icon: PlayIcon,
  fields: [
    defineField({name: 'title', type: 'string'}),
    descriptionField,
    defineField({
      name: 'url',
      title: 'Animation URL',
      type: 'url',
    }),
    defineField({
      name: 'duration',
      title: 'Duration (seconds)',
      type: 'number',
    }),
    contentField,
    languageField,
  ],
})
