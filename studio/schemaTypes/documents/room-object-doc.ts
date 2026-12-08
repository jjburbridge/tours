import {defineArrayMember, defineField, defineType} from 'sanity'
import {CubeIcon} from '@sanity/icons/Cube'
import {contentField} from '../shared/content-field'
import {descriptionField} from '../shared/description-field'
import {languageField} from '../shared/language-field'

export const roomObjectDoc = defineType({
  name: 'roomObjectDoc',
  title: 'Room Object Document',
  type: 'document',
  icon: CubeIcon,
  fields: [
    defineField({name: 'title', type: 'internationalizedArrayString'}),
    descriptionField,
    defineField({
      name: 'image',
      type: 'image',
      options: {hotspot: true},
    }),
    contentField,
    defineField({
      name: 'animations',
      type: 'array',
      of: [defineArrayMember({type: 'reference', to: [{type: 'animationDoc'}]})],
    }),
    languageField,
  ],
  preview: {
    select: {title: 'title.0.value', subtitle: 'description', media: 'image'},
  },
})
