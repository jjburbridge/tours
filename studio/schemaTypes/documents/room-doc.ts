import {defineField, defineType} from 'sanity'
import {HomeIcon} from '@sanity/icons/Home'
import {contentField} from '../shared/content-field'
import {descriptionField} from '../shared/description-field'
import {languageField} from '../shared/language-field'

export const roomDoc = defineType({
  name: 'roomDoc',
  title: 'Room Document',
  type: 'document',
  icon: HomeIcon,
  fields: [
    defineField({name: 'name', type: 'string'}),
    descriptionField,
    contentField,
    defineField({
      name: 'story',
      type: 'reference',
      to: [{type: 'storyDoc'}],
    }),
    languageField,
  ],
})
