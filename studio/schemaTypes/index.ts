import {animationDoc} from './documents/animation-doc'
import {procedureDoc} from './documents/procedure-doc'
import {roomDoc} from './documents/room-doc'
import {roomObjectDoc} from './documents/room-object-doc'
import {storyDoc} from './documents/story-doc'
import {tourDoc} from './documents/tour-doc'
import {blockContent} from './objects/block-content'

export const schemaTypes = [
  tourDoc,
  procedureDoc,
  roomDoc,
  storyDoc,
  roomObjectDoc,
  animationDoc,
  blockContent,
]
