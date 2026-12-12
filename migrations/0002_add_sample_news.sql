INSERT INTO news (title, summary, body, published_at) VALUES
(
  'Volunteers wanted for spring bulb planting',
  'Help brighten up the canal towpath with daffodils and crocuses.',
  'We have 500 bulbs to plant along the towpath and need your help.

Tools and gloves are provided, and children are welcome with an adult. Wear sturdy shoes, as the ground can be muddy.

Hot drinks will be served afterwards.',
  strftime('%Y-%m-%dT%H:%M:%SZ', 'now', '-12 days')
),
(
  'Local history walk returns',
  'A gentle guided walk exploring the town''s nail-making past.',
  'Join us for a two-mile walk around the town, with stories of the nail makers who gave Silsden its nickname, Cobbydale.

The route is mostly flat and takes about 90 minutes. The walk is free and there is no need to book.',
  strftime('%Y-%m-%dT%H:%M:%SZ', 'now', '-6 days')
),
(
  'Weekly coffee morning starts in January',
  'Drop in for a hot drink and a chat every Wednesday.',
  'Everyone is welcome at our new weekly coffee morning, whether you have lived here all your life or have just moved in.

Drop in any time between 10am and 12 noon. Drinks are free.',
  strftime('%Y-%m-%dT%H:%M:%SZ', 'now', '-1 day')
);
