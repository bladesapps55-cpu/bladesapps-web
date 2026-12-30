// World Tour landmarks, regions, and facts.

export const REGIONS = [
    { id: 'CANADA', title: 'Canada' },
    { id: 'USA', title: 'United States' },
    { id: 'EUROPE', title: 'Europe' },
    { id: 'ASIA', title: 'Asia & Oceania' },
    { id: 'AFRICA', title: 'Africa' },
    { id: 'LATIN', title: 'Latin America' },
];

export const LANDMARKS = [
    {
        id: 'halifax', city: 'Halifax', name: 'Citadel Clock', region: 'CANADA',
        facts: [
            'The real Old Town Clock has kept time on Citadel Hill since 1803.',
            "It was ordered by Prince Edward, Queen Victoria's father, so the garrison would always be on time.",
        ],
    },
    {
        id: 'edmonton_pyramids', city: 'Edmonton', name: 'Glass Pyramids', region: 'CANADA',
        facts: [
            "Edmonton's Muttart Conservatory opened in 1976 with four glass pyramids.",
            'Each pyramid holds a different climate, from desert to tropical rainforest.',
        ],
    },
    {
        id: 'quebec', city: 'Québec City', name: 'Castle on the Cliff', region: 'CANADA',
        facts: [
            'Château Frontenac opened in 1893 high above the St. Lawrence River.',
            'Churchill and Roosevelt met there for the Quebec Conferences in 1943 and 1944.',
        ],
    },
    {
        id: 'ottawa', city: 'Ottawa', name: 'Hill Bell Tower', region: 'CANADA',
        facts: [
            "Ottawa's Peace Tower was finished in 1927 and stands about 92 metres tall.",
            'Its carillon has 53 bells. The biggest weighs about 10 tonnes.',
        ],
    },
    {
        id: 'calgary_tower', city: 'Calgary', name: 'Stampede Tower', region: 'CANADA',
        facts: [
            'The Calgary Tower opened in 1968 and stands about 191 metres tall.',
            'Its torch was lit for the 1988 Winter Olympics.',
        ],
    },
    {
        id: 'toronto_needle', city: 'Toronto', name: 'The Needle', region: 'CANADA',
        facts: [
            'The CN Tower opened in 1976 and stands 553 metres tall.',
            'It was the tallest free-standing structure in the world for over 30 years.',
        ],
    },
    {
        id: 'newyork', city: 'New York', name: 'Stepped Spire', region: 'USA',
        facts: [
            'The Empire State Building opened in 1931.',
            'It went up in about 13 months.',
        ],
    },
    {
        id: 'newyork_chrysler', city: 'New York', name: 'Silver Crown', region: 'USA',
        facts: [
            'The Chrysler Building opened in May 1930 and was the tallest building in the world for 11 months.',
            'Its spire was assembled in secret inside the tower, then raised to beat a rival building.',
        ],
    },
    {
        id: 'newyork_onewtc', city: 'New York', name: 'Freedom Spire', region: 'USA',
        facts: [
            'One World Trade Center opened in November 2014.',
            'It stands 1,776 feet tall, for the year the Declaration of Independence was signed.',
        ],
    },
    {
        id: 'seattle', city: 'Seattle', name: 'Saucer Tower', region: 'USA',
        facts: [
            "The Space Needle opened on April 21, 1962 for the Seattle World's Fair.",
            'It took only about 400 days to build.',
        ],
    },
    {
        id: 'chicago', city: 'Chicago', name: 'Nine Tubes', region: 'USA',
        facts: [
            'Willis Tower was finished in 1974. Many in Chicago still call it the Sears Tower.',
            "It's nine square tubes bundled together that stop at different heights.",
        ],
    },
    {
        id: 'sanfrancisco', city: 'San Francisco', name: 'Bay Pyramid', region: 'USA',
        facts: [
            'The Transamerica Pyramid was finished in 1972 and has 48 floors.',
            "It was San Francisco's tallest building for about 45 years.",
        ],
    },
    {
        id: 'paris', city: 'Paris', name: 'Iron Lattice', region: 'EUROPE',
        facts: [
            "The Eiffel Tower was built for the 1889 World's Fair.",
            'It was originally only meant to stand for 20 years.',
        ],
    },
    {
        id: 'london', city: 'London', name: 'Clock Tower', region: 'EUROPE',
        facts: [
            "London's famous clock tower was finished in 1859. Big Ben is the name of its great bell.",
            'The bell weighs about 13.7 tonnes.',
        ],
    },
    {
        id: 'pisa', city: 'Pisa', name: 'Leaning Bell Tower', region: 'EUROPE',
        facts: [
            'Work on the Leaning Tower of Pisa began in 1173 and took about 200 years.',
            'It started leaning while still being built because the ground underneath is soft.',
        ],
    },
    {
        id: 'agra', city: 'Agra', name: 'Marble Dome', region: 'ASIA',
        facts: [
            'Emperor Shah Jahan built the Taj Mahal in memory of his wife, Mumtaz Mahal.',
            'The main building was finished in 1648.',
        ],
    },
    {
        id: 'tokyo', city: 'Tokyo', name: 'Red Lattice', region: 'ASIA',
        facts: [
            'Tokyo Tower opened in 1958 and stands 333 metres tall.',
            'Its white and orange paint follows air-safety rules.',
        ],
    },
    {
        id: 'taipei', city: 'Taipei', name: 'Bamboo Tower', region: 'ASIA',
        facts: [
            'Taipei 101 opened on December 31, 2004 as the tallest building in the world.',
            'A 660-tonne steel damper ball hangs near the top to steady it in storms.',
        ],
    },
    {
        id: 'dubai', city: 'Dubai', name: 'Desert Needle', region: 'ASIA',
        facts: [
            'Burj Khalifa in Dubai opened in 2010 at 828 metres.',
            'It became the tallest structure ever built.',
        ],
    },
    {
        id: 'giza', city: 'Giza', name: 'Great Pyramid', region: 'AFRICA',
        facts: [
            'The Great Pyramid was built for the pharaoh Khufu about 4,500 years ago.',
            'It was the tallest human-made structure for more than 3,800 years.',
        ],
    },
    {
        id: 'chichenitza', city: 'Chichén Itzá', name: 'Serpent Pyramid', region: 'LATIN',
        facts: [
            'El Castillo is a Maya pyramid built to honour the feathered serpent Kukulkán.',
            'On the equinoxes, a shadow like a serpent slides down its northern staircase.',
        ],
    },
];

export function starsForFit(avgFit) {
    if (avgFit >= 0.82) return 3;
    if (avgFit >= 0.68) return 2;
    return 1;
}
