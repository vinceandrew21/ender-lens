// Stock real-estate photography from Unsplash.
// Each URL pins a specific photo + transformation so it renders consistently.
// Swap any of these out by changing the URL — the layout and styling are decoupled.

const u = (id: string, w = 900) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=80`;

export const heroPhotos = [
  u('photo-1600596542815-ffad4c1539a9'), // luxury penthouse interior
  u('photo-1613490493576-7fde63acd811'), // coastal villa
  u('photo-1600585154340-be6161a56a0c'), // downtown loft
  u('photo-1497366216548-37526070297c'), // office hq
  u('photo-1600210492486-724fe5c67fb0'), // architectural residence
  u('photo-1522708323590-d24dbb6b0267'), // airbnb suite
] as const;

export const portfolioPhotos: Record<string, string> = {
  'Penthouse Terrace · Manhattan': u('photo-1600607687939-ce8a6c25118c'),
  'Modern Family Home · Miami': u('photo-1600585154526-990dced4db0d'),
  'Corporate HQ Lobby · Chicago': u('photo-1497366811353-6870744d04b2'),
  'Clifftop Villa · Malibu': u('photo-1613977257363-707ba9348227'),
  'Designer Airbnb · Nashville': u('photo-1505691938895-1758d7feb511'),
  'Glass House Residence · LA': u('photo-1600566753190-17f0baa2a6c3'),
  'Historic Brownstone · Brooklyn': u('photo-1605276374104-dee2a0ed3cd6'),
  'Luxury Condo · Boston': u('photo-1600210492493-0946911123ea'),
  'Boutique Loft · Austin': u('photo-1560448204-e02f11c3d0e2'),
  'New Dev Tower · Seattle': u('photo-1486325212027-8081e485255e'),
  'Office Park · Houston': u('photo-1545324418-cc1a3fa10c00'),
  'Mediterranean Estate · Tampa': u('photo-1600047509807-ba8f99d2cdde'),
};

// Photographer portrait — neutral, on-brand
export const portraitPhoto = u('photo-1531746020798-e6953c6e8e04', 1100);
