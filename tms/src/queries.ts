import {defineProjection} from '@sanity/sdk-react'
import {defineQuery} from 'groq'

export const TOUR_FILTER = `
  language == $sourceLanguage
  && ($tourType == "" || tourType == $tourType)
  && ($cognitiveLevel == "" || cognitiveLevel == $cognitiveLevel)
  && ($procedure == "" || procedure[0]->name match text::query($procedure))
`

export const TOUR_FILTER_VALUES_QUERY = defineQuery(`{
  "tourTypes": *[_type == "tourDoc" && language == $sourceLanguage].tourType,
  "cognitiveLevels": *[_type == "tourDoc" && language == $sourceLanguage].cognitiveLevel
}`)

export const TOUR_ROW_PROJECTION = defineProjection(
  'tourDoc',
  `{
    name,
    tourType,
    cognitiveLevel,
    "procedureName": procedure[0]->name
  }`,
)

export const TOUR_DETAIL_PROJECTION = defineProjection(
  'tourDoc',
  `{
    name,
    description,
    tourType,
    cognitiveLevel,
    "procedureName": procedure[0]->name,
    "rooms": rooms[]->{_id, name},
    "updatedAt": _updatedAt,
    "languages": *[_type == "translation.metadata" && references(^._id)][0].translations[].value->language
  }`,
)

export const TOUR_TREE_PROJECTION = defineProjection(
  'tourDoc',
  `{
    name,
    "documents": [
      {_id, _type, "label": name},
      ...procedure[]->{_id, _type, "label": name},
      ...rooms[]->{_id, _type, "label": name},
      ...rooms[]->story->{_id, _type, "label": title},
      ...rooms[]->story->objects[]->{
        _id,
        _type,
        "label": title[language == "en" || _key == "en"][0].value
      },
      ...rooms[]->story->objects[]->animations[]->{_id, _type, "label": title}
    ][defined(_id)]
  }`,
)

export const EXPORT_DOCUMENTS_QUERY = defineQuery(`
  *[_id in $ids]{
    _id,
    _type,
    _rev,
    name,
    title,
    description,
    content
  }
`)
