import {articleType} from './article'
import {authorType} from './author'
import {categoryType} from './category'
import {videoType} from './video'

export const schema = {
  types: [
    categoryType,
    authorType,
    articleType,
    videoType,
  ],
}