import { projects, home } from '../data/projects.js';

export function structuredData(site, project) {
  const urlFor = (p) => new URL('/' + p.slug + '/', site).href;
  const website = {
    '@type': 'WebSite',
    name: 'Open tools',
    url: site.href,
    description: home.description,
  };
  const listItem = (p, i) => ({
    '@type': 'ListItem',
    position: i + 1,
    name: p.name,
    item: urlFor(p),
  });
  const graph = project
    ? [
        {
          '@type': 'SoftwareSourceCode',
          name: project.name,
          url: urlFor(project),
          codeRepository: project.github,
          description: project.caption,
        },
        {
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'All projects', item: site.href },
            listItem(project, 1),
          ],
        },
      ]
    : [
        website,
        {
          '@type': 'ItemList',
          name: 'Open-source developer tools',
          itemListElement: projects.map(listItem),
        },
      ];
  return { '@context': 'https://schema.org', '@graph': graph };
}
