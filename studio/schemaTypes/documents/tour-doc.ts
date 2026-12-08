import {defineArrayMember, defineField, defineType} from 'sanity'
import {DocumentTextIcon} from '@sanity/icons/DocumentText'
import {HomeIcon} from '@sanity/icons/Home'
import {InfoOutlineIcon} from '@sanity/icons/InfoOutline'
import {PinIcon} from '@sanity/icons/Pin'
import {contentField} from '../shared/content-field'
import {descriptionField} from '../shared/description-field'
import {languageField} from '../shared/language-field'

const TOUR_TYPES = [
  {title: 'Pre-procedure', value: 'preProcedure'},
  {title: 'Day of procedure', value: 'dayOfProcedure'},
  {title: 'Recovery and aftercare', value: 'recovery'},
]

const COGNITIVE_LEVELS = [
  {title: 'Standard', value: 'standard'},
  {title: 'Simplified', value: 'simplified'},
  {title: 'Easy read', value: 'easyRead'},
]

export const tourDoc = defineType({
  name: 'tourDoc',
  title: 'Tour Document',
  type: 'document',
  icon: PinIcon,
  groups: [
    {name: 'details', icon: InfoOutlineIcon, default: true},
    {name: 'content', icon: DocumentTextIcon},
    {name: 'rooms', icon: HomeIcon},
  ],
  fields: [
    defineField({name: 'name', type: 'string', group: 'details'}),
    defineField({
      name: 'slug',
      type: 'slug',
      group: 'details',
      options: {source: 'name', maxLength: 96},
    }),
    defineField({
      name: 'tourType',
      title: 'Type',
      type: 'string',
      group: 'details',
      description: 'Which stage of the patient journey this tour covers',
      options: {list: TOUR_TYPES, layout: 'radio'},
      validation: (rule) => rule.required().error('Choose a type so patients see the right tour'),
    }),
    defineField({
      name: 'procedure',
      type: 'array',
      group: 'details',
      description: 'The clinical procedure this tour guides patients through',
      of: [defineArrayMember({type: 'reference', to: [{type: 'procedureDoc'}]})],
      validation: (rule) =>
        rule.required().length(1).error('Link exactly one procedure to this tour'),
    }),
    defineField({
      name: 'cognitiveLevel',
      type: 'string',
      group: 'details',
      description: 'How much support the patient audience needs to follow the guide',
      options: {list: COGNITIVE_LEVELS, layout: 'radio'},
      validation: (rule) =>
        rule.required().error('Choose a cognitive level so the guide matches its audience'),
    }),
    {...descriptionField, group: 'details'},
    {...contentField, group: 'content'},
    defineField({
      name: 'rooms',
      type: 'array',
      group: 'rooms',
      of: [defineArrayMember({type: 'reference', to: [{type: 'roomDoc'}]})],
    }),
    languageField,
  ],
  preview: {
    select: {
      title: 'name',
      tourType: 'tourType',
      cognitiveLevel: 'cognitiveLevel',
      procedure: 'procedure.0.name',
      language: 'language',
    },
    prepare: ({title, tourType, cognitiveLevel, procedure, language}) => ({
      title,
      subtitle: [
        language?.toUpperCase(),
        procedure,
        TOUR_TYPES.find((option) => option.value === tourType)?.title,
        COGNITIVE_LEVELS.find((option) => option.value === cognitiveLevel)?.title,
      ]
        .filter(Boolean)
        .join(' · '),
    }),
  },
})
