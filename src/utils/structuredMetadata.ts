import { getAuthorNames, type ArticleMetadata } from '@services/articles'

import { addEllipsis } from './helpers'

const structuredMetadata = (metadata: ArticleMetadata) => {
  const ld = {
    '@context': 'http://schema.org',
    '@graph': [
      {
        '@type': 'BreadcrumbList',
        'itemListElement': [
          {
            '@type': 'ListItem',
            'position': 1,
            'item': {
              '@id': 'https://core.ac.uk',
              'name': 'CORE',
            },
          },
          {
            '@type': 'ListItem',
            'position': 2,
            'item': {
              '@id': `https://core.ac.uk/search?q=repositories.id:(${metadata.repositories.id})`,
              'name': metadata.repositories.name || 'unknown',
            },
          },
          {
            '@type': 'ListItem',
            'position': 3,
            'item': {
              '@id': `https://core.ac.uk/reader/${metadata.id}`,
              'name': metadata.title,
              'image': `https://core.ac.uk/image/${metadata.id}/large`,
            },
          },
        ],
      },
      {
        '@type': 'ScholarlyArticle',
        '@id': `https://core.ac.uk/reader/${metadata.id}`,
        'headline': addEllipsis(metadata.title || '', 110),
        'description': metadata.abstract || undefined,
        'name': metadata.title,
        'author': getAuthorNames(metadata.authors).map((name) => ({
          '@type': 'Person',
          'name': name,
        })),
        'datePublished': metadata.datePublished || '',
        'isAccessibleForFree': true,
        'provider': {
          '@type': 'Organization',
          'name': metadata.repositories.name || '',
        },
        'image': `https://core.ac.uk/image/${metadata.id}/large`,
        'publisher': {
          '@type': 'Organization',
          'name': metadata.publisher || '',
        },
      },
    ],
  }

  return JSON.stringify(ld)
}

export default structuredMetadata
