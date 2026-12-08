import {defineField} from 'sanity'

export const descriptionField = defineField({
  name: 'description',
  type: 'text',
  rows: 3,
  description: 'A short summary shown in lists and previews',
  validation: (rule) => rule.max(200).warning('Keep the summary under 200 characters'),
})
