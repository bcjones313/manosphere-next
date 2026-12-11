import {defineField, defineType} from 'sanity'

export const videoType = defineType({
  name: 'video',
  title: 'Video',
  type: 'object',

  fields: [
    defineField({
      name: 'sourceType',
      title: 'Video Source',
      type: 'string',
      options: {
        list: [
          {title: 'YouTube', value: 'youtube'},
          {title: 'Vimeo', value: 'vimeo'},
          {title: 'Direct Hosted Video', value: 'direct'},
        ],
        layout: 'radio',
      },
      validation: (Rule) => Rule.required(),
    }),

    defineField({
      name: 'url',
      title: 'Video URL',
      type: 'url',
      description:
        'Paste the YouTube, Vimeo, or directly hosted video URL here.',
      validation: (Rule) => Rule.required(),
    }),

    defineField({
      name: 'title',
      title: 'Video Title',
      type: 'string',
    }),

    defineField({
      name: 'caption',
      title: 'Caption',
      type: 'text',
      rows: 3,
    }),
  ],

  preview: {
    select: {
      title: 'title',
      subtitle: 'sourceType',
    },

    prepare({title, subtitle}) {
      return {
        title: title || 'Video',
        subtitle: subtitle
          ? `Video source: ${subtitle}`
          : 'Video',
      }
    },
  },
})