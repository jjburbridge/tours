import {defineField, defineType} from 'sanity'
import {ClipboardIcon} from '@sanity/icons/Clipboard'
import {contentField} from '../shared/content-field'
import {descriptionField} from '../shared/description-field'
import {languageField} from '../shared/language-field'

export const procedureDoc = defineType({
  name: 'procedureDoc',
  title: 'Procedure',
  type: 'document',
  icon: ClipboardIcon,
  fields: [
    defineField({
      name: 'name',
      type: 'string',
      validation: (rule) => rule.required().error('Procedures need a name to be selectable on tours'),
    }),
    descriptionField,
    contentField,
    languageField,
  ],
  preview: {
    select: {title: 'name', subtitle: 'description', language: 'language'},
    prepare: ({title, subtitle, language}) => ({
      title,
      subtitle: [language?.toUpperCase(), subtitle].filter(Boolean).join(' · '),
    }),
  },
})
