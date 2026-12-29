/* The playground's list. To add a project, add a block. The first one shows first.
   name    what it is called
   what    one short line
   link    where it lives: "/dandelion/", or a full address if it is hosted somewhere else
   poster  a picture in the project's own style, in play/posters/
   shape   width/height of the poster (optional, 4/5)
   width   poster width (optional, 240px)
   men     how many little men carry it (optional, 1) */
const PROJECTS = [
  { name: 'Dandelion clocks', what: 'Every flight in and out of New York, as a dandelion seed.', link: '/dandelion/', poster: 'posters/dandelion.webp', shape: '16/10', width: 'min(32vw,450px)', men: 2 },
  { name: 'My fridge', what: 'Everywhere I’ve been, on a fridge door that turns out to be a city.', link: '/fridge/', poster: 'posters/fridge.webp', shape: '7/8', width: 'clamp(210px,24vw,330px)' },
];
