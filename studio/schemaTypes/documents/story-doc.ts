import {defineArrayMember, defineField, defineType} from 'sanity'
import {BookIcon} from '@sanity/icons/Book'
import {contentField} from '../shared/content-field'
import {descriptionField} from '../shared/description-field'
import {languageField} from '../shared/language-field'

export const storyDoc = defineType({
  name: 'storyDoc',
  title: 'Story Document',
  type: 'document',
  icon: BookIcon,
  fields: [
    defineField({name: 'title', type: 'string'}),
    descriptionField,
    contentField,
    defineField({
      name: 'objects',
      type: 'array',
      of: [defineArrayMember({type: 'reference', to: [{type: 'roomObjectDoc'}]})],
    }),
    languageField,
  ],
})
